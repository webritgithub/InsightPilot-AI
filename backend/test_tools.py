
from app.tools.database_tools import (
    inspect_database_schema,
    run_select_query
)


# Test 1: Inspect database schema
print("Testing Schema Tool:")

schema_result = inspect_database_schema.invoke({})

print(schema_result)


# Test 2: Execute SQL query
print("\nTesting SQL Tool:")

query_result = run_select_query.invoke({
    "query": """
        SELECT
            region,
            SUM(quantity * unit_price) AS total_revenue
        FROM sales
        GROUP BY region
        ORDER BY total_revenue DESC
    """
})

print(query_result)
