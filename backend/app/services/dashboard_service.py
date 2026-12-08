
from app.database.query import execute_select_query


def get_dashboard_stats() -> dict:
    """
    Calculate dashboard KPIs and analytics
    using the existing SQLite sales database.
    """

    # ----------------------------------
    # 1. Key Performance Indicators
    # ----------------------------------

    stats_query = """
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

    stats_result = execute_select_query(stats_query)

    stats = stats_result[0] if stats_result else {
        "total_revenue": 0,
        "total_orders": 0,
        "products_sold": 0,
        "active_regions": 0
    }

    # ----------------------------------
    # 2. Revenue by Region
    # ----------------------------------

    region_query = """
        SELECT
            COALESCE(region, 'Unknown') AS region,
            ROUND(SUM(quantity * unit_price), 2)
                AS revenue

        FROM sales

        GROUP BY region

        ORDER BY revenue DESC
    """

    revenue_by_region = execute_select_query(region_query)

    # Calculate each region's percentage of revenue
    total_revenue = float(stats["total_revenue"] or 0)

    for item in revenue_by_region:
        revenue = float(item["revenue"] or 0)

        item["percentage"] = (
            round((revenue / total_revenue) * 100, 2)
            if total_revenue > 0
            else 0
        )

    # ----------------------------------
    # 3. Revenue by Category
    # ----------------------------------

    category_query = """
        SELECT
            COALESCE(category, 'Unknown') AS category,
            ROUND(SUM(quantity * unit_price), 2)
                AS revenue

        FROM sales

        GROUP BY category

        ORDER BY revenue DESC
    """

    revenue_by_category = execute_select_query(category_query)

    # ----------------------------------
    # 4. Monthly Revenue
    # ----------------------------------

    monthly_query = """
        SELECT
            strftime('%Y-%m', order_date) AS month,

            ROUND(SUM(quantity * unit_price), 2)
                AS revenue

        FROM sales

        WHERE strftime('%Y-%m', order_date) IS NOT NULL

        GROUP BY strftime('%Y-%m', order_date)

        ORDER BY month ASC
    """

    monthly_revenue = execute_select_query(monthly_query)

    # ----------------------------------
    # 5. Return Combined Dashboard Data
    # ----------------------------------

    return {
        # Existing KPI fields
        "total_revenue": stats["total_revenue"],
        "total_orders": stats["total_orders"],
        "products_sold": stats["products_sold"],
        "active_regions": stats["active_regions"],

        # New chart data
        "revenue_by_region": revenue_by_region,
        "revenue_by_category": revenue_by_category,
        "monthly_revenue": monthly_revenue
    }
