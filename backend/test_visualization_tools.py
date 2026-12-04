from app.tools.visualization_tools import create_visualization


print("========== PLOTLY VISUALIZATION TEST ==========")

query = """
    SELECT
        region,
        SUM(quantity * unit_price) AS total_revenue
    FROM sales
    GROUP BY region
    ORDER BY total_revenue DESC
"""

result = create_visualization.invoke({
    "query": query,
    "chart_type": "bar",
    "x_column": "region",
    "y_column": "total_revenue",
    "title": "Revenue by Region"
})

print("\n========== VISUALIZATION RESULT ==========")
print("Status:", result["status"])
print("Chart Type:", result["chart_type"])
print("Title:", result["title"])
print("Total Rows:", result["total_rows"])

if result["status"] == "success":
    print("\nChart JSON generated successfully!")
    print("Chart data keys:", result["chart"].keys())
    print("Number of plotted traces:", len(result["chart"]["data"]))

print("\n========== TEST COMPLETED ==========")