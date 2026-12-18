from fastapi import APIRouter, Depends, HTTPException, Query

from app.db import Connection, get_conn
from app.repositories import applications as applications_repo
from app.repositories import mentors as mentors_repo
from app.schemas import AtRiskApplication

router = APIRouter(prefix="/mentors", tags=["mentors"])


@router.get("/{mentor_id}/at-risk", response_model=list[AtRiskApplication])
def get_at_risk(
    mentor_id: int,
    window_days: int = Query(default=14, ge=1, le=90),
    conn: Connection = Depends(get_conn),
):
    if not mentors_repo.exists(conn, mentor_id):
        raise HTTPException(status_code=404, detail="Mentor não encontrado")
    return applications_repo.list_at_risk(conn, mentor_id, window_days)
