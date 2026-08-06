import { useEffect, useState } from 'react'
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
  const [searchText, setSearchText] = useState('')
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

  const openTasks = tasks.filter((task) => task.status === 'open')
  const completedTasks = tasks.filter((task) => task.status !== 'open')
  const sortedTasks = [...openTasks, ...completedTasks]
  const dashboardTiles = [
    { label: 'Today', value: dashboardData.todayTasks.length, helper: 'Tasks due today' },
    { label: 'Overdue', value: dashboardData.overdueTasks.length, helper: 'Open overdue tasks' },
    { label: 'Stale Contacts', value: dashboardData.staleContacts.length, helper: 'Need follow-up' },
    { label: 'Important Memories', value: dashboardData.importantMemories.length, helper: 'High-signal notes' },
    { label: 'Open Commitments', value: dashboardData.openCommitments.length, helper: 'Outstanding promises' },
  ]

  return (
    <div style={appShellStyle}>
      <header style={pageHeaderStyle}>
        <div>
          <p style={eyebrowStyle}>Executive workspace</p>
          <h1 style={pageTitleStyle}>Executive AI Agent</h1>
        </div>
      </header>

      <section style={dashboardCardStyle}>
        <div style={dashboardHeaderStyle}>
          <div>
            <p style={eyebrowStyle}>Command center</p>
            <h2 style={sectionTitleStyle}>Executive Dashboard</h2>
          </div>
          <span style={dashboardBadgeStyle}>Live Supabase Data</span>
        </div>

        <div style={dashboardTilesStyle}>
          {dashboardTiles.map((tile) => (
            <div key={tile.label} style={metricTileStyle}>
              <span style={metricLabelStyle}>{tile.label}</span>
              <strong style={metricValueStyle}>{tile.value}</strong>
              <span style={mutedTextStyle}>{tile.helper}</span>
            </div>
          ))}
        </div>
      </section>

      <div style={workspaceStyle}>
        <aside style={peoplePanelStyle}>
          <div style={peoplePanelHeaderStyle}>
            <div>
              <p style={eyebrowStyle}>Contacts</p>
              <h2 style={sectionTitleStyle}>People</h2>
            </div>
            <span style={countBadgeStyle}>{people.length}</span>
          </div>

          <input
            placeholder="Search people"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={searchInputStyle}
          />

          <div style={addContactBoxStyle}>
            <h3 style={smallTitleStyle}>Add Contact</h3>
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

          <div style={peopleListStyle}>
            {people.length === 0 && <p style={mutedTextStyle}>No contacts yet.</p>}

            {people.map((person) => {
              const isSelected = selectedPerson?.id === person.id

              return (
                <button
                  key={person.id}
                  onClick={() => selectPerson(person)}
                  style={{
                    ...personCardStyle,
                    ...(isSelected ? selectedPersonCardStyle : {}),
                  }}
                >
                  <strong>{person.name}</strong>
                  <span style={mutedTextStyle}>{person.company || 'No company'}</span>
                </button>
              )
            })}
          </div>
        </aside>

        <main style={personWorkspaceStyle}>
          {!selectedPerson ? (
            <div style={emptyWorkspaceStyle}>
              <p style={eyebrowStyle}>No contact selected</p>
              <h2 style={sectionTitleStyle}>Choose a person from the left panel</h2>
              <p style={mutedTextStyle}>Their contact details, memories, tasks, and meetings will appear here.</p>
            </div>
          ) : (
            <>
              <section style={contactHeroCardStyle}>
                <div style={contactHeroTopStyle}>
                  <div>
                    <p style={eyebrowStyle}>Selected person</p>
                    <h2 style={contactNameStyle}>{selectedPerson.name}</h2>
                    <p style={companyTextStyle}>{selectedPerson.company || 'No company'}</p>
                  </div>
                  <Badge label={selectedPerson.priority || 'No priority'} tone={getPriorityTone(selectedPerson.priority)} />
                </div>

                <div style={contactGridStyle}>
                  <InfoItem label="Role" value={selectedPerson.role || 'Not added'} />
                  <InfoItem label="Phone" value={selectedPerson.phone || 'Not added'} />
                  <InfoItem label="Email" value={selectedPerson.email || 'Not added'} />
                  <InfoItem label="Last contact" value={selectedPerson.last_contact || 'Not recorded'} />
                </div>
              </section>

              <section style={dataSectionCardStyle}>
                <SectionHeader title="Important Memories" count={memories.length} />
                <div style={inlineFormStyle}>
                  <textarea
                    placeholder="Memory"
                    value={memoryText}
                    onChange={(e) => setMemoryText(e.target.value)}
                    style={wideInputStyle}
                  />
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={importance}
                    onChange={(e) => setImportance(e.target.value)}
                    style={smallInputStyle}
                  />
                  <button onClick={saveMemory} style={buttonStyle}>Add Memory</button>
                </div>

                <div style={miniCardListStyle}>
                  {memories.length === 0 && <p style={mutedTextStyle}>No memories yet.</p>}
                  {memories.map((memory) => (
                    <div key={memory.id} style={miniCardStyle}>
                      <p style={miniCardTitleStyle}>{memory.memory}</p>
                      <Badge label={`Importance ${memory.importance}`} tone={getImportanceTone(memory.importance)} />
                    </div>
                  ))}
                </div>
              </section>

              <section style={dataSectionCardStyle}>
                <SectionHeader title="Open Tasks" count={tasks.length} />
                <div style={inlineFormStyle}>
                  <input
                    placeholder="Task"
                    value={taskText}
                    onChange={(e) => setTaskText(e.target.value)}
                    style={wideInputStyle}
                  />
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    style={smallInputStyle}
                  />
                  <button onClick={saveTask} style={buttonStyle}>Add Task</button>
                </div>

                <div style={miniCardListStyle}>
                  {sortedTasks.length === 0 && <p style={mutedTextStyle}>No tasks yet.</p>}
                  {openTasks.map((task) => (
                    <TaskMiniCard key={task.id} task={task} />
                  ))}

                  {completedTasks.length > 0 && (
                    <div style={completedDividerStyle}>Completed</div>
                  )}

                  {completedTasks.map((task) => (
                    <TaskMiniCard key={task.id} task={task} />
                  ))}
                </div>
              </section>

              <section style={dataSectionCardStyle}>
                <SectionHeader title="Meetings" count={meetings.length} />
                <div style={stackedFormStyle}>
                  <div style={inlineFormStyle}>
                    <input
                      placeholder="Meeting title"
                      value={meetingTitle}
                      onChange={(e) => setMeetingTitle(e.target.value)}
                      style={wideInputStyle}
                    />
                    <input
                      type="datetime-local"
                      value={meetingDate}
                      onChange={(e) => setMeetingDate(e.target.value)}
                      style={smallInputStyle}
                    />
                    <button onClick={saveMeeting} style={buttonStyle}>Add Meeting</button>
                  </div>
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
                </div>

                <div style={miniCardListStyle}>
                  {meetings.length === 0 && <p style={mutedTextStyle}>No meetings yet.</p>}
                  {meetings.map((meeting) => (
                    <div key={meeting.id} style={meetingMiniCardStyle}>
                      <div>
                        <p style={miniCardTitleStyle}>{meeting.title}</p>
                        <p style={mutedTextStyle}>{meeting.summary || 'No summary yet.'}</p>
                      </div>
                      <span style={meetingDateStyle}>{meeting.meeting_date || 'No date'}</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

function SectionHeader({ title, count }) {
  return (
    <div style={sectionHeaderStyle}>
      <h2 style={sectionTitleStyle}>{title}</h2>
      <span style={countBadgeStyle}>{count}</span>
    </div>
  )
}

function InfoItem({ label, value }) {
  return (
    <div style={infoItemStyle}>
      <span style={mutedTextStyle}>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function TaskMiniCard({ task }) {
  return (
    <div style={miniCardStyle}>
      <div>
        <p style={miniCardTitleStyle}>{task.task}</p>
        <p style={mutedTextStyle}>Due: {task.due_date || 'No due date'}</p>
      </div>
      <Badge label={task.status || 'open'} tone={task.status === 'open' ? 'warning' : 'success'} />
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

function getPriorityTone(priority) {
  if (!priority) return 'info'
  if (String(priority).toLowerCase().includes('high')) return 'danger'
  if (String(priority).toLowerCase().includes('medium')) return 'warning'
  return 'success'
}


const appShellStyle = {
  padding: 30,
  fontFamily: 'Arial',
  maxWidth: 1280,
  margin: '0 auto',
}
const pageHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 24,
}
const pageTitleStyle = { margin: 0 }
const eyebrowStyle = {
  color: '#c084fc',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: 1.2,
  marginBottom: 4,
  textTransform: 'uppercase',
}
const dashboardCardStyle = {
  border: '1px solid #3f3f46',
  borderRadius: 18,
  padding: 24,
  marginBottom: 32,
  textAlign: 'left',
  background: 'linear-gradient(135deg, rgba(31, 32, 40, 0.96), rgba(22, 23, 29, 0.96))',
  boxShadow: '0 18px 40px rgba(0, 0, 0, 0.25)',
}
const dashboardHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 16,
  alignItems: 'flex-start',
  marginBottom: 18,
}
const dashboardBadgeStyle = {
  border: '1px solid rgba(192, 132, 252, 0.5)',
  borderRadius: 999,
  color: '#e9d5ff',
  padding: '6px 10px',
  fontSize: 12,
}
const dashboardTilesStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(5, minmax(130px, 1fr))',
  gap: 14,
}
const metricTileStyle = {
  border: '1px solid #3f3f46',
  borderRadius: 14,
  padding: 16,
  background: 'rgba(15, 16, 22, 0.72)',
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
}
const metricLabelStyle = { color: '#f3f4f6', fontWeight: 700 }
const metricValueStyle = { color: '#ffffff', fontSize: 34, lineHeight: 1 }
const workspaceStyle = {
  display: 'grid',
  gridTemplateColumns: '260px minmax(0, 1fr)',
  gap: 28,
  alignItems: 'start',
}
const peoplePanelStyle = {
  border: '1px solid #3f3f46',
  borderRadius: 18,
  padding: 16,
  background: 'rgba(31, 32, 40, 0.88)',
  textAlign: 'left',
  position: 'sticky',
  top: 20,
}
const peoplePanelHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 14,
}
const searchInputStyle = {
  width: '100%',
  padding: 10,
  marginBottom: 16,
  boxSizing: 'border-box',
  borderRadius: 10,
  border: '1px solid #3f3f46',
  background: '#16171d',
  color: '#f3f4f6',
}
const addContactBoxStyle = {
  border: '1px solid #3f3f46',
  borderRadius: 14,
  padding: 12,
  marginBottom: 18,
  background: 'rgba(22, 23, 29, 0.75)',
}
const peopleListStyle = { display: 'flex', flexDirection: 'column', gap: 10 }
const personWorkspaceStyle = { display: 'flex', flexDirection: 'column', gap: 28, minWidth: 0 }
const inputStyle = {
  width: '100%',
  padding: 10,
  marginBottom: 10,
  boxSizing: 'border-box',
  borderRadius: 10,
  border: '1px solid #3f3f46',
  background: '#16171d',
  color: '#f3f4f6',
}
const wideInputStyle = { ...inputStyle, marginBottom: 0, flex: '1 1 260px' }
const smallInputStyle = { ...inputStyle, marginBottom: 0, flex: '0 0 170px' }
const buttonStyle = {
  padding: '10px 16px',
  marginBottom: 0,
  borderRadius: 10,
  border: '1px solid rgba(192, 132, 252, 0.5)',
  background: 'rgba(192, 132, 252, 0.16)',
  color: '#f3f4f6',
  cursor: 'pointer',
}
const personCardStyle = {
  width: '100%',
  border: '1px solid #3f3f46',
  borderRadius: 14,
  padding: 14,
  background: 'rgba(22, 23, 29, 0.72)',
  color: '#f3f4f6',
  cursor: 'pointer',
  textAlign: 'left',
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
}
const selectedPersonCardStyle = {
  borderColor: '#c084fc',
  background: 'rgba(192, 132, 252, 0.18)',
}
const emptyWorkspaceStyle = {
  border: '1px solid #3f3f46',
  borderRadius: 18,
  padding: 28,
  background: 'rgba(31, 32, 40, 0.72)',
  textAlign: 'left',
}
const contactHeroCardStyle = {
  border: '1px solid #52525b',
  borderRadius: 22,
  padding: 28,
  background: 'linear-gradient(135deg, rgba(39, 39, 48, 0.98), rgba(24, 24, 31, 0.98))',
  textAlign: 'left',
  boxShadow: '0 20px 45px rgba(0, 0, 0, 0.24)',
}
const contactHeroTopStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 16,
  alignItems: 'flex-start',
  marginBottom: 22,
}
const contactNameStyle = { margin: '0 0 6px', fontSize: 34, lineHeight: 1.1 }
const companyTextStyle = { color: '#9ca3af', fontSize: 18 }
const contactGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
  gap: 12,
}
const infoItemStyle = {
  border: '1px solid #3f3f46',
  borderRadius: 12,
  padding: 12,
  background: 'rgba(15, 16, 22, 0.62)',
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
}
const dataSectionCardStyle = {
  border: '1px solid #3f3f46',
  borderRadius: 18,
  padding: 22,
  background: 'rgba(31, 32, 40, 0.82)',
  textAlign: 'left',
}
const sectionHeaderStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 18,
}
const sectionTitleStyle = { margin: 0 }
const countBadgeStyle = {
  borderRadius: 999,
  padding: '4px 10px',
  background: 'rgba(192, 132, 252, 0.16)',
  color: '#e9d5ff',
  border: '1px solid rgba(192, 132, 252, 0.5)',
  fontWeight: 700,
}
const inlineFormStyle = {
  display: 'flex',
  gap: 10,
  alignItems: 'stretch',
  marginBottom: 18,
}
const stackedFormStyle = { marginBottom: 18 }
const miniCardListStyle = { display: 'flex', flexDirection: 'column', gap: 12 }
const miniCardStyle = {
  border: '1px solid #3f3f46',
  borderRadius: 14,
  padding: 14,
  background: 'rgba(15, 16, 22, 0.62)',
  display: 'flex',
  justifyContent: 'space-between',
  gap: 14,
  alignItems: 'flex-start',
}
const meetingMiniCardStyle = { ...miniCardStyle, alignItems: 'center' }
const miniCardTitleStyle = { margin: 0, color: '#f3f4f6', fontWeight: 700 }
const completedDividerStyle = {
  borderTop: '1px solid #3f3f46',
  color: '#9ca3af',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: 1.1,
  marginTop: 4,
  paddingTop: 12,
  textTransform: 'uppercase',
}
const meetingDateStyle = {
  color: '#bfdbfe',
  whiteSpace: 'nowrap',
  fontSize: 13,
}
const smallTitleStyle = { margin: '0 0 10px', color: '#f3f4f6' }
const badgeStyle = {
  borderRadius: 999,
  padding: '4px 9px',
  fontSize: 12,
  whiteSpace: 'nowrap',
  border: '1px solid transparent',
}
const badgeTones = {
  danger: { color: '#fecaca', background: 'rgba(239, 68, 68, 0.18)', borderColor: 'rgba(239, 68, 68, 0.35)' },
  warning: { color: '#fde68a', background: 'rgba(245, 158, 11, 0.18)', borderColor: 'rgba(245, 158, 11, 0.35)' },
  success: { color: '#bbf7d0', background: 'rgba(34, 197, 94, 0.18)', borderColor: 'rgba(34, 197, 94, 0.35)' },
  info: { color: '#bfdbfe', background: 'rgba(59, 130, 246, 0.18)', borderColor: 'rgba(59, 130, 246, 0.35)' },
}
const mutedTextStyle = { color: '#9ca3af' }
