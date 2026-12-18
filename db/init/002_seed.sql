INSERT INTO mentors (name, email) VALUES
    ('Ana Mentora',  'ana@tds.test'),
    ('Bruno Mentor', 'bruno@tds.test');

INSERT INTO students (mentor_id, name, email, grad_year) VALUES
    (1, 'Carla Souza', 'carla@aluno.test', 2027),
    (1, 'Diego Lima',  'diego@aluno.test', 2027),
    (2, 'Elisa Rocha', 'elisa@aluno.test', 2027);

INSERT INTO universities (name, country) VALUES
    ('Duke University',       'US'),
    ('Yale University',       'US'),
    ('University of Toronto', 'CA');

INSERT INTO applications (student_id, university_id, round, deadline, status) VALUES
    (1, 1, 'ED', CURRENT_DATE + 5,  'planning'),   -- 1: Carla/Duke: EM RISCO
    (1, 2, 'RD', CURRENT_DATE + 40, 'planning'),   -- 2: Carla/Yale: prazo longe
    (1, 3, 'RD', CURRENT_DATE + 8,  'submitted'),  -- 3: Carla/Toronto: já enviada
    (2, 3, 'RD', CURRENT_DATE + 10, 'planning'),   -- 4: Diego/Toronto: tudo pronto
    (2, 1, 'EA', CURRENT_DATE - 2,  'planning'),   -- 5: Diego/Duke: ATRASADA
    (3, 2, 'EA', CURRENT_DATE + 3,  'planning');   -- 6: Elisa/Yale: em risco, mas é da mentora 2

INSERT INTO requirements (application_id, type, description, status) VALUES
    (1, 'essay',          'Supplemental: Why Duke?',          'pending'),
    (1, 'recommendation', 'Carta do professor de matemática', 'done'),
    (2, 'essay',          'Personal statement',               'pending'),
    (3, 'transcript',     'Histórico escolar traduzido',      'pending'),
    (4, 'essay',          'Personal statement',               'done'),
    (4, 'test_score',     'Envio do Duolingo English Test',   'done'),
    (5, 'transcript',     'Histórico escolar traduzido',      'pending'),
    (6, 'essay',          'Supplemental: Why Yale?',          'pending');