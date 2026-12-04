
import json

import pandas as pd
import plotly.express as px
import plotly.io as pio

from langchain_core.tools import tool

from app.database.query import execute_select_query


# 1. Generate dynamic axis labels
def get_axis_label(column_name: str) -> str:
    """
    Convert database column names into readable
    chart labels and identify monetary metrics.
    """

    label = column_name.replace("_", " ").title()

    monetary_terms = [
        "revenue",
        "price",
        "amount",
        "sales",
        "profit",
        "cost"
    ]

    is_monetary = any(
        term in column_name.lower()
        for term in monetary_terms
    )

    if is_monetary:
        label += " (₹)"

    return label


@tool
def create_visualization(
    query: str,
    chart_type: str,
    x_column: str,
    y_column: str,
    title: str
) -> dict:
    """
    Create a Plotly chart using data retrieved from the database.

    Supported chart types:
    - bar: Compare values across categories.
    - line: Show trends over time or an ordered sequence.
    - scatter: Show relationships between numerical variables.
    - pie: Show proportions or percentage distributions.

    Returns:
    - Actual numerical data used in the chart.
    - Plotly chart JSON for frontend rendering.
    """

    # 2. Validate the requested chart type
    allowed_chart_types = [
        "bar",
        "line",
        "scatter",
        "pie"
    ]

    if chart_type not in allowed_chart_types:
        return {
            "status": "error",
            "message": (
                "Unsupported chart type. "
                "Choose bar, line, scatter or pie."
            )
        }

    # 3. Retrieve data using read-only SQL
    rows = execute_select_query(query)

    if not rows:
        return {
            "status": "error",
            "message": "No data available to create the chart."
        }

    # 4. Convert SQL results into a DataFrame
    df = pd.DataFrame(rows)

    # 5. Validate selected columns
    if (
        x_column not in df.columns
        or y_column not in df.columns
    ):
        return {
            "status": "error",
            "message": (
                f"Column not found. "
                f"Available columns: {list(df.columns)}"
            )
        }

    # 6. Generate dynamic axis labels
    x_axis_label = get_axis_label(x_column)
    y_axis_label = get_axis_label(y_column)

    # Identify whether the Y-axis represents money
    monetary_terms = [
        "revenue",
        "price",
        "amount",
        "sales",
        "profit",
        "cost"
    ]

    is_monetary = any(
        term in y_column.lower()
        for term in monetary_terms
    )

    # 7. Limit chart data to 5000 rows
    total_rows = len(df)

    df = df.head(5000).copy()

    # 8. Convert actual chart data into JSON-compatible records
    # These are the exact records used to generate the chart.
    chart_data = json.loads(
        df.to_json(
            orient="records"
        )
    )

    # 9. Create the requested Plotly chart
    if chart_type == "bar":

        fig = px.bar(
            df,
            x=x_column,
            y=y_column,
            title=title,
            labels={
                x_column: x_axis_label,
                y_column: y_axis_label
            }
        )

    elif chart_type == "line":

        fig = px.line(
            df,
            x=x_column,
            y=y_column,
            title=title,
            markers=True,
            labels={
                x_column: x_axis_label,
                y_column: y_axis_label
            }
        )

    elif chart_type == "scatter":

        fig = px.scatter(
            df,
            x=x_column,
            y=y_column,
            title=title,
            labels={
                x_column: x_axis_label,
                y_column: y_axis_label
            }
        )

    else:

        fig = px.pie(
            df,
            names=x_column,
            values=y_column,
            title=title
        )

    # 10. Apply a clean business dashboard layout
    fig.update_layout(
        template="plotly_white",

        title={
            "text": title,
            "x": 0.5,
            "xanchor": "center",
            "font": {
                "size": 22
            }
        },

        font={
            "family": "Arial, sans-serif",
            "size": 13,
            "color": "#374151"
        },

        margin={
            "l": 70,
            "r": 35,
            "t": 80,
            "b": 65
        },

        hoverlabel={
            "bgcolor": "#ffffff",
            "font_size": 13,
            "font_family": "Arial"
        }
    )

    # 11. Format bar and line chart axes
    if chart_type in ["bar", "line"]:

        fig.update_xaxes(
            title_text=x_axis_label,
            showgrid=False
        )

        fig.update_yaxes(
            title_text=y_axis_label,
            tickprefix="₹" if is_monetary else "",
            tickformat=",",
            separatethousands=True,
            rangemode="tozero",
            gridcolor="#e5e7eb"
        )

    # 12. Improve bar chart appearance
    if chart_type == "bar":

        fig.update_traces(
            marker={
                "color": "#6366f1",
                "line": {
                    "width": 0
                }
            },

            hovertemplate=(
                f"{x_axis_label}: %{{x}}<br>"
                f"{y_axis_label}: %{{y:,.2f}}"
                "<extra></extra>"
            )
        )

    # 13. Convert Plotly figure into JSON-compatible data
    chart_json = json.loads(
        pio.to_json(
            fig,
            validate=True
        )
    )

    # 14. Return actual data AND chart JSON
    return {
        "status": "success",
        "chart_type": chart_type,
        "title": title,

        # Actual numerical records for the LLM
        "data": chart_data,

        # Column information
        "x_column": x_column,
        "y_column": y_column,
        "x_axis_label": x_axis_label,
        "y_axis_label": y_axis_label,

        # Chart information
        "row_count": len(df),
        "total_rows": total_rows,
        "truncated": total_rows > len(df),

        # Plotly visualization for React
        "chart": chart_json
    }
