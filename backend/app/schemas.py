from datetime import date
from typing import Literal

from pydantic import BaseModel

Round = Literal["ED", "EA", "RD"]
ApplicationStatus = Literal["planning", "submitted", "accepted", "rejected", "waitlisted"]
RequirementStatus = Literal["pending", "in_progress", "done"]

class AtRiskApplication(BaseModel):
    application_id: int
    student_id: int
    student_name: str
    university_name: str
    round: Round
    deadline: date
    days_left: int
    pending_requirements: int


## requirimentos --------------------------------------------

class RequirementStatusUpdate(BaseModel):
    status: RequirementStatus


class Requirement(BaseModel):
    id: int
    application_id: int
    type: str
    description: str
    status: RequirementStatus
    due_date: date | None

#-------------------------------------------------------------

class ApplicationWithRequirements(BaseModel):
    id: int
    university_name: str
    round: Round
    deadline: date
    status: ApplicationStatus
    days_left: int
    requirements: list[Requirement]










