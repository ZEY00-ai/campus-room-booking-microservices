import { CATEGORIES } from '../../data/rooms'
import Icon from '../ui/Icon'

export default function CategoryStrip({ active, onChange }) {
  return (
    <div className="mx-auto mt-10 flex max-w-7xl gap-2 overflow-x-auto px-4 pb-2">
      {CATEGORIES.map((c) => (
        <button key={c.id} onClick={() => onChange(c.id)} aria-pressed={active === c.id}
          className={`btn shrink-0 border ${active === c.id
            ? 'border-cobalt bg-cobalt text-white'
            : 'border-line bg-white text-muted hover:border-cobalt hover:text-cobalt'}`}>
          <Icon name={c.icon} />
          {c.label}
        </button>
      ))}
    </div>
  )
}