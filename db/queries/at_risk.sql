SELECT
    s.id                          AS student_id,
    s.name                        AS student_name,
    u.name                        AS university_name,
    a.id                          AS application_id,
    a.round,
    a.deadline,
    a.deadline - CURRENT_DATE     AS days_left,
    COUNT(r.id)                   AS pending_requirements
FROM applications a
JOIN students     s ON s.id = a.student_id
JOIN universities u ON u.id = a.university_id
JOIN requirements r ON r.application_id = a.id
                    AND r.status <> 'done'
WHERE s.mentor_id = 1
    AND a.status = 'planning'
    AND a.deadline <= CURRENT_DATE + 14
GROUP BY a.id, s.id, u.id
ORDER BY a.deadline, pending_requirements DESC;