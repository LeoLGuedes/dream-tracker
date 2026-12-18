from psycopg import Connection


def exists(conn: Connection, student_id: int) -> bool:
    row = conn.execute(
        "SELECT 1 FROM students WHERE id = %(id)s",
        {"id": student_id},
    ).fetchone()
    return row is not None