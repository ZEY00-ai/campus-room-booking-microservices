import { useState } from "react";
import { today } from "../../data/rooms";

export default function Hero({ initial, onSearch, buildings }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (form.end <= form.start)
      return setError("Jam selesai harus setelah jam mulai.");
    if (new Date(`${form.date}T${form.start}`) <= new Date())
      return setError("Waktu yang dipilih sudah lewat.");
    setError("");
    onSearch({ ...form, participants: Number(form.participants) });
  };

  return (
    <>
      <section className="bg-navy px-4 pb-28 pt-12 text-white md:pt-20">
        <div className="mx-auto max-w-7xl">
          <p className="inline-block rounded border border-sky/30 px-3 py-1 font-mono text-xs tracking-widest text-sky">
            PORTAL RESERVASI RUANGAN KAMPUS
          </p>
          <h1 className="mt-5 max-w-3xl text-3xl font-bold leading-tight md:text-5xl">
            Cek Jadwal & Reservasi Ruangan Kampus Tanpa Antre.
          </h1>
          <p className="mt-4 max-w-2xl text-sky">
            Pilih tanggal dan jam kegiatan Anda untuk melihat ketersediaan
            auditorium, ruang seminar, dan laboratorium secara real-time.
          </p>
        </div>
      </section>

      <div id="cari" className="px-4">
        <form
          onSubmit={submit}
          className="mx-auto -mt-20 grid max-w-7xl gap-3 rounded-2xl border border-line bg-white p-4 shadow-xl sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.4fr_0.8fr_auto] lg:items-end"
        >
          <label className="label">
            Gedung
            <select
              className="field"
              value={form.building}
              onChange={set("building")}
            >
              <option value="">Semua Gedung</option>
              {buildings.map((b) => (
                <option key={b.id}>{b.name}</option>
              ))}
            </select>
          </label>
          <label className="label">
            Tanggal
            <input
              type="date"
              required
              min={today()}
              className="field font-mono"
              value={form.date}
              onChange={set("date")}
            />
          </label>
          <fieldset>
            <legend className="label">Jam Mulai – Selesai</legend>
            <div className="flex gap-2">
              <input
                type="time"
                required
                step="1800"
                aria-label="Jam mulai"
                className="field min-w-0 font-mono"
                value={form.start}
                onChange={set("start")}
              />
              <input
                type="time"
                required
                step="1800"
                aria-label="Jam selesai"
                className="field min-w-0 font-mono"
                value={form.end}
                onChange={set("end")}
              />
            </div>
          </fieldset>
          <label className="label">
            Jumlah Peserta
            <input
              type="number"
              required
              min="1"
              className="field font-mono"
              value={form.participants}
              onChange={set("participants")}
            />
          </label>
          <button className="btn btn-primary sm:col-span-2 lg:col-span-1">
            Cek Ketersediaan
          </button>
          {error && (
            <p role="alert" className="text-sm text-red-700 sm:col-span-full">
              {error}
            </p>
          )}
        </form>
      </div>
    </>
  );
}
