
from app.database.connection import get_db_connection


def initialize_database():
    connection = get_db_connection()

    try:
        cursor = connection.cursor()

        # Create the sales table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS sales (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_date TEXT NOT NULL,
                product TEXT NOT NULL,
                category TEXT NOT NULL,
                quantity INTEGER NOT NULL,
                unit_price REAL NOT NULL,
                region TEXT NOT NULL
            )
        """)

        # Insert sample data only if the table is empty
        cursor.execute("SELECT COUNT(*) FROM sales")
        count = cursor.fetchone()[0]

        if count == 0:
            sample_sales = [
                ("2026-01-05", "Laptop", "Electronics", 2, 55000, "Mumbai"),
                ("2026-01-08", "Mouse", "Electronics", 5, 800, "Pune"),
                ("2026-01-12", "Chair", "Furniture", 3, 4500, "Mumbai"),
                ("2026-01-15", "Desk", "Furniture", 2, 7000, "Navi Mumbai"),
                ("2026-01-20", "Laptop", "Electronics", 1, 55000, "Pune"),
                ("2026-02-02", "Keyboard", "Electronics", 4, 1500, "Mumbai"),
                ("2026-02-10", "Chair", "Furniture", 5, 4500, "Navi Mumbai"),
                ("2026-02-18", "Monitor", "Electronics", 2, 12000, "Pune")
            ]

            cursor.executemany("""
                INSERT INTO sales (
                    order_date,
                    product,
                    category,
                    quantity,
                    unit_price,
                    region
                )
                VALUES (?, ?, ?, ?, ?, ?)
            """, sample_sales)

        connection.commit()

        print("Sales table initialized successfully!")

    finally:
        connection.close()


if __name__ == "__main__":
    initialize_database()
