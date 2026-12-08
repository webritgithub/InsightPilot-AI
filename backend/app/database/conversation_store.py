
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
    """Create a connection to the conversation database."""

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
    """Create conversation tables and migrate older databases."""

    connection = get_connection()

    try:
        connection.execute("PRAGMA journal_mode = WAL")

        connection.execute("""
            CREATE TABLE IF NOT EXISTS conversations (
                conversation_id TEXT PRIMARY KEY,
                title TEXT,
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

        # Migration for databases created before the title feature.
        columns = connection.execute(
            "PRAGMA table_info(conversations)"
        ).fetchall()

        column_names = [column["name"] for column in columns]

        if "title" not in column_names:
            connection.execute("""
                ALTER TABLE conversations
                ADD COLUMN title TEXT
            """)

        # Give existing conversations a title using their first user message.
        connection.execute("""
            UPDATE conversations
            SET title = (
                SELECT content
                FROM conversation_messages
                WHERE conversation_messages.conversation_id =
                      conversations.conversation_id
                  AND role = 'user'
                ORDER BY id ASC
                LIMIT 1
            )
            WHERE title IS NULL OR title = ''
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
    """Retrieve recent messages for AI conversation context."""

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
    """Save one user-assistant exchange."""

    connection = get_connection()

    try:
        now = datetime.now(timezone.utc).isoformat()

        # Use the first user question as the default conversation title.
        default_title = question.strip()[:100] or "New Conversation"

        connection.execute("BEGIN IMMEDIATE")

        connection.execute("""
            INSERT OR IGNORE INTO conversations (
                conversation_id,
                title,
                created_at,
                updated_at
            )
            VALUES (?, ?, ?, ?)
        """, (
            conversation_id,
            default_title,
            now,
            now
        ))

        # Only fill the title automatically if it is currently empty.
        # This preserves titles manually renamed by the user.
        connection.execute("""
            UPDATE conversations
            SET
                title = CASE
                    WHEN title IS NULL OR title = ''
                    THEN ?
                    ELSE title
                END,
                updated_at = ?
            WHERE conversation_id = ?
        """, (
            default_title,
            now,
            conversation_id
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

        connection.commit()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()


def get_all_conversations():
    """Retrieve conversations ordered by most recent activity."""

    connection = get_connection()

    try:
        rows = connection.execute("""
            SELECT
                c.conversation_id,
                c.title,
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
    """Retrieve messages in chronological order."""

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


def rename_conversation(
    conversation_id: str,
    new_title: str
) -> bool:
    """Rename an existing conversation."""

    title = new_title.strip()

    if not title:
        raise ValueError("Conversation title cannot be empty.")

    if len(title) > 100:
        raise ValueError("Conversation title cannot exceed 100 characters.")

    connection = get_connection()

    try:
        cursor = connection.execute("""
            UPDATE conversations
            SET title = ?
            WHERE conversation_id = ?
        """, (
            title,
            conversation_id
        ))

        connection.commit()

        return cursor.rowcount > 0

    finally:
        connection.close()


def delete_conversation(conversation_id: str) -> bool:
    """Delete a conversation and its messages."""

    connection = get_connection()

    try:
        cursor = connection.execute("""
            DELETE FROM conversations
            WHERE conversation_id = ?
        """, (conversation_id,))

        connection.commit()

        return cursor.rowcount > 0

    finally:
        connection.close()
