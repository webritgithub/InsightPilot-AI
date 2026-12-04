
import re
import sqlite3

from app.database.connection import DATABASE_PATH


def execute_select_query(query: str) -> list[dict]:

    # Allow only queries beginning with SELECT
    if not re.match(r"^\s*SELECT\b", query, re.IGNORECASE):
        raise ValueError("Only SELECT queries are allowed.")

    # Open SQLite in read-only mode
    database_uri = f"{DATABASE_PATH.resolve().as_uri()}?mode=ro"

    connection = sqlite3.connect(database_uri, uri=True)

    try:
        connection.row_factory = sqlite3.Row

        cursor = connection.cursor()

        cursor.execute(query)

        rows = cursor.fetchall()

        return [dict(row) for row in rows]

    finally:
        connection.close()
