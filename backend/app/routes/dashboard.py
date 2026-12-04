
from fastapi import APIRouter, status

from app.services.dashboard_service import get_dashboard_stats


router = APIRouter()


@router.get(
    "/dashboard/stats",
    status_code=status.HTTP_200_OK
)
def get_dashboard_statistics():

    return get_dashboard_stats()
