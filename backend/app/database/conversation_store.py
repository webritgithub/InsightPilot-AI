
import sqlite3

from pathlib import Path
from datetime import datetime, timezone


# Separate database for conversation history
DATABASE_PATH = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "conversations.db"
)


def get_connection():
    """
    Create a connection to the conversation database.
    """

    DATABASE_PATH.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    connection = sqlite3.connect(
        DATABASE_PATH,
        timeout=10
    )

    connection.row_factory = sqlite3.Row

    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA busy_timeout = 10000")

    return connection


def initialize_conversation_database():
    """
    Create conversation tables if they do not exist.
    """

    connection = get_connection()

    try:
        connection.execute(
            "PRAGMA journal_mode = WAL"
        )

        connection.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                conversation_id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
        """)

        connection.execute("""
            CREATE TABLE IF NOT EXISTS conversation_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                conversation_id TEXT NOT NULL,
                role TEXT NOT NULL,
                content TEXT NOT NULL,
                created_at TEXT NOT NULL,

                FOREIGN KEY (conversation_id)
                REFERENCES conversations(conversation_id)
                ON DELETE CASCADE
            )
        """)

        connection.execute("""
            CREATE INDEX IF NOT EXISTS
            idx_conversation_messages
            ON conversation_messages(
                conversation_id,
                id
            )
        """)

        connection.commit()

    finally:
        connection.close()




def get_conversation_history(
    conversation_id: str,
    limit: int = 6
) -> list:
    """
    Retrieve recent conversation messages while controlling
    the amount of context sent to the AI model.
    """

    MAX_HISTORY_CHARS = 6000
    MAX_MESSAGE_CHARS = 2500

    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT role, content
            FROM (
                SELECT id, role, content
                FROM conversation_messages
                WHERE conversation_id = ?
                ORDER BY id DESC
                LIMIT ?
            )
            ORDER BY id ASC
        """, (
            conversation_id,
            limit
        )).fetchall()

        history = []
        remaining_chars = MAX_HISTORY_CHARS

        for row in reversed(rows):

            if remaining_chars <= 0:
                break

            content = row["content"] or ""
            content = content[:MAX_MESSAGE_CHARS]
            content = content[:remaining_chars]

            if not content:
                continue

            history.append({
                "role": row["role"],
                "content": content
            })

            remaining_chars -= len(content)

        history.reverse()

        return history

    finally:
        connection.close()



def save_conversation_turn(
    conversation_id: str,
    question: str,
    answer: str
):
    """
    Save one complete user-assistant exchange.
    """

    connection = get_connection()

    try:
        now = datetime.now(
            timezone.utc
        ).isoformat()

        connection.execute("BEGIN IMMEDIATE")

        connection.execute("""
            INSERT OR IGNORE INTO conversations (
                conversation_id,
                created_at,
                updated_at
            )
            VALUES (?, ?, ?)
        """, (
            conversation_id,
            now,
            now
        ))

        connection.execute("""
            INSERT INTO conversation_messages (
                conversation_id,
                role,
                content,
                created_at
            )
            VALUES (?, ?, ?, ?)
        """, (
            conversation_id,
            "user",
            question,
            now
        ))

        connection.execute("""
            INSERT INTO conversation_messages (
                conversation_id,
                role,
                content,
                created_at
            )
            VALUES (?, ?, ?, ?)
        """, (
            conversation_id,
            "assistant",
            answer,
            now
        ))

        connection.execute("""
            UPDATE conversations
            SET updated_at = ?
            WHERE conversation_id = ?
        """, (
            now,
            conversation_id
        ))

        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()



def get_all_conversations():
    """
    Retrieve all conversations, ordered by most recently updated.
    Include the latest message for sidebar display.
    """

    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT
                c.conversation_id,
                c.created_at,
                c.updated_at,
                (
                    SELECT content
                    FROM conversation_messages m
                    WHERE m.conversation_id = c.conversation_id
                    ORDER BY m.id DESC
                    LIMIT 1
                ) AS last_message
            FROM conversations c
            ORDER BY c.updated_at DESC
        """).fetchall()

        return [
            dict(row)
            for row in rows
        ]

    finally:
        connection.close()


def get_conversation_messages(conversation_id: str) -> list:
    """
    Retrieve all messages belonging to one conversation
    in chronological order.
    """

    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT
                role,
                content,
                created_at
            FROM conversation_messages
            WHERE conversation_id = ?
            ORDER BY id ASC
        """, (conversation_id,)).fetchall()

        return [
            dict(row)
            for row in rows
        ]

    finally:
        connection.close()
