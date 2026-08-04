import { useState } from 'react'
import { supabase } from './lib/supabase'

export default function App() {
  const [status, setStatus] = useState('')

  async function addTestMemory() {
    setStatus('Saving...')

    const { error } = await supabase.from('memories').insert({
      person_name: 'Ahmed',
      memory: 'Prefers WhatsApp for urgent communication',
      importance: 8,
    })

    if (error) {
      setStatus('Error: ' + error.message)
    } else {
      setStatus('Memory saved successfully!')
    }
  }

  return (
    <div style={{ padding: 40, fontFamily: 'Arial' }}>
      <h1>Executive AI Agent</h1>

      <button
        onClick={addTestMemory}
        style={{
          padding: '12px 20px',
          fontSize: 16,
          cursor: 'pointer',
        }}
      >
        Add Test Memory
      </button>

      <p style={{ marginTop: 20 }}>{status}</p>
    </div>
  )
}