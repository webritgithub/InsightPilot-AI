
from app.database.write import prepare_delete_record

proposal = prepare_delete_record(
    table_name="sales",
    record_id=9
)

print("\nDELETE PROPOSAL:")
print(proposal)
