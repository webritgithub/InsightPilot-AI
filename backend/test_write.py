
from app.database.write import (
    prepare_insert_record,
    execute_confirmed_insert
)


# Step 1: Prepare a new sales record
proposal = prepare_insert_record(
    "sales",
    {
        "order_date": "2026-12-01",
        "product": "Laptop",
        "category": "Electronics",
        "quantity": 2,
        "unit_price": 50000,
        "region": "Mumbai"
    }
)

print("\nPREPARED REQUEST:")
print(proposal)


# Step 2: Simulate explicit user approval
approval = input(
    "\nDo you approve this INSERT? (yes/no): "
).strip().lower()


if approval == "yes":

    result = execute_confirmed_insert(
        proposal["proposal_id"]
    )

    print("\nINSERT RESULT:")
    print(result)

else:
    print("\nINSERT CANCELLED. No database changes made.")
