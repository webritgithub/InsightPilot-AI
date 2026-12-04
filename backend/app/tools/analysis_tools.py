
import pandas as pd

from langchain_core.tools import tool

from app.database.query import execute_select_query


@tool
def analyze_query_results(query: str) -> dict:
    """
    Execute a read-only SQL query and analyze
    the returned records using Pandas.

    Provides:
    - Total number of records
    - Available columns
    - Numerical statistical summaries
    - Categorical value counts
    - Missing value counts

    Use this tool when the user requests
    statistical or descriptive data analysis.
    """

    # 1. Retrieve data using our existing SQL function
    rows = execute_select_query(query)

    # 2. Handle empty query results
    if not rows:
        return {
            "row_count": 0,
            "message": "No records found for analysis."
        }

    # 3. Convert database results into a Pandas DataFrame
    df = pd.DataFrame(rows)

    # 4. Separate numerical and categorical columns
    numeric_df = df.select_dtypes(include="number")

    categorical_df = df.select_dtypes(
        include=["object", "category", "bool"]
    )

    # 5. Generate numerical statistics
    numeric_summary = {}

    if not numeric_df.empty:

        summary = numeric_df.describe().round(2).to_dict()

        numeric_summary = {
            column: {
                statistic: float(value)
                for statistic, value in statistics.items()
            }
            for column, statistics in summary.items()
        }

    # 6. Generate categorical summaries
    categorical_summary = {}

    for column in categorical_df.columns:

        counts = df[column].value_counts(dropna=False)

        categorical_summary[column] = {
            str(value): int(count)
            for value, count in counts.items()
        }

    # 7. Calculate missing values
    missing_values = {
        column: int(count)
        for column, count in df.isnull().sum().items()
    }

    # 8. Return the analysis results
    return {
        "row_count": len(df),
        "columns": list(df.columns),
        "numeric_summary": numeric_summary,
        "categorical_summary": categorical_summary,
        "missing_values": missing_values
    }
