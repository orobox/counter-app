import { useEffect, useState } from 'react'

function App() {
  const [count, setCount] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Load initial count from backend
  useEffect(() => {
    fetch('/api/count')
      .then((r) => r.json())
      .then((data) => setCount(data.count))
      .catch(() => setError('Could not reach backend'))
  }, [])

  const increment = async () => {
    try {
      const r = await fetch('/api/increment', { method: 'POST' })
      const data = await r.json()
      setCount(data.count)
    } catch {
      setError('Could not reach backend')
    }
  }

  return (
    <div style={{ fontFamily: 'sans-serif', textAlign: 'center', marginTop: '4rem' }}>
      <h1>Counter</h1>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <p style={{ fontSize: '3rem', margin: '1rem 0' }}>
        {count === null ? '…' : count}
      </p>
      <button
        onClick={increment}
        style={{ fontSize: '1.2rem', padding: '0.5rem 2rem', cursor: 'pointer' }}
      >
        Increment
      </button>
    </div>
  )
}

export default App
