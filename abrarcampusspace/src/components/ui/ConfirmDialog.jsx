import { useState } from 'react'
import Modal from './Modal'
import Icon from './Icon'

export default function ConfirmDialog({ title, message, confirmLabel = 'Hapus', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)

  const run = async () => {
    setBusy(true)
    await onConfirm()
    onClose()
  }

  return (
    <Modal variant="center" title={title} onClose={() => !busy && onClose()}>
      <div className="text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-rose-50 text-rose-700">
          <Icon name="trash" className="size-7" />
        </span>
        <p className="mt-4 text-sm text-muted">{message}</p>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <button type="button" className="btn btn-outline" disabled={busy} onClick={onClose}>Batal</button>
        <button type="button" className="btn bg-rose-700 text-white hover:bg-rose-800" disabled={busy} onClick={run}>
          {busy ? 'Memproses…' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}