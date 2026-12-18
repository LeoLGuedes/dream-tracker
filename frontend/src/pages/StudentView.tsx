import { useEffect, useState } from 'react'
import { fetchStudentApplications, updateRequirementStatus } from '../api'
import { formatDate, formatDaysLeft, urgency } from '../format'
import {
  APPLICATION_STATUS_LABEL,
  REQUIREMENT_STATUS_LABEL,
  REQUIREMENT_TYPE_LABEL,
  ROUND_LABEL,
} from '../labels'
import type { ApplicationWithRequirements, RequirementStatus } from '../types'

const STUDENTS = [
  { id: 1, name: 'Carla Souza' },
  { id: 2, name: 'Diego Lima' },
  { id: 3, name: 'Elisa Rocha' },
]

const STATUSES: RequirementStatus[] = ['pending', 'in_progress', 'done']

interface Props {
  studentId: number
  onChangeStudent: (studentId: number) => void
}

export function StudentView({ studentId, onChangeStudent }: Props) {
  const [apps, setApps] = useState<ApplicationWithRequirements[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<number | null>(null)

  useEffect(() => {
    let ignore = false

    fetchStudentApplications(studentId)
      .then((data) => { if (!ignore) setApps(data) })
      .catch((err: Error) => {
        if (!ignore) {
          setApps([])
          setError(err.message)
        }
      })
      .finally(() => { if (!ignore) setLoading(false) })

    return () => { ignore = true }
  }, [studentId])

  function selectStudent(id: number) {
    onChangeStudent(id)
    setLoading(true)
    setError(null)
  }

  async function handleStatusChange(requirementId: number, status: RequirementStatus) {
    setSavingId(requirementId)
    setError(null)
    try {
      const updated = await updateRequirementStatus(requirementId, status)
      setApps((prev) =>
        prev.map((app) =>
          app.id !== updated.application_id
            ? app
            : {
                ...app,
                requirements: app.requirements.map((r) => (r.id === updated.id ? updated : r)),
              },
        ),
      )
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSavingId(null)
    }
  }

  const studentName = STUDENTS.find((s) => s.id === studentId)?.name ?? 'Aluno'

  return (
    <main className="page">
      <div className="page-head">
        <div>
          <h1>{studentName}</h1>
          <p className="subtitle">Prazos e requisitos de cada universidade, em ordem de prazo.</p>
        </div>
        <label className="field">
          <span>Aluno</span>
          <select value={studentId} onChange={(e) => selectStudent(Number(e.target.value))}>
            {STUDENTS.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p className="state">Carregando…</p>}
      {error && <p className="state state-error" role="alert">{error}</p>}

      {!loading && !error && apps.length === 0 && (
        <div className="panel empty">
          <h2>Nenhuma aplicação cadastrada</h2>
          <p>As aplicações deste aluno aparecem aqui assim que forem criadas.</p>
        </div>
      )}

      {!loading && apps.length > 0 && (
        <div className="app-list">
          {apps.map((app) => {
            const done = app.requirements.filter((r) => r.status === 'done').length
            const total = app.requirements.length
            const isOpen = app.status === 'planning'

            return (
              <article key={app.id} className="panel app-card">
                <header className="app-card-head">
                  <div>
                    <h2>{app.university_name}</h2>
                    <p className="cell-sub">
                      {ROUND_LABEL[app.round]} · prazo {formatDate(app.deadline)}
                    </p>
                  </div>
                  <div className="app-card-status">
                    {isOpen ? (
                      <span className={`pill pill-${urgency(app.days_left)}`}>
                        {formatDaysLeft(app.days_left)}
                      </span>
                    ) : (
                      <span className="pill pill-done">{APPLICATION_STATUS_LABEL[app.status]}</span>
                    )}
                  </div>
                </header>

                <div className="progress">
                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-label={`Requisitos concluídos em ${app.university_name}`}
                    aria-valuemin={0}
                    aria-valuemax={total}
                    aria-valuenow={done}
                  >
                    <div className="progress-fill" style={{ width: total ? `${(done / total) * 100}%` : '0%' }} />
                  </div>
                  <span className="progress-label">
                    {done} de {total} {total === 1 ? 'requisito concluído' : 'requisitos concluídos'}
                  </span>
                </div>

                <ul className="req-list">
                  {app.requirements.map((req) => (
                    <li key={req.id} className="req">
                      <div className="req-text">
                        <span className="cell-main">{req.description}</span>
                        <span className="cell-sub">{REQUIREMENT_TYPE_LABEL[req.type] ?? req.type}</span>
                      </div>
                      <div className="segmented" role="group" aria-label={`Status: ${req.description}`}>
                        {STATUSES.map((s) => (
                          <button
                            key={s}
                            type="button"
                            data-status={s}
                            aria-pressed={req.status === s}
                            disabled={savingId === req.id}
                            onClick={() => { if (req.status !== s) handleStatusChange(req.id, s) }}
                          >
                            {REQUIREMENT_STATUS_LABEL[s]}
                          </button>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}
