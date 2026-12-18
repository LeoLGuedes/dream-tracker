from collections import defaultdict

from psycopg import Connection

from app.repositories import applications as applications_repo
from app.repositories import requirements as requirements_repo
from app.repositories import students as students_repo


def get_applications_with_requirements(conn: Connection, student_id: int) -> list[dict] | None:
    if not students_repo.exists(conn, student_id):
        return None

    apps = applications_repo.list_by_student(conn, student_id)
    reqs = requirements_repo.list_by_applications(conn, [a["id"] for a in apps])

    reqs_by_app = defaultdict(list)
    for r in reqs:
        reqs_by_app[r["application_id"]].append(r)

    for a in apps:
        a["requirements"] = reqs_by_app[a["id"]]

    return apps