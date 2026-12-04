
from pprint import pprint

from app.services.dashboard_service import get_dashboard_stats


print("========== DASHBOARD STATISTICS TEST ==========")

stats = get_dashboard_stats()

pprint(stats)

print("\n========== TEST COMPLETED ==========")
