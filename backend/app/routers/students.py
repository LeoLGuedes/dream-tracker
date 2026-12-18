from fastapi import APIRouter, Depends, HTTPException

from app.db import Connection, get_conn
from app.schemas import ApplicationWithRequirements
from app.services import students as students_service

router = APIRouter(prefix="/students", tags=["students"])


@router.get("/{student_id}/applications", response_model=list[ApplicationWithRequirements])
def get_student_applications(student_id: int, conn: Connection = Depends(get_conn)):
    result = students_service.get_applications_with_requirements(conn, student_id)
    if result is None:
        raise HTTPException(status_code=404, detail="Aluno não encontrado")
    return result