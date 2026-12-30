export default function PageHeader({ eyebrow, title, text, compact }) {
  return (
    <header className={`bg-navy pt-14 text-white ${compact ? 'pb-12' : 'pb-24'}`}>
      <div className="container-page">
        <p className="inline-block rounded border border-sky/30 px-3 py-1 font-mono text-xs tracking-widest text-sky">{eyebrow}</p>
        <h1 className="mt-4 text-3xl font-bold md:text-5xl">{title}</h1>
        <p className="mt-3 max-w-xl text-sky">{text}</p>
      </div>
    </header>
  )
}