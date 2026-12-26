import { useState } from 'react'
import Modal from '../ui/Modal'

// Simulasi saja. Autentikasi asli harus lewat backend.
export default function LoginModal({ mode, onClose, onSubmit }) {
  const [form, setForm] = useState({ name: '', email: '' })
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  return (
    <Modal variant="center" title={mode === 'register' ? 'Daftar Akun' : 'Masuk untuk Booking'} onClose={onClose}>
      <form className="space-y-3" onSubmit={(e) => {
        e.preventDefault()
        onSubmit({ name: form.name.trim(), email: form.email.toLowerCase() })
      }}>
        <label className="label">Nama
          <input required pattern=".*\S.*" autoComplete="name" className="field" value={form.name} onChange={set('name')} />
        </label>
        <label className="label">Email Kampus
          <input type="email" required autoComplete="email" className="field" value={form.email} onChange={set('email')} />
        </label>
        <button className="btn btn-primary w-full">{mode === 'register' ? 'Daftar' : 'Masuk'}</button>
      </form>
    </Modal>
  )
}