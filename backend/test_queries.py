
from app.database.query import execute_select_query

query = """
SELECT
    id,
    product,
    quantity,
    unit_price,
    region
FROM sales
WHERE product = 'Laptop'
AND region = 'Mumbai'
"""

results = execute_select_query(query)

for row in results:
    print(row)
