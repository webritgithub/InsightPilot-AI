
from app.agents.agent import agent
from app.database.query import execute_select_query


# Step 1: Check database row count before the request
before = execute_select_query(
    "SELECT COUNT(*) AS total FROM sales"
)

print("\nRECORDS BEFORE:", before)


# Step 2: Send a request to the LLM
response = agent.invoke({
    "messages": [
        {
            "role": "user",
            "content": (
                "Prepare a new sales record with these details: "
                "order date 2026-12-02, "
                "product Wireless Mouse, "
                "category Accessories, "
                "quantity 3, "
                "unit price 1200, "
                "region Pune. "
                "Prepare the proposal only. "
                "Do not execute the insertion."
            )
        }
    ]
})


# Step 3: Display agent messages
print("\nAGENT EXECUTION:")

for message in response["messages"]:

    print("\nMESSAGE TYPE:", message.type)

    if getattr(message, "name", None):
        print("TOOL NAME:", message.name)

    print("CONTENT:", message.content)


# Step 4: Check database row count again
after = execute_select_query(
    "SELECT COUNT(*) AS total FROM sales"
)

print("\nRECORDS AFTER:", after)
