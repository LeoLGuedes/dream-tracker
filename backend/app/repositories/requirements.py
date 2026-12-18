from psycopg import Connection


def update_status(conn: Connection, requirement_id: int, status: str) -> dict | None:
    return conn.execute(
        """
        UPDATE requirements
        SET status = %(status)s
        WHERE id = %(id)s
        RETURNING id, application_id, type, description, status, due_date
        """,
        {"id": requirement_id, "status": status},
    ).fetchone()

def list_by_applications(conn: Connection, application_ids: list[int]) -> list[dict]:
    if not application_ids:
        return []
    return conn.execute(
        """
        SELECT id, application_id, type, description, status, due_date
        FROM requirements
        WHERE application_id = ANY(%(ids)s)
        ORDER BY application_id, id
        """,
        {"ids": application_ids},
    ).fetchall()