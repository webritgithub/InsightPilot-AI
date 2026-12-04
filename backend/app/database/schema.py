import sqlite3

from app.database.connection import DATABASE_PATH


def get_database_schema() -> dict:

    # Open database in read-only mode
    database_uri = f"{DATABASE_PATH.resolve().as_uri()}?mode=ro"

    connection = sqlite3.connect(database_uri, uri=True)

    try:
        cursor = connection.cursor()

        # Find all user-created tables
        cursor.execute("""
            SELECT name
            FROM sqlite_master
            WHERE type = 'table'
            AND name NOT LIKE 'sqlite_%'
            ORDER BY name
        """)

        tables = cursor.fetchall()

        schema = {}

        # Get columns for each table
        for table in tables:

            table_name = table[0]

            # Safely quote the table name for PRAGMA
            safe_table_name = table_name.replace('"', '""')

            cursor.execute(
                f'PRAGMA table_info("{safe_table_name}")'
            )

            columns = cursor.fetchall()

            schema[table_name] = [
                {
                    "column_name": column[1],
                    "data_type": column[2],
                    "not_null": bool(column[3]),
                    "default_value": column[4],
                    "primary_key": bool(column[5])
                }
                for column in columns
            ]

        return schema

    finally:
        connection.close()