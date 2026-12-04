from pprint import pprint

from app.database.schema import get_database_schema


schema = get_database_schema()

print("Database Schema:")

pprint(schema)