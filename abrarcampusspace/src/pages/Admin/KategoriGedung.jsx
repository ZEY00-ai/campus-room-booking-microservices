import { useState } from 'react'
import ConfirmDialog from '../../components/ui/ConfirmDialog'

const PANELS = [
  {
    type: 'categories',
    title: 'Kategori',
    fields: [
      { label: 'Kode (otomatis)', name: 'code' },
      { label: 'Nama', name: 'name', maxLength: 100, placeholder: 'Aula' },
    ],
  },
  {
    type: 'buildings',
    title: 'Gedung',
    fields: [
      { label: 'Kode (otomatis)', name: 'code' },
      { label: 'Nama', name: 'name', maxLength: 100, placeholder: 'Gedung D' },
      { label: 'Jumlah Lantai', name: 'total_floors', type: 'number', min: 1, max: 100 },
    ],
  },
]

// kategori: k001, gedung: GD-001
const nextCode = (type, items) => {
  const prefix = type === 'categories' ? 'k' : 'GD-'
  const numbers = items.map((i) => (i.code.startsWith(prefix) ? Number(i.code.slice(prefix.length)) || 0 : 0))
  return `${prefix}${String(Math.max(items.length, ...numbers) + 1).padStart(3, '0')}`
}

function Panel({ type, title, fields, items, onSave, onDelete }) {
  const [editing, setEditing] = useState(null)
  const [pending, setPending] = useState(null) // data yang menunggu konfirmasi hapus
  const [notice, setNotice] = useState('')
  const [saving, setSaving] = useState(false)

  const startEdit = (item) => {
    setNotice('')
    setEditing(item)
  }

  const submit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = Object.fromEntries(new FormData(form))
    setSaving(true)
    try {
      await onSave(type, {
        ...editing, // mempertahankan id dan field yang tidak ada di form
        ...data,
        name: data.name.trim(),
        ...(data.total_floors && { total_floors: Number(data.total_floors) }),
      })
      form.reset()
      setEditing(null)
      setNotice(`${title} berhasil disimpan.`)
    } catch (err) {
      setNotice(err.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (item) => {
    try {
      await onDelete(type, item.id)
      if (editing?.id === item.id) setEditing(null)
      setNotice(`${item.name} dihapus.`)
    } catch (err) {
      setNotice(err.message)
    }
  }

  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <h2 className="text-xl font-bold">{editing ? `Ubah ${title}` : title}</h2>

      <form key={editing?.id ?? 'new'} onSubmit={submit} className="mt-4 space-y-3">
        {fields.map(({ label, ...input }) => (
          <label key={input.name} className="label">{label}
            {input.name === 'code' ? (
              <input name="code" readOnly className="field bg-frost font-mono"
                value={editing?.code ?? nextCode(type, items)} />
            ) : (
              <input required className="field" defaultValue={editing?.[input.name] ?? ''} {...input} />
            )}
          </label>
        ))}
        <button className="btn btn-primary w-full" disabled={saving}>
          {saving ? 'Menyimpan…' : editing ? 'Simpan Perubahan' : `Tambah ${title}`}
        </button>
        {editing && (
          <button type="button" className="btn btn-outline w-full" onClick={() => setEditing(null)}>Batal</button>
        )}
      </form>

      {notice && <p role="status" className="mt-3 rounded-lg bg-frost p-3 text-sm">{notice}</p>}

      <ul className="mt-4 divide-y divide-line text-sm">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 py-2">
            <div className="min-w-0">
              <p className="truncate font-semibold">{item.name}</p>
              <p className="font-mono text-xs text-muted">
                {item.code}{item.total_floors && ` · ${item.total_floors} lantai`}
              </p>
            </div>
            <div className="shrink-0">
              <button className="min-h-11 px-2 font-semibold text-cobalt" onClick={() => startEdit(item)}>Edit</button>
              <button className="min-h-11 px-2 font-semibold text-rose-700" onClick={() => setPending(item)}>Hapus</button>
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="py-3 text-muted">Belum ada data.</li>}
      </ul>

      {pending && (
        <ConfirmDialog title={`Hapus ${title}`} message={`${pending.name} akan dihapus permanen.`}
          onConfirm={() => remove(pending)} onClose={() => setPending(null)} />
      )}
    </section>
  )
}

export default function KategoriGedung({ categories, buildings, onSave, onDelete }) {
  const items = { categories, buildings }

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold">Kategori & Gedung</h1>
        <p className="mt-1 text-sm text-muted">Kelola data yang dipakai oleh ruangan</p>
      </div>
      <div className="grid items-start gap-6 md:grid-cols-2">
        {PANELS.map((panel) => (
          <Panel key={panel.type} {...panel} items={items[panel.type]} onSave={onSave} onDelete={onDelete} />
        ))}
      </div>
    </>
  )
}