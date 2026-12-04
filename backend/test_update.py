
from app.database.write import (
    prepare_update_record,
    execute_confirmed_update
)


# Step 1: Prepare an UPDATE request
proposal = prepare_update_record(
    table_name="sales",
    record_id=9,
    updates={
        "unit_price": 55000
    }
)

print("\nUPDATE PROPOSAL:")
print(proposal)


# Step 2: Ask for user confirmation
approval = input(
    "\nDo you approve this UPDATE? (yes/no): "
).strip().lower()


# Step 3: Execute only if approved
if approval == "yes":

    result = execute_confirmed_update(
        proposal["proposal_id"]
    )

    print("\nUPDATE RESULT:")
    print(result)

else:
    print("\nUPDATE CANCELLED. No database changes made.")
