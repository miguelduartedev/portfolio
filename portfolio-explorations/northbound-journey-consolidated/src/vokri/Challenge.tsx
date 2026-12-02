import { useState } from 'react'

const pairs = [
  ['näkökulma', 'perspective'],
  ['perustella', 'to justify'],
  ['tavoitella', 'to pursue'],
  ['harkita', 'to consider'],
  ['neuvotella', 'to negotiate'],
] as const
const indices = pairs.map((_, i) => i)
function shuffled() {
  const order = [...indices]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  if (order.every((value, i) => value === i)) order.push(order.shift()!)
  return order
}
type Selection = { side: 0 | 1; id: number }
export function Challenge() {
  const [english, setEnglish] = useState(shuffled)
  const [selection, setSelection] = useState<Selection | null>(null)
  const [matched, setMatched] = useState<number[]>([])
  const [message, setMessage] = useState('')
  const complete = matched.length === pairs.length
  function choose(side: 0 | 1, id: number) {
    if (matched.includes(id)) return
    if (!selection || selection.side === side) {
      setSelection(selection?.id === id ? null : { side, id })
      setMessage('')
    } else {
      setSelection(null)
      if (selection.id === id) {
        setMatched([...matched, id])
        setMessage(pairs[id].join(' · ') + ' — matched.')
      } else setMessage('Try another pairing.')
    }
  }
  function restart() {
    setEnglish(shuffled())
    setSelection(null)
    setMatched([])
    setMessage('A new round is ready.')
  }
  return (
    <div className="vk-match">
      <h3 lang={complete ? 'fi' : 'en'}>
        {complete ? 'Hyvin tehty!' : 'How’s your Finnish?'}
      </h3>
      <p>
        {complete
          ? 'Well done. All five pairs matched.'
          : 'Match each Finnish word to its English meaning.'}
      </p>
      <progress max={5} value={matched.length} aria-label="Matched pairs" />
      <div className="vk-pairs">
        {(['Finnish', 'English'] as const).map((label, side) => (
          <div key={label} role="group" aria-label={label}>
            <h4>{label}</h4>
            {(side === 0 ? indices : english).map((id) => (
              <button
                type="button"
                key={id}
                lang={side === 0 ? 'fi' : 'en'}
                disabled={matched.includes(id)}
                aria-pressed={selection?.side === side && selection.id === id}
                onClick={() => choose(side === 0 ? 0 : 1, id)}
              >
                {pairs[id][side]}
                {matched.includes(id) && ' ✓'}
              </button>
            ))}
          </div>
        ))}
      </div>
      <p className="vk-feedback" role="status">
        {matched.length + ' of 5 pairs. ' + (complete ? 'Well done!' : message)}
      </p>
      <button
        className="vk-restart"
        style={{ visibility: complete ? 'visible' : 'hidden' }}
        onClick={restart}
      >
        Practise again
      </button>
    </div>
  )
}
