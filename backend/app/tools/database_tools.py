
from langchain_core.tools import tool

from app.database.query import execute_select_query
from app.database.schema import get_database_schema
from app.database.write import (
    prepare_insert_record,
    prepare_update_record,
    prepare_delete_record
)


@tool
def inspect_database_schema() -> dict:
    """
    Inspect the database and return all available tables
    and their column information.

    Use this tool before generating SQL queries when
    you need to understand the database structure.
    """

    return get_database_schema()


@tool
def run_select_query(query: str) -> list[dict]:
    """
    Execute a read-only SQL SELECT query on the database.

    Only SELECT queries are allowed.
    Use this tool to retrieve records and perform
    database calculations.
    """

    return execute_select_query(query)


@tool
def propose_insert_record(
    table_name: str,
    values: dict
) -> dict:
    """
    Prepare a new database record for insertion.

    This tool only creates a proposal.
    It does not insert anything into the database.
    User confirmation is required before execution.
    """

    return prepare_insert_record(
        table_name=table_name,
        values=values
    )


@tool
def propose_update_record(
    table_name: str,
    record_id: int,
    updates: dict
) -> dict:
    """
    Prepare an existing database record for updating.

    This tool only creates a proposal.
    It does not update anything in the database.
    User confirmation is required before execution.
    """

    return prepare_update_record(
        table_name=table_name,
        record_id=record_id,
        updates=updates
    )


@tool
def propose_delete_record(table_name: str, record_id: int) -> dict:
    """
    Prepare an existing database record for deletion.

    Use this tool when the user requests deletion of a record.

    The tool only prepares a deletion proposal.
    It does NOT delete anything from the database.

    Always identify the exact record ID before calling this tool.
    The user must explicitly confirm the proposal before deletion.
    """

    return prepare_delete_record(
        table_name=table_name,
        record_id=record_id
    )
