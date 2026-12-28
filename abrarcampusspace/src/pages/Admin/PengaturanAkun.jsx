import { useState } from 'react'
import Modal from '../../components/ui/Modal'
import { changePassword } from '../../api/users'
import PasswordInput from '../../components/ui/PasswordInput'

const FIELDS = [
  ['current_password', 'Password Lama', 'current-password'],
  ['password', 'Password Baru', 'new-password'],
  ['password_confirmation', 'Ulangi Password Baru', 'new-password'],
]

export default function PengaturanAkun({ user, onClose }) {
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (data.password !== data.password_confirmation) return setNotice('Ulangi password tidak sama.')
    setSaving(true)
    try {
      await changePassword(data)
      form.reset()
      setNotice('Password berhasil diubah.')
    } catch (err) {
      setNotice(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal variant="center" title="Pengaturan Akun" onClose={onClose}>
      <p className="font-display font-semibold">{user.name}</p>
      <p className="font-mono text-sm text-muted">{user.email}</p>
      <form onSubmit={submit} className="mt-4 space-y-3">
        {FIELDS.map(([name, label, autoComplete]) => (
          <PasswordInput key={name} label={label} name={name} required autoComplete={autoComplete}
            minLength={name === 'current_password' ? undefined : 8} />
        ))}
        {notice && <p role="status" className="rounded-lg bg-frost p-3 text-sm">{notice}</p>}
        <button className="btn btn-primary w-full" disabled={saving}>{saving ? 'Menyimpan…' : 'Ubah Password'}</button>
      </form>
    </Modal>
  )
}