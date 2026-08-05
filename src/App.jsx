import { useEffect, useState } from 'react'
import { supabase } from './lib/supabase'

export default function App() {
  const [name, setName] = useState('')
  const [company, setCompany] = useState('')
  const [people, setPeople] = useState([])
  const [selectedPerson, setSelectedPerson] = useState(null)
  const [status, setStatus] = useState('')

  async function loadPeople() {
    const { data, error } = await supabase
      .from('people')
      .select('*')
      .order('id', { ascending: false })

    if (!error) setPeople(data)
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
      loadPeople()
    }
  }

  useEffect(() => {
    loadPeople()
  }, [])

  return (
    <div style={{ padding: 30, fontFamily: 'Arial', maxWidth: 700 }}>
      <h1>Executive AI Agent</h1>

      <h2>Add Contact</h2>

      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        style={{ width: '100%', padding: 10, marginBottom: 10 }}
      />

      <input
        placeholder="Company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        style={{ width: '100%', padding: 10, marginBottom: 10 }}
      />

      <button onClick={savePerson} style={{ padding: '10px 20px' }}>
        Save Contact
      </button>

      <p>{status}</p>

      <hr style={{ margin: '30px 0' }} />

      <h2>People</h2>

      {people.length === 0 && <p>No contacts yet.</p>}

      {people.map((person) => (
        <div
          key={person.id}
          onClick={() => setSelectedPerson(person)}
          style={{
            border: '1px solid #ddd',
            padding: 15,
            borderRadius: 10,
            marginBottom: 10,
            cursor: 'pointer',
          }}
        >
          <strong>{person.name}</strong>
          <br />
          <span style={{ color: '#666' }}>
            {person.company || 'No company'}
          </span>
        </div>
      ))}

      {selectedPerson && (
        <>
          <hr style={{ margin: '30px 0' }} />

          <h2>Contact Details</h2>

          <div
            style={{
              border: '1px solid #ddd',
              padding: 20,
              borderRadius: 10,
            }}
          >
            <h3>{selectedPerson.name}</h3>
            <p>
              <strong>Company:</strong> {selectedPerson.company || 'Not added'}
            </p>
            <p>
              <strong>Phone:</strong> {selectedPerson.phone || 'Not added'}
            </p>
            <p>
              <strong>Email:</strong> {selectedPerson.email || 'Not added'}
            </p>
            <p>
              <strong>Notes:</strong> {selectedPerson.notes || 'No notes'}
            </p>
          </div>
        </>
      )}
    </div>
  )
}