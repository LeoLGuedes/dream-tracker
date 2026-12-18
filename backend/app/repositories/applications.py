from psycopg import Connection

AT_RISK_SQL = """
SELECT
    a.id                          AS application_id,
    s.id                          AS student_id,
    s.name                        AS student_name,
    u.name                        AS university_name,
    a.round,
    a.deadline,
    a.deadline - CURRENT_DATE     AS days_left,
    COUNT(r.id)                   AS pending_requirements
FROM applications a
JOIN students     s ON s.id = a.student_id
JOIN universities u ON u.id = a.university_id
JOIN requirements r ON r.application_id = a.id
                    AND r.status <> 'done'
WHERE s.mentor_id = %(mentor_id)s
    AND a.status = 'planning'
    AND a.deadline <= CURRENT_DATE + %(window_days)s::int
GROUP BY a.id, s.id, u.id
ORDER BY a.deadline, pending_requirements DESC
"""


def list_at_risk(conn: Connection, mentor_id: int, window_days: int) -> list[dict]:
    return conn.execute(
        AT_RISK_SQL,
        {"mentor_id": mentor_id, "window_days": window_days},
    ).fetchall()

def list_by_student(conn: Connection, student_id: int) -> list[dict]:
    return conn.execute(
        """
        SELECT
            a.id,
            u.name                     AS university_name,
            a.round,
            a.deadline,
            a.status,
            a.deadline - CURRENT_DATE  AS days_left
        FROM applications a
        JOIN universities u ON u.id = a.university_id
        WHERE a.student_id = %(student_id)s
        ORDER BY a.deadline
        """,
        {"student_id": student_id},
    ).fetchall()

