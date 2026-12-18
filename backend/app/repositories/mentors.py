from psycopg import Connection

def exists(conn: Connection, mentor_id: int) -> bool:
    row = conn.execute(
        "SELECT 1 FROM mentors WHERE id = %(id)s",
        {"id": mentor_id},
    ).fetchone()
    return row is not None