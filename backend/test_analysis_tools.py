
from pprint import pprint

from app.tools.analysis_tools import analyze_query_results


# Test 1: Analyze sales data using Pandas
print("========== PANDAS ANALYSIS TEST ==========")

query = """
    SELECT
        product,
        category,
        quantity,
        unit_price,
        quantity * unit_price AS revenue,
        region
    FROM sales
"""

result = analyze_query_results.invoke({
    "query": query
})


# Test 2: Display the analysis results
print("\n========== ANALYSIS RESULTS ==========")

pprint(result, sort_dicts=False)


# Test 3: Verify the number of records
print("\n========== RECORD COUNT ==========")

print("Total Records:", result["row_count"])


print("\n========== TEST COMPLETED ==========")
