import { useState } from 'react'
import { MentorDashboard } from './pages/MentorDashboard'
import { StudentView } from './pages/StudentView'

type View = 'mentor' | 'student'

export default function App() {
  const [view, setView] = useState<View>('mentor')
  const [studentId, setStudentId] = useState(1)

  function openStudent(id: number) {
    setStudentId(id)
    setView('student')
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <span className="wordmark">Dream Tracker</span>
          <nav className="tabs" aria-label="Visões">
            <button type="button" className="tab" aria-pressed={view === 'mentor'} onClick={() => setView('mentor')}>
              Visão do mentor
            </button>
            <button type="button" className="tab" aria-pressed={view === 'student'} onClick={() => setView('student')}>
              Visão do aluno
            </button>
          </nav>
        </div>
      </header>

      {view === 'mentor' ? (
        <MentorDashboard onOpenStudent={openStudent} />
      ) : (
        <StudentView studentId={studentId} onChangeStudent={setStudentId} />
      )}
    </div>
  )
}
