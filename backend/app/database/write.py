
import secrets
import time
import sqlite3

from app.database.schema import get_database_schema
from app.database.connection import get_db_connection


# Temporary server-side storage for pending INSERT requests
PENDING_INSERTS = {}

# Approval requests expire after five minutes
APPROVAL_EXPIRY = 300


def validate_insert_data(table_name: str, values: dict) -> None:
    """Validate table name, columns and required values."""

    if table_name != "sales":
        raise ValueError(
            "Currently, INSERT is allowed only in the sales table."
        )

    if not isinstance(values, dict) or not values:
        raise ValueError(
            "Insert values must be a non-empty dictionary."
        )

    database_schema = get_database_schema()

    if table_name not in database_schema:
        raise ValueError(f"Table '{table_name}' does not exist.")

    columns = database_schema[table_name]

    allowed_columns = {
        column["column_name"]: column
        for column in columns
        if not column["primary_key"]
    }

    for column_name in values:
        if column_name not in allowed_columns:
            raise ValueError(
                f"Invalid column: '{column_name}'."
            )

    for column_name, column_info in allowed_columns.items():

        is_required = (
            column_info["not_null"]
            and column_info["default_value"] is None
        )

        if is_required and column_name not in values:
            raise ValueError(
                f"Required column '{column_name}' is missing."
            )

        if is_required and values.get(column_name) is None:
            raise ValueError(
                f"Column '{column_name}' cannot be NULL."
            )


def prepare_insert_record(
    table_name: str,
    values: dict
) -> dict:
    """Prepare an INSERT request without modifying the database."""

    validate_insert_data(table_name, values)

    # Generate an unpredictable approval ID
    proposal_id = secrets.token_urlsafe(32)

    # Save the proposed change on the backend
    PENDING_INSERTS[proposal_id] = {
        "table": table_name,
        "values": values.copy(),
        "created_at": time.time()
    }

    return {
        "status": "awaiting_confirmation",
        "proposal_id": proposal_id,
        "operation": "INSERT",
        "table": table_name,
        "values": values,
        "confirmation_required": True,
        "message": "Please review and confirm this new record."
    }


def execute_confirmed_insert(proposal_id: str) -> dict:
    """Execute an INSERT only after explicit user approval."""

    # Find the pending request
    pending = PENDING_INSERTS.get(proposal_id)

    if pending is None:
        raise ValueError(
            "Invalid or already used approval request."
        )

    # Check expiry
    if time.time() - pending["created_at"] > APPROVAL_EXPIRY:
        PENDING_INSERTS.pop(proposal_id, None)

        raise ValueError(
            "Approval request expired. Please prepare it again."
        )

    # Consume approval ID so it cannot be reused
    PENDING_INSERTS.pop(proposal_id)

    table_name = pending["table"]
    values = pending["values"]

    # Validate again before writing
    validate_insert_data(table_name, values)

    columns = list(values.keys())

    # Quote identifiers; values are always parameterized
    quoted_table = '"' + table_name.replace('"', '""') + '"'

    quoted_columns = ", ".join(
        '"' + column.replace('"', '""') + '"'
        for column in columns
    )

    placeholders = ", ".join("?" for _ in columns)

    query = (
        f"INSERT INTO {quoted_table} "
        f"({quoted_columns}) VALUES ({placeholders})"
    )

    connection = get_db_connection()

    try:
        connection.execute("BEGIN IMMEDIATE")

        cursor = connection.cursor()

        cursor.execute(
            query,
            tuple(values[column] for column in columns)
        )

        inserted_id = cursor.lastrowid

        connection.commit()

        return {
            "status": "success",
            "operation": "INSERT",
            "table": table_name,
            "inserted_id": inserted_id,
            "message": "Record inserted successfully."
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def prepare_update_record(
    table_name: str,
    record_id: int,
    updates: dict
) -> dict:
    """
    Prepare an UPDATE request.
    Does NOT modify the database.
    """

    # Initially allow UPDATE only in sales
    if table_name != "sales":
        raise ValueError(
            "Currently, UPDATE is allowed only in the sales table."
        )

    # Validate record ID
    if not isinstance(record_id, int) or isinstance(record_id, bool) or record_id <= 0:
        raise ValueError("A valid record ID is required.")

    if not isinstance(updates, dict) or not updates:
        raise ValueError(
            "Updates must be a non-empty dictionary."
        )

    # Get actual database schema
    database_schema = get_database_schema()

    if table_name not in database_schema:
        raise ValueError(
            f"Table '{table_name}' does not exist."
        )

    # Get allowed columns, excluding primary key
    allowed_columns = {
        column["column_name"]
        for column in database_schema[table_name]
        if not column["primary_key"]
    }

    # Validate update columns
    for column_name in updates:

        if column_name not in allowed_columns:
            raise ValueError(
                f"Invalid column: '{column_name}'."
            )

    # Fetch the existing record
    connection = get_db_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT * FROM sales WHERE id = ?",
            (record_id,)
        )

        existing_record = cursor.fetchone()

        if existing_record is None:
            raise ValueError(
                f"No sales record found with ID {record_id}."
            )

        old_values = dict(existing_record)

    finally:
        connection.close()

    # Check that required columns are not changed to NULL
    for column in database_schema[table_name]:

        column_name = column["column_name"]

        if (
            column["not_null"]
            and column["default_value"] is None
            and column_name in updates
            and updates[column_name] is None
        ):
            raise ValueError(
                f"Column '{column_name}' cannot be NULL."
            )

    # Generate approval ID
    proposal_id = secrets.token_urlsafe(32)

    # Store proposed change
    PENDING_INSERTS[proposal_id] = {
        "operation": "UPDATE",
        "table": table_name,
        "record_id": record_id,
        "updates": updates.copy(),
        "old_values": old_values,
        "created_at": time.time()
    }

    # Return preview
    return {
        "status": "awaiting_confirmation",
        "proposal_id": proposal_id,
        "operation": "UPDATE",
        "table": table_name,
        "record_id": record_id,
        "old_values": old_values,
        "new_values": updates,
        "confirmation_required": True,
        "message": "Please review and confirm this update."
    }

def execute_confirmed_update(proposal_id: str) -> dict:
    """Execute an UPDATE after explicit user approval."""

    # Find the pending proposal
    pending = PENDING_INSERTS.get(proposal_id)

    if pending is None or pending.get("operation") != "UPDATE":
        raise ValueError(
            "Invalid or already used UPDATE approval request."
        )

    # Check expiry
    if time.time() - pending["created_at"] > APPROVAL_EXPIRY:
        PENDING_INSERTS.pop(proposal_id, None)

        raise ValueError(
            "Approval request expired. Please prepare it again."
        )

    # Consume the approval ID so it cannot be reused
    PENDING_INSERTS.pop(proposal_id)

    table_name = pending["table"]
    record_id = pending["record_id"]
    updates = pending["updates"]
    old_values = pending["old_values"]

    # Validate the request again
    if table_name != "sales" or not updates:
        raise ValueError("Invalid UPDATE request.")

    database_schema = get_database_schema()

    allowed_columns = {
        column["column_name"]: column
        for column in database_schema[table_name]
        if not column["primary_key"]
    }

    for column_name, value in updates.items():
        if column_name not in allowed_columns:
            raise ValueError(
                f"Invalid column: '{column_name}'."
            )

        column_info = allowed_columns[column_name]

        if (
            column_info["not_null"]
            and column_info["default_value"] is None
            and value is None
        ):
            raise ValueError(
                f"Column '{column_name}' cannot be NULL."
            )

    # Build a safe UPDATE query
    quoted_table = '"' + table_name.replace('"', '""') + '"'

    set_clause = ", ".join(
        '"' + column.replace('"', '""') + '" = ?'
        for column in updates
    )

    query = (
        f"UPDATE {quoted_table} "
        f"SET {set_clause} WHERE id = ?"
    )

    connection = get_db_connection()

    try:
        # Start a write transaction
        connection.execute("BEGIN IMMEDIATE")

        cursor = connection.cursor()

        # Check that the record still exists and has not changed
        cursor.execute(
            "SELECT * FROM sales WHERE id = ?",
            (record_id,)
        )

        current_record = cursor.fetchone()

        if current_record is None:
            raise ValueError("The record no longer exists.")

        if dict(current_record) != old_values:
            raise ValueError(
                "The record has changed since the preview. "
                "Please prepare a new UPDATE request."
            )

        # Execute the UPDATE
        cursor.execute(
            query,
            tuple(updates.values()) + (record_id,)
        )

        if cursor.rowcount != 1:
            raise ValueError("UPDATE could not be completed.")

        # Retrieve the updated record
        cursor.execute(
            "SELECT * FROM sales WHERE id = ?",
            (record_id,)
        )

        updated_record = dict(cursor.fetchone())

        connection.commit()

        return {
            "status": "success",
            "operation": "UPDATE",
            "table": table_name,
            "record_id": record_id,
            "updated_record": updated_record,
            "message": "Record updated successfully."
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def prepare_delete_record(
    table_name: str,
    record_id: int
) -> dict:
    """Prepare a DELETE request without modifying the database."""

    # Allow DELETE only in the sales table
    if table_name != "sales":
        raise ValueError(
            "Currently, DELETE is allowed only in the sales table."
        )

    # Validate record ID
    if (
        not isinstance(record_id, int)
        or isinstance(record_id, bool)
        or record_id <= 0
    ):
        raise ValueError("A valid record ID is required.")

    # Retrieve the record before preparing deletion
    connection = get_db_connection()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT * FROM sales WHERE id = ?",
            (record_id,)
        )

        existing_record = cursor.fetchone()

        if existing_record is None:
            raise ValueError(
                f"No sales record found with ID {record_id}."
            )

        old_values = dict(existing_record)

    finally:
        connection.close()

    # Generate a unique approval ID
    proposal_id = secrets.token_urlsafe(32)

    # Store the pending DELETE request
    PENDING_INSERTS[proposal_id] = {
        "operation": "DELETE",
        "table": table_name,
        "record_id": record_id,
        "old_values": old_values,
        "created_at": time.time()
    }

    # Return the deletion preview
    return {
        "status": "awaiting_confirmation",
        "proposal_id": proposal_id,
        "operation": "DELETE",
        "table": table_name,
        "record_id": record_id,
        "old_values": old_values,
        "confirmation_required": True,
        "message": "Please review and confirm this deletion."
    }


def execute_confirmed_delete(proposal_id: str) -> dict:
    """Execute a DELETE only after explicit user approval."""

    # Find the pending proposal
    pending = PENDING_INSERTS.get(proposal_id)

    if pending is None or pending.get("operation") != "DELETE":
        raise ValueError(
            "Invalid or already used DELETE approval request."
        )

    # Check expiry
    if time.time() - pending["created_at"] > APPROVAL_EXPIRY:
        PENDING_INSERTS.pop(proposal_id, None)

        raise ValueError(
            "Approval request expired. Please prepare it again."
        )

    table_name = pending["table"]
    record_id = pending["record_id"]
    old_values = pending["old_values"]

    if table_name != "sales":
        raise ValueError("Invalid DELETE request.")

    connection = get_db_connection()

    try:
        # Start a write transaction
        connection.execute("BEGIN IMMEDIATE")

        cursor = connection.cursor()

        # Check that the record still exists
        cursor.execute(
            "SELECT * FROM sales WHERE id = ?",
            (record_id,)
        )

        current_record = cursor.fetchone()

        if current_record is None:
            raise ValueError(
                "The record no longer exists."
            )

        # Check that the record has not changed
        if dict(current_record) != old_values:
            raise ValueError(
                "The record has changed since the preview. "
                "Please prepare a new DELETE request."
            )

        # Delete the approved record
        cursor.execute(
            "DELETE FROM sales WHERE id = ?",
            (record_id,)
        )

        if cursor.rowcount != 1:
            raise ValueError(
                "DELETE could not be completed."
            )

        connection.commit()

        # Consume approval ID after successful deletion
        PENDING_INSERTS.pop(proposal_id, None)

        return {
            "status": "success",
            "operation": "DELETE",
            "table": table_name,
            "deleted_id": record_id,
            "deleted_record": old_values,
            "message": "Record deleted successfully."
        }

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()




def confirm_pending_change(proposal_id: str) -> dict:
    """Confirm and execute a pending INSERT, UPDATE or DELETE."""

    pending = PENDING_INSERTS.get(proposal_id)

    if pending is None:
        raise ValueError(
            "Invalid, expired, or already used proposal."
        )

    operation = pending.get("operation", "INSERT")

    if operation == "INSERT":
        return execute_confirmed_insert(proposal_id)

    if operation == "UPDATE":
        return execute_confirmed_update(proposal_id)

    if operation == "DELETE":
        return execute_confirmed_delete(proposal_id)

    raise ValueError("Unsupported database operation.")


def cancel_pending_change(proposal_id: str) -> dict:
    """Cancel a pending database change without modifying data."""

    pending = PENDING_INSERTS.get(proposal_id)

    if pending is None:
        raise ValueError(
            "Invalid, expired, or already used proposal."
        )

    if time.time() - pending["created_at"] > APPROVAL_EXPIRY:
        PENDING_INSERTS.pop(proposal_id, None)

        raise ValueError(
            "Proposal expired. Please prepare it again."
        )

    PENDING_INSERTS.pop(proposal_id)

    return {
        "status": "cancelled",
        "operation": pending.get("operation", "INSERT"),
        "message": "Database change cancelled. No changes were made."
    }
