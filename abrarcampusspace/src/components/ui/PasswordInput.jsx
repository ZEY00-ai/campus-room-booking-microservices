import { useId, useState } from 'react'

export default function PasswordInput({ label, ...props }) {
  const id = useId()
  const [show, setShow] = useState(false)

  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <div className="relative">
        <input id={id} {...props} type={show ? 'text' : 'password'} className="field pr-28" />
        <button type="button" onClick={() => setShow(!show)} aria-pressed={show}
          className="absolute bottom-0 right-0 min-h-11 px-3 text-xs font-semibold text-muted hover:text-cobalt">
          {show ? 'Sembunyikan' : 'Lihat'}
        </button>
      </div>
    </div>
  )
}