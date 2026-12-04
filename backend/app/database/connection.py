
import sqlite3
from pathlib import Path


# Find the backend folder
BACKEND_DIR = Path(__file__).resolve().parents[2]

# Create the data folder path
DATA_DIR = BACKEND_DIR / "data"

# Database file path
DATABASE_PATH = DATA_DIR / "insightpilot.db"


def get_db_connection():
    # Create the data folder if it does not exist
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    # Connect to the SQLite database
    connection = sqlite3.connect(DATABASE_PATH)

    # Return rows as dictionary-like objects
    connection.row_factory = sqlite3.Row

    return connection
