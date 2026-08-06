import { useEffect, useState } from 'react'
import Dashboard from './components/Dashboard'
import { supabase } from './lib/supabase'
import {
  getImportantMemories,
  getOpenCommitments,
  getOverdueTasks,
  getStaleContacts,
  getTodaysTasks,
} from './services/dashboardService'

export default function App() {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [people, setPeople] = useState([])
  const [selectedPerson, setSelectedPerson] = useState(null)
  const [memories, setMemories] = useState([])
  const [tasks, setTasks] = useState([])
  const [meetings, setMeetings] = useState([])
  const [memoryText, setMemoryText] = useState('')
  const [importance, setImportance] = useState(5)
  const [taskText, setTaskText] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [meetingTitle, setMeetingTitle] = useState('')
  const [meetingDate, setMeetingDate] = useState('')
  const [transcript, setTranscript] = useState('')
  const [summary, setSummary] = useState('')
  const [dashboardData, setDashboardData] = useState({
    todayTasks: [],
    overdueTasks: [],
    staleContacts: [],
    importantMemories: [],
    openCommitments: [],
  })
  const [status, setStatus] = useState('')

  async function loadPeople() {
    const { data, error } = await supabase
      .from('people')
      .select('*')
      .order('id', { ascending: false })

    if (error) {
      setStatus(error.message)
    } else {
      setPeople(data ?? [])
    }
  }

  async function loadDashboard() {
    try {
      const [todayTasks, overdueTasks, staleContacts, importantMemories, openCommitments] =
        await Promise.all([
          getTodaysTasks(),
          getOverdueTasks(),
          getStaleContacts(),
          getImportantMemories(),
          getOpenCommitments(),
        ])

      setDashboardData({
        todayTasks,
        overdueTasks,
        staleContacts,
        importantMemories,
        openCommitments,
      })
    } catch (error) {
      setStatus(error.message)
    }
  }

  async function loadMemories(personId) {
    const { data, error } = await supabase
      .from('memories')
      .select('*')
      .eq('person_id', personId)
      .order('created_at', { ascending: false })

    if (error) {
      setStatus(error.message)
    } else {
      setMemories(data ?? [])
    }
  }

  async function loadTasks(personId) {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('person_id', personId)
      .order('created_at', { ascending: false })

    if (error) {
      setStatus(error.message)
    } else {
      setTasks(data ?? [])
    }
  }

  async function loadMeetings(personId) {
    const { data, error } = await supabase
      .from('meetings')
      .select('*')
      .eq('person_id', personId)
      .order('meeting_date', { ascending: false })

    if (error) {
      setStatus(error.message)
    } else {
      setMeetings(data ?? [])
    }
  }

  async function savePerson() {
    if (!name.trim()) return

    setStatus('Saving...')

    const { error } = await supabase.from('people').insert({
      name,
      company,
    })

    if (error) {
      setStatus(error.message)
    } else {
      setStatus('Saved')
      setName('')
      setCompany('')
      await loadPeople()
      await loadDashboard()
    }
  }

  async function saveMemory() {
    if (!selectedPerson || !memoryText.trim()) return

    const { error } = await supabase.from('memories').insert({
      person_id: selectedPerson.id,
      memory: memoryText,
      importance: Number(importance),
    })

    if (error) {
      setStatus(error.message)
    } else {
      setMemoryText('')
      setImportance(5)
      await loadMemories(selectedPerson.id)
      await loadDashboard()
    }
  }

  async function saveTask() {
    if (!selectedPerson || !taskText.trim()) return

    const { error } = await supabase.from('tasks').insert({
      person_id: selectedPerson.id,
      task: taskText,
      due_date: dueDate || null,
      status: 'open',
    })

    if (error) {
      setStatus(error.message)
    } else {
      setTaskText('')
      setDueDate('')
      await loadTasks(selectedPerson.id)
      await loadDashboard()
    }
  }

  async function saveMeeting() {
    if (!selectedPerson || !meetingTitle.trim()) return

    const { error } = await supabase.from('meetings').insert({
      person_id: selectedPerson.id,
      title: meetingTitle,
      meeting_date: meetingDate || null,
      transcript,
      summary,
    })

    if (error) {
      setStatus(error.message)
    } else {
      setMeetingTitle('')
      setMeetingDate('')
      setTranscript('')
      setSummary('')
      await loadMeetings(selectedPerson.id)
    }
  }

  function selectPerson(person) {
    setSelectedPerson(person)
    setStatus('')
  }

  useEffect(() => {
    Promise.resolve().then(() => {
      loadPeople()
      loadDashboard()
    })
  }, [])

  useEffect(() => {
    if (!selectedPerson) {
      Promise.resolve().then(() => {
        setMemories([])
        setTasks([])
        setMeetings([])
      })
      return
    }

    Promise.resolve().then(() => {
      loadMemories(selectedPerson.id)
      loadTasks(selectedPerson.id)
      loadMeetings(selectedPerson.id)
    })
  }, [selectedPerson])

  const openTasksCount = tasks.filter((task) => task.status === 'open').length
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.status === b.status) return 0
    return a.status === 'open' ? -1 : 1
  })

  return (
    <div style={appShellStyle}>
      <h1>Executive AI Agent</h1>

      <div style={dashboardShellStyle}>
        <Dashboard {...dashboardData} />
      </div>

      <div style={workspaceStyle}>
        <aside style={leftColumnStyle}>
          <div style={panelStyle}>
            <h2>Add Contact</h2>

            <input
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={inputStyle}
            />

            <input
              placeholder="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              style={inputStyle}
            />

            <button onClick={savePerson} style={buttonStyle}>
              Save Contact
            </button>

            <p style={mutedTextStyle}>{status}</p>
          </div>

          <div style={panelStyle}>
            <h2>People <span style={countStyle}>{people.length}</span></h2>

            {people.length === 0 && <p>No contacts yet.</p>}

            {people.map((person) => (
              <div
                key={person.id}
                onClick={() => selectPerson(person)}
                style={{
                  ...personCardStyle,
                  borderColor: selectedPerson?.id === person.id ? '#c084fc' : '#2e303a',
                }}
              >
                <strong>{person.name}</strong>
                <br />
                <span style={mutedTextStyle}>{person.company || 'No company'}</span>
              </div>
            ))}
          </div>
        </aside>

        <main style={rightColumnStyle}>
          {!selectedPerson ? (
            <div style={emptyStateStyle}>Select a person to view details, memories, tasks, and meetings.</div>
          ) : (
            <>
              <div style={panelStyle}>
                <div style={personHeaderStyle}>
                  <div>
                    <h2>{selectedPerson.name}</h2>
                    <p style={mutedTextStyle}>{selectedPerson.company || 'No company'}</p>
                  </div>
                </div>

                <div style={summaryRowStyle}>
                  <SummaryItem label="Last contact" value={selectedPerson.last_contact || 'Not recorded'} />
                  <SummaryItem label="Open tasks" value={openTasksCount} />
                  <SummaryItem label="Meetings" value={meetings.length} />
                </div>

                <div style={detailsGridStyle}>
                  <p><strong>Role:</strong> {selectedPerson.role || 'Not added'}</p>
                  <p><strong>Priority:</strong> {selectedPerson.priority || 'Not added'}</p>
                  <p><strong>Phone:</strong> {selectedPerson.phone || 'Not added'}</p>
                  <p><strong>Email:</strong> {selectedPerson.email || 'Not added'}</p>
                </div>
                <p><strong>Notes:</strong> {selectedPerson.notes || 'No notes'}</p>
              </div>

              <SectionCard title="Memories" count={memories.length}>
                <textarea
                  placeholder="Memory"
                  value={memoryText}
                  onChange={(e) => setMemoryText(e.target.value)}
                  style={inputStyle}
                />
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={importance}
                  onChange={(e) => setImportance(e.target.value)}
                  style={inputStyle}
                />
                <button onClick={saveMemory} style={buttonStyle}>Add Memory</button>

                {memories.length === 0 && <p style={mutedTextStyle}>No memories yet.</p>}
                {memories.map((memory) => (
                  <div key={memory.id} style={recordStyle}>
                    <div style={recordHeaderStyle}>
                      <strong>{memory.memory}</strong>
                      <Badge label={`Importance ${memory.importance}`} tone={getImportanceTone(memory.importance)} />
                    </div>
                  </div>
                ))}
              </SectionCard>

              <SectionCard title="Tasks" count={tasks.length}>
                <input
                  placeholder="Task"
                  value={taskText}
                  onChange={(e) => setTaskText(e.target.value)}
                  style={inputStyle}
                />
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  style={inputStyle}
                />
                <button onClick={saveTask} style={buttonStyle}>Add Task</button>

                {sortedTasks.length === 0 && <p style={mutedTextStyle}>No tasks yet.</p>}
                {sortedTasks.map((task) => (
                  <div key={task.id} style={recordStyle}>
                    <div style={recordHeaderStyle}>
                      <strong>{task.task}</strong>
                      <Badge label={task.status || 'open'} tone={task.status === 'open' ? 'warning' : 'success'} />
                    </div>
                    <p style={mutedTextStyle}>Due: {task.due_date || 'No due date'}</p>
                  </div>
                ))}
              </SectionCard>

              <SectionCard title="Meetings" count={meetings.length}>
                <input
                  placeholder="Meeting title"
                  value={meetingTitle}
                  onChange={(e) => setMeetingTitle(e.target.value)}
                  style={inputStyle}
                />
                <input
                  type="datetime-local"
                  value={meetingDate}
                  onChange={(e) => setMeetingDate(e.target.value)}
                  style={inputStyle}
                />
                <textarea
                  placeholder="Transcript"
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  style={inputStyle}
                />
                <textarea
                  placeholder="Summary"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  style={inputStyle}
                />
                <button onClick={saveMeeting} style={buttonStyle}>Add Meeting</button>

                {meetings.length === 0 && <p style={mutedTextStyle}>No meetings yet.</p>}
                {meetings.map((meeting) => (
                  <div key={meeting.id} style={recordStyle}>
                    <div style={recordHeaderStyle}>
                      <strong>{meeting.title}</strong>
                      <Badge label="Meeting" tone="info" />
                    </div>
                    <p style={mutedTextStyle}>{meeting.meeting_date || 'No date'}</p>
                    {meeting.summary && <p>{meeting.summary}</p>}
                  </div>
                ))}
              </SectionCard>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

function SectionCard({ title, count, children }) {
  return (
    <section style={sectionCardStyle}>
      <h2>{title} <span style={countStyle}>{count}</span></h2>
      {children}
    </section>
  )
}

function SummaryItem({ label, value }) {
  return (
    <div style={summaryItemStyle}>
      <span style={mutedTextStyle}>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function Badge({ label, tone }) {
  return <span style={{ ...badgeStyle, ...badgeTones[tone] }}>{label}</span>
}

function getImportanceTone(importance) {
  if (Number(importance) >= 8) return 'danger'
  if (Number(importance) >= 5) return 'warning'
  return 'info'
}

const appShellStyle = { padding: 30, fontFamily: 'Arial', maxWidth: 1100, margin: '0 auto' }
const dashboardShellStyle = { marginBottom: 30 }
const workspaceStyle = {
  display: 'grid',
  gridTemplateColumns: 'minmax(260px, 340px) minmax(0, 1fr)',
  gap: 24,
  alignItems: 'start',
}
const leftColumnStyle = { display: 'flex', flexDirection: 'column', gap: 20 }
const rightColumnStyle = { display: 'flex', flexDirection: 'column', gap: 20 }
const inputStyle = { width: '100%', padding: 10, marginBottom: 10, boxSizing: 'border-box' }
const buttonStyle = { padding: '10px 20px', marginBottom: 10 }
const panelStyle = {
  border: '1px solid #2e303a',
  padding: 15,
  borderRadius: 10,
  textAlign: 'left',
}
const sectionCardStyle = { ...panelStyle }
const personCardStyle = {
  ...panelStyle,
  marginBottom: 10,
  cursor: 'pointer',
}
const emptyStateStyle = { ...panelStyle, color: '#9ca3af' }
const personHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 15,
  alignItems: 'flex-start',
}
const summaryRowStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 10,
  margin: '15px 0',
}
const summaryItemStyle = {
  border: '1px solid #2e303a',
  borderRadius: 8,
  padding: 10,
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
}
const detailsGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: 10,
}
const recordStyle = {
  borderTop: '1px solid #2e303a',
  paddingTop: 10,
  marginTop: 10,
}
const recordHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 10,
  alignItems: 'center',
}
const badgeStyle = {
  borderRadius: 999,
  padding: '3px 8px',
  fontSize: 12,
  whiteSpace: 'nowrap',
}
const badgeTones = {
  danger: { color: '#fecaca', background: 'rgba(239, 68, 68, 0.18)' },
  warning: { color: '#fde68a', background: 'rgba(245, 158, 11, 0.18)' },
  success: { color: '#bbf7d0', background: 'rgba(34, 197, 94, 0.18)' },
  info: { color: '#bfdbfe', background: 'rgba(59, 130, 246, 0.18)' },
}
const countStyle = { color: '#c084fc' }
const mutedTextStyle = { color: '#9ca3af' }
