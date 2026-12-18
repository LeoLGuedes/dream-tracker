from fastapi import APIRouter, Depends, HTTPException

from app.db import Connection, get_conn
from app.repositories import requirements as requirements_repo
from app.schemas import Requirement, RequirementStatusUpdate

router = APIRouter(prefix="/requirements", tags=["requirements"])


@router.patch("/{requirement_id}", response_model=Requirement)
def update_requirement_status(
    requirement_id: int,
    body: RequirementStatusUpdate,
    conn: Connection = Depends(get_conn),
):
    with conn.transaction():
        updated = requirements_repo.update_status(conn, requirement_id, body.status)

    if updated is None:
        raise HTTPException(status_code=404, detail="Requisito não encontrado")
    return updated