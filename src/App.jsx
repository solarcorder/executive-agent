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

  return (
    <div style={{ padding: 30, fontFamily: 'Arial', maxWidth: 700, margin: '0 auto' }}>
      <h1>Executive AI Agent</h1>

      <Dashboard {...dashboardData} />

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

      <p>{status}</p>

      <hr style={{ margin: '30px 0' }} />

      <h2>People</h2>

      {people.length === 0 && <p>No contacts yet.</p>}

      {people.map((person) => (
        <div key={person.id} onClick={() => selectPerson(person)} style={personCardStyle}>
          <strong>{person.name}</strong>
          <br />
          <span style={{ color: '#9ca3af' }}>{person.company || 'No company'}</span>
        </div>
      ))}

      {selectedPerson && (
        <>
          <hr style={{ margin: '30px 0' }} />

          <h2>Contact Details</h2>

          <div style={detailCardStyle}>
            <h3>{selectedPerson.name}</h3>
            <p><strong>Company:</strong> {selectedPerson.company || 'Not added'}</p>
            <p><strong>Phone:</strong> {selectedPerson.phone || 'Not added'}</p>
            <p><strong>Email:</strong> {selectedPerson.email || 'Not added'}</p>
            <p><strong>Notes:</strong> {selectedPerson.notes || 'No notes'}</p>
          </div>

          <h2>Memories</h2>
          <textarea placeholder="Memory" value={memoryText} onChange={(e) => setMemoryText(e.target.value)} style={inputStyle} />
          <input type="number" min="1" max="10" value={importance} onChange={(e) => setImportance(e.target.value)} style={inputStyle} />
          <button onClick={saveMemory} style={buttonStyle}>Add Memory</button>
          {memories.map((memory) => <p key={memory.id}>{memory.memory} (importance {memory.importance})</p>)}

          <h2>Tasks</h2>
          <input placeholder="Task" value={taskText} onChange={(e) => setTaskText(e.target.value)} style={inputStyle} />
          <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} style={inputStyle} />
          <button onClick={saveTask} style={buttonStyle}>Add Task</button>
          {tasks.map((task) => <p key={task.id}>{task.task} — {task.status}</p>)}

          <h2>Meetings</h2>
          <input placeholder="Meeting title" value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} style={inputStyle} />
          <input type="datetime-local" value={meetingDate} onChange={(e) => setMeetingDate(e.target.value)} style={inputStyle} />
          <textarea placeholder="Transcript" value={transcript} onChange={(e) => setTranscript(e.target.value)} style={inputStyle} />
          <textarea placeholder="Summary" value={summary} onChange={(e) => setSummary(e.target.value)} style={inputStyle} />
          <button onClick={saveMeeting} style={buttonStyle}>Add Meeting</button>
          {meetings.map((meeting) => <p key={meeting.id}>{meeting.title} — {meeting.meeting_date || 'No date'}</p>)}
        </>
      )}
    </div>
  )
}

const inputStyle = { width: '100%', padding: 10, marginBottom: 10, boxSizing: 'border-box' }
const buttonStyle = { padding: '10px 20px', marginBottom: 10 }
const detailCardStyle = {
  border: '1px solid #2e303a',
  padding: 15,
  borderRadius: 10,
  marginBottom: 10,
  textAlign: 'left',
}

const personCardStyle = {
  ...detailCardStyle,
  cursor: 'pointer',
}
