import { useEffect, useState } from 'react'
import { fetchAtRisk } from '../api'
import { formatDate, formatDaysLeft, urgency } from '../format'
import { ROUND_LABEL } from '../labels'
import type { AtRiskApplication } from '../types'

const MENTORS = [
  { id: 1, name: 'Ana Mentora' },
  { id: 2, name: 'Bruno Mentor' },
]

interface Props {
  onOpenStudent: (studentId: number) => void
}

export function MentorDashboard({ onOpenStudent }: Props) {
  const [mentorId, setMentorId] = useState(1)
  const [items, setItems] = useState<AtRiskApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false

    fetchAtRisk(mentorId)
      .then((data) => { if (!ignore) setItems(data) })
      .catch((err: Error) => { if (!ignore) setError(err.message) })
      .finally(() => { if (!ignore) setLoading(false) })

    return () => { ignore = true }
  }, [mentorId])

  function selectMentor(id: number) {
    setMentorId(id)
    setLoading(true)
    setError(null)
  }

  const overdue = items.filter((i) => i.days_left < 0).length
  const pending = items.reduce((sum, i) => sum + i.pending_requirements, 0)

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>Alunos em risco</h1>
          <p className="subtitle">Prazos nos próximos 14 dias com requisitos ainda pendentes.</p>
        </div>
        <label className="field">
          <span>Mentor</span>
          <select value={mentorId} onChange={(e) => selectMentor(Number(e.target.value))}>
            {MENTORS.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p className="state">Carregando…</p>}
      {error && <p className="state state-error" role="alert">{error}</p>}

      {!loading && !error && items.length === 0 && (
        <div className="panel empty">
          <h2>Nenhum aluno em risco</h2>
          <p>Todas as aplicações com prazo nos próximos 14 dias estão com os requisitos em dia.</p>
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <>
          <dl className="summary">
            <div>
              <dt>Aplicações em risco</dt>
              <dd>{items.length}</dd>
            </div>
            <div>
              <dt>Atrasadas</dt>
              <dd className={overdue > 0 ? 'is-overdue' : undefined}>{overdue}</dd>
            </div>
            <div>
              <dt>Requisitos pendentes</dt>
              <dd>{pending}</dd>
            </div>
          </dl>

          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Aluno</th>
                  <th scope="col">Universidade</th>
                  <th scope="col">Prazo</th>
                  <th scope="col">Situação</th>
                  <th scope="col" className="num">Pendências</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.application_id}>
                    <td className="col-student">
                      <button type="button" className="link" onClick={() => onOpenStudent(item.student_id)}>
                        {item.student_name}
                      </button>
                    </td>
                    <td className="col-uni">
                      <span className="cell-main">{item.university_name}</span>
                      <span className="cell-sub">{ROUND_LABEL[item.round]}</span>
                    </td>
                    <td className="col-date" data-label="Prazo">{formatDate(item.deadline)}</td>
                    <td className="col-status">
                      <span className={`pill pill-${urgency(item.days_left)}`}>
                        {formatDaysLeft(item.days_left)}
                      </span>
                    </td>
                    <td className="col-pending num" data-label="Pendências">{item.pending_requirements}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  )
}
