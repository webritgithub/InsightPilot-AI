
from app.database.query import execute_select_query


def get_dashboard_stats() -> dict:
    """
    Calculate key business statistics
    for the InsightPilot AI dashboard.
    """

    query = """
        SELECT
            COALESCE(SUM(quantity * unit_price), 0)
                AS total_revenue,

            COUNT(*) AS total_orders,

            COALESCE(SUM(quantity), 0)
                AS products_sold,

            COUNT(DISTINCT region)
                AS active_regions

        FROM sales
    """

    results = execute_select_query(query)

    if not results:
        return {
            "total_revenue": 0,
            "total_orders": 0,
            "products_sold": 0,
            "active_regions": 0
        }

    return results[0]
