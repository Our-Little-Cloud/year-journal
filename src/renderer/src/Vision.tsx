// The vision board: one big corkboard for the year.
import { useState } from 'react'
import { Board } from './Board'
import { paper, useDesk } from './ui'

export const VISION: [number, number] = [2560, 1440]
export function VisionSpread() {
  const { tell } = useDesk(), [busy, setBusy] = useState(false)
  const save = async () => { if (busy) return; setBusy(true); const r = await window.journal.saveBoard(); setBusy(false); if (r) tell(<><b className="title">{r.ok ? 'SAVED AS A PICTURE' : 'THAT DID NOT WORK'}</b><span className="hand path">{r.message}</span></>) }
  return <Board board="vision" size={VISION} view={{ x: 20, y: 16, w: 1339, h: 753 }} zoomable className="cork" style={{ ...paper('cork'), backgroundSize: '100% 100%' }}
    empty={<div className="slip corkhint" style={paper('strip')}><p className="hand">Drag pictures onto the board, paste them, or start with the tools below.</p></div>}
    bar={(tools, more) => <div className="boardbar">{tools}{more}</div>} more={() => <div className="boardtools hand barright"><div><button disabled={busy} onClick={() => void save()}>{busy ? 'one moment' : 'save the board as a picture'}</button></div></div>} />
}
