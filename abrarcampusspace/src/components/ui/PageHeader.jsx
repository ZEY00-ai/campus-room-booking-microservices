export default function PageHeader({ eyebrow, title, text }) {
  return (
    <header className="bg-navy px-4 pb-24 pt-14 text-white">
      <div className="mx-auto max-w-5xl">
        <p className="inline-block rounded border border-sky/30 px-3 py-1 font-mono text-xs tracking-widest text-sky">{eyebrow}</p>
        <h1 className="mt-4 text-3xl font-bold md:text-5xl">{title}</h1>
        <p className="mt-3 max-w-xl text-sky">{text}</p>
      </div>
    </header>
  )
}