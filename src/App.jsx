import { useEffect, useMemo, useState } from 'react'
import { supabase } from './lib/supabase'
import Dashboard from './components/Dashboard'
import { getDashboardData } from './services/dashboardService'

export default function App() {
  const [people, setPeople] = useState([])
  const [selectedPerson, setSelectedPerson] = useState(null)

  const [name, setName] = useState('')
  const [company, setCompany] = useState('')

  const [memory, setMemory] = useState('')
  const [importance, setImportance] = useState(5)

  const [task, setTask] = useState('')
  const [dueDate, setDueDate] = useState('')

  const [meetingTitle, setMeetingTitle] = useState('')
  const [meetingDate, setMeetingDate] = useState('')
  const [transcript, setTranscript] = useState('')
  const [summary, setSummary] = useState('')

  const [memories, setMemories] = useState([])
  const [tasks, setTasks] = useState([])
  const [meetings, setMeetings] = useState([])
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    loadPeople()
    loadDashboard()
  }, [])

  useEffect(() => {
    if (selectedPerson) {
      loadPersonData(selectedPerson.id)
    }
  }, [selectedPerson])

  async function loadPeople() {
    const { data } = await supabase
      .from('people')
      .select('*')
      .order('name')

    setPeople(data || [])

    if (!selectedPerson && data?.length) {
      setSelectedPerson(data[0])
    }
  }

  async function loadDashboard() {
    setDashboard(await getDashboardData())
  }

  async function loadPersonData(personId) {
    const [{ data: memoryData }, { data: taskData }, { data: meetingData }] =
      await Promise.all([
        supabase
          .from('memories')
          .select('*')
          .eq('person_id', personId)
          .order('importance', { ascending: false }),

        supabase
          .from('tasks')
          .select('*')
          .eq('person_id', personId)
          .order('status')
          .order('due_date', { ascending: true }),

        supabase
          .from('meetings')
          .select('*')
          .eq('person_id', personId)
          .order('meeting_date', { ascending: false }),
      ])

    setMemories(memoryData || [])
    setTasks(taskData || [])
    setMeetings(meetingData || [])
  }

  async function addPerson() {
    if (!name.trim()) return

    const { data } = await supabase
      .from('people')
      .insert([{ name, company }])
      .select()
      .single()

    if (data) {
      setPeople((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)))
      setSelectedPerson(data)
    }

    setName('')
    setCompany('')
  }

  async function addMemory() {
    if (!selectedPerson || !memory.trim()) return

    await supabase.from('memories').insert([
      {
        person_id: selectedPerson.id,
        memory,
        importance,
      },
    ])

    setMemory('')
    setImportance(5)

    await loadPersonData(selectedPerson.id)
    await loadDashboard()
  }

  async function addTask() {
    if (!selectedPerson || !task.trim()) return

    await supabase.from('tasks').insert([
      {
        person_id: selectedPerson.id,
        task,
        due_date: dueDate || null,
        status: 'open',
      },
    ])

    setTask('')
    setDueDate('')

    await loadPersonData(selectedPerson.id)
    await loadDashboard()
  }

  async function completeTask(taskId) {
    await supabase
      .from('tasks')
      .update({ status: 'done' })
      .eq('id', taskId)

    await loadPersonData(selectedPerson.id)
    await loadDashboard()
  }

  async function addMeeting() {
    if (!selectedPerson || !meetingTitle.trim()) return

    await supabase.from('meetings').insert([
      {
        person_id: selectedPerson.id,
        title: meetingTitle,
        meeting_date: meetingDate || null,
        transcript,
        summary,
      },
    ])

    if (meetingDate) {
      await supabase
        .from('people')
        .update({ last_contact: meetingDate })
        .eq('id', selectedPerson.id)
    }

    setMeetingTitle('')
    setMeetingDate('')
    setTranscript('')
    setSummary('')

    await loadPersonData(selectedPerson.id)
    await loadDashboard()
    await loadPeople()
  }

  const openTasks = useMemo(
    () => tasks.filter((t) => t.status === 'open'),
    [tasks]
  )

  const doneTasks = useMemo(
    () => tasks.filter((t) => t.status === 'done'),
    [tasks]
  )

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#050816',
        color: '#f8fafc',
        padding: 24,
        fontFamily: 'Inter, system-ui, sans-serif',
      }}
    >
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        <Dashboard data={dashboard} />

        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          {/* LEFT PANEL */}
          <div
            style={{
              width: 280,
              background: '#0f172a',
              border: '1px solid #1e293b',
              borderRadius: 20,
              padding: 18,
              position: 'sticky',
              top: 24,
            }}
          >
            <h2 style={{ marginTop: 0 }}>People</h2>

            <input
              placeholder='Search'
              style={{
                width: '100%',
                padding: 10,
                borderRadius: 12,
                border: '1px solid #334155',
                background: '#111827',
                color: '#fff',
                marginBottom: 16,
              }}
            />

            <div style={{ display: 'grid', gap: 12 }}>
              {people.map((person) => {
                const active = selectedPerson?.id === person.id

                return (
                  <button
                    key={person.id}
                    onClick={() => setSelectedPerson(person)}
                    style={{
                      textAlign: 'left',
                      padding: 14,
                      borderRadius: 16,
                      border: active ? '1px solid #60a5fa' : '1px solid #1e293b',
                      background: active ? '#13233f' : '#0b1220',
                      color: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ fontWeight: 700 }}>{person.name}</div>
                    <div style={{ color: '#94a3b8', fontSize: 13 }}>
                      {person.company || 'No company'}
                    </div>
                  </button>
                )
              })}
            </div>

            <div
              style={{
                marginTop: 20,
                paddingTop: 20,
                borderTop: '1px solid #1e293b',
              }}
            >
              <h3>Add Contact</h3>

              <input
                placeholder='Name'
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={inputStyle}
              />

              <input
                placeholder='Company'
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                style={inputStyle}
              />

              <button onClick={addPerson} style={primaryButton}>
                Save Contact
              </button>
            </div>
          </div>

          {/* RIGHT WORKSPACE */}
          <div style={{ flex: 1, display: 'grid', gap: 24 }}>
            {selectedPerson ? (
              <>
                {/* CONTACT HEADER */}
                <div style={cardStyle}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 16,
                    }}
                  >
                    <div>
                      <h1 style={{ margin: 0, fontSize: 34 }}>{selectedPerson.name}</h1>
                      <div style={{ color: '#94a3b8', marginTop: 6 }}>
                        {selectedPerson.company || 'No company'}
                      </div>
                    </div>

                    <div
                      style={{
                        background: '#1e293b',
                        border: '1px solid #334155',
                        padding: '6px 12px',
                        borderRadius: 999,
                        color: '#cbd5e1',
                        fontSize: 13,
                      }}
                    >
                      Contact
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                      gap: 16,
                      marginTop: 24,
                    }}
                  >
                    <Stat label='Phone' value={selectedPerson.phone || 'Not added'} />
                    <Stat label='Email' value={selectedPerson.email || 'Not added'} />
                    <Stat
                      label='Last contact'
                      value={
                        selectedPerson.last_contact
                          ? new Date(selectedPerson.last_contact).toLocaleDateString()
                          : 'Never'
                      }
                    />
                    <Stat label='Open tasks' value={String(openTasks.length)} />
                  </div>
                </div>

                {/* MEMORIES */}
                <Section
                  title='Important Memories'
                  count={memories.length}
                  action={
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <input
                        placeholder='Memory'
                        value={memory}
                        onChange={(e) => setMemory(e.target.value)}
                        style={{ ...inputStyle, minWidth: 220 }}
                      />
                      <input
                        type='number'
                        min='1'
                        max='10'
                        value={importance}
                        onChange={(e) => setImportance(Number(e.target.value))}
                        style={{ ...inputStyle, width: 80 }}
                      />
                      <button onClick={addMemory} style={primaryButton}>
                        Add Memory
                      </button>
                    </div>
                  }
                >
                  {memories.length === 0 ? (
                    <EmptyState text='No memories yet' />
                  ) : (
                    <div style={{ display: 'grid', gap: 12 }}>
                      {memories.map((m) => (
                        <div key={m.id} style={itemCard}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 12,
                            }}
                          >
                            <div style={{ fontWeight: 600 }}>{m.memory}</div>
                            <Badge value={m.importance} color='#2563eb' />
                          </div>

                          <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 8 }}>
                            {new Date(m.created_at).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Section>

                {/* TASKS */}
                <Section
                  title='Tasks'
                  count={tasks.length}
                  action={
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                      <input
                        placeholder='Task'
                        value={task}
                        onChange={(e) => setTask(e.target.value)}
                        style={{ ...inputStyle, minWidth: 220 }}
                      />
                      <input
                        type='date'
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        style={inputStyle}
                      />
                      <button onClick={addTask} style={primaryButton}>
                        Add Task
                      </button>
                    </div>
                  }
                >
                  <div style={{ display: 'grid', gap: 12 }}>
                    {openTasks.map((t) => (
                      <div key={t.id} style={itemCard}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 12,
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 600 }}>{t.task}</div>
                            <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 6 }}>
                              {t.due_date
                                ? new Date(t.due_date).toLocaleDateString()
                                : 'No due date'}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <Badge value='OPEN' color='#ea580c' />
                            <button onClick={() => completeTask(t.id)} style={ghostButton}>
                              Done
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {doneTasks.length > 0 && (
                      <>
                        <div
                          style={{
                            marginTop: 8,
                            paddingTop: 16,
                            borderTop: '1px solid #1e293b',
                            color: '#94a3b8',
                            fontWeight: 600,
                          }}
                        >
                          Completed
                        </div>

                        {doneTasks.map((t) => (
                          <div key={t.id} style={{ ...itemCard, opacity: 0.72 }}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 12,
                              }}
                            >
                              <div>
                                <div style={{ textDecoration: 'line-through' }}>{t.task}</div>
                                <div style={{ color: '#94a3b8', fontSize: 13, marginTop: 6 }}>
                                  {t.due_date
                                    ? new Date(t.due_date).toLocaleDateString()
                                    : 'No due date'}
                                </div>
                              </div>

                              <Badge value='DONE' color='#16a34a' />
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </Section>

                {/* MEETINGS */}
                <Section
                  title='Meetings'
                  count={meetings.length}
                  action={
                    <div style={{ display: 'grid', gap: 10 }}>
                      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <input
                          placeholder='Meeting title'
                          value={meetingTitle}
                          onChange={(e) => setMeetingTitle(e.target.value)}
                          style={{ ...inputStyle, minWidth: 220 }}
                        />

                        <input
                          type='datetime-local'
                          value={meetingDate}
                          onChange={(e) => setMeetingDate(e.target.value)}
                          style={inputStyle}
                        />
                      </div>

                      <textarea
                        placeholder='Transcript'
                        value={transcript}
                        onChange={(e) => setTranscript(e.target.value)}
                        rows={4}
                        style={textareaStyle}
                      />

                      <textarea
                        placeholder='Summary'
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        rows={3}
                        style={textareaStyle}
                      />

                      <button onClick={addMeeting} style={primaryButton}>
                        Add Meeting
                      </button>
                    </div>
                  }
                >
                  {meetings.length === 0 ? (
                    <EmptyState text='No meetings yet' />
                  ) : (
                    <div style={{ display: 'grid', gap: 12 }}>
                      {meetings.map((m) => (
                        <div key={m.id} style={itemCard}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 12,
                            }}
                          >
                            <div style={{ fontWeight: 700 }}>{m.title}</div>

                            <div style={{ color: '#94a3b8', fontSize: 13 }}>
                              {m.meeting_date
                                ? new Date(m.meeting_date).toLocaleDateString()
                                : 'No date'}
                            </div>
                          </div>

                          {m.summary && (
                            <div style={{ marginTop: 10, color: '#cbd5e1', lineHeight: 1.5 }}>
                              {m.summary}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </Section>
              </>
            ) : (
              <div style={cardStyle}>Select a contact to view details.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, count, action, children }) {
  return (
    <div style={cardStyle}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <h2 style={{ margin: 0 }}>{title}</h2>
          <Badge value={count} color='#334155' />
        </div>

        {action}
      </div>

      {children}
    </div>
  )
}

function Badge({ value, color }) {
  return (
    <span
      style={{
        background: color,
        color: '#fff',
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: 12,
        fontWeight: 700,
      }}
    >
      {value}
    </span>
  )
}

function Stat({ label, value }) {
  return (
    <div
      style={{
        background: '#0b1220',
        border: '1px solid #1e293b',
        borderRadius: 16,
        padding: 16,
      }}
    >
      <div style={{ color: '#94a3b8', fontSize: 12, marginBottom: 6 }}>{label}</div>
      <div style={{ fontWeight: 700 }}>{value}</div>
    </div>
  )
}

function EmptyState({ text }) {
  return (
    <div
      style={{
        border: '1px dashed #334155',
        borderRadius: 16,
        padding: 24,
        textAlign: 'center',
        color: '#94a3b8',
      }}
    >
      {text}
    </div>
  )
}

const cardStyle = {
  background: '#0f172a',
  border: '1px solid #1e293b',
  borderRadius: 20,
  padding: 22,
}

const itemCard = {
  background: '#0b1220',
  border: '1px solid #1e293b',
  borderRadius: 16,
  padding: 16,
}

const inputStyle = {
  padding: 10,
  borderRadius: 12,
  border: '1px solid #334155',
  background: '#111827',
  color: '#fff',
}

const textareaStyle = {
  padding: 12,
  borderRadius: 12,
  border: '1px solid #334155',
  background: '#111827',
  color: '#fff',
  resize: 'vertical',
}

const primaryButton = {
  padding: '10px 16px',
  borderRadius: 12,
  border: 'none',
  background: '#2563eb',
  color: '#fff',
  fontWeight: 700,
  cursor: 'pointer',
}

const ghostButton = {
  padding: '8px 12px',
  borderRadius: 10,
  border: '1px solid #334155',
  background: 'transparent',
  color: '#e2e8f0',
  cursor: 'pointer',
}
