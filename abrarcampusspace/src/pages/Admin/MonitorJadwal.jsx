import { useState } from "react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

export default function MonitorJadwal({ rooms, bookings, onCancel }) {
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [pending, setPending] = useState(null); // reservasi yang menunggu konfirmasi

  const roomName = (id) => rooms.find((r) => r.id === id)?.name ?? id;

  const list = bookings
    .filter((b) => !date || b.date === date)
    .filter((b) =>
      `${b.roomId} ${roomName(b.roomId)} ${b.owner ?? ""} ${b.purpose ?? ""}`
        .toLowerCase()
        .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      `${a.date} ${a.start}`.localeCompare(`${b.date} ${b.start}`),
    );

  return (
    <>
      <div>
        <h1 className="text-3xl font-bold">Monitor Jadwal Kampus</h1>
        <p className="mt-1 text-sm text-muted">
          Pantau dan batalkan reservasi ruangan
        </p>
      </div>

      <section className="rounded-xl border border-line bg-white p-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="search"
            aria-label="Cari reservasi"
            placeholder="Cari ruangan, email, atau kegiatan"
            className="field"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <input
            type="date"
            aria-label="Filter tanggal"
            className="field font-mono sm:w-52"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-frost font-mono text-xs uppercase">
              <tr>
                {["Ruangan", "Jadwal", "Pemesan", "Kegiatan", "Aksi"].map(
                  (h) => (
                    <th key={h} className="px-3 py-3">
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((b) => (
                <tr key={b.id} className="hover:bg-frost">
                  <td className="px-3 py-3">
                    <p className="font-display font-semibold">
                      {roomName(b.roomId)}
                    </p>
                    <p className="font-mono text-xs text-muted">{b.roomId}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 font-mono">
                    {b.date}
                    <span className="block text-muted">
                      {b.start} - {b.end}
                    </span>
                  </td>
                  <td className="px-3 py-3">{b.owner ?? "—"}</td>
                  <td className="px-3 py-3">{b.purpose ?? "—"}</td>
                  <td className="px-3 py-3">
                    <button
                      className="min-h-11 px-2 font-semibold text-rose-700"
                      onClick={() => setPending(b)}
                    >
                      Batalkan
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {list.length === 0 && (
            <p className="py-8 text-center text-muted">Tidak ada reservasi.</p>
          )}
        </div>

        <p className="border-t border-line pt-3 text-xs text-muted">
          Menampilkan {list.length} dari {bookings.length} reservasi
        </p>
      </section>

      {pending && (
        <ConfirmDialog
          title="Batalkan Reservasi"
          confirmLabel="Ya, Batalkan"
          message={`Reservasi ${roomName(pending.roomId)} pada ${pending.date}, ${pending.start} - ${pending.end} akan dibatalkan.`}
          onConfirm={() => onCancel(pending.id)}
          onClose={() => setPending(null)}
        />
      )}
    </>
  );
}
