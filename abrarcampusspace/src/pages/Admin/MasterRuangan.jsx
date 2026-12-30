import { useRef, useState } from "react";
import ConfirmDialog from "../../components/ui/ConfirmDialog";

const EMPTY = {
  id: "",
  name: "",
  categoryId: "",
  buildingId: "",
  floor: 1,
  capacity: 40,
  facilities: "",
  active: true,
};

export default function MasterRuangan({
  rooms,
  categories,
  buildings,
  bookings,
  onSaveRoom,
  onDeleteRoom,
}) {
  const [query, setQuery] = useState("");
  const [building, setBuilding] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null); // ruangan yang sedang diubah
  const [pending, setPending] = useState(null); // ruangan yang menunggu konfirmasi hapus
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const list = rooms.filter(
    (r) =>
      (!building || r.building === building) &&
      `${r.id} ${r.name} ${r.building}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );

  const stats = [
    ["Total Ruangan Terdaftar", rooms.length],
    ["Ruangan Aktif Siap Pakai", rooms.filter((r) => r.active).length],
    [
      "Total Kapasitas Kursi Kampus",
      `${rooms.reduce((sum, r) => sum + r.capacity, 0)} Kursi`,
    ],
  ];

  //auto buat code ruanagn
  const nextCode = () => {
    const building = buildings.find((b) => b.id === Number(form.buildingId));
    if (!building || !form.floor) return "";
    const prefix = `GD-${building.code}${Number(form.floor)}`;
    const used = rooms
      .filter(
        (r) => r.buildingId === building.id && r.floor === Number(form.floor),
      )
      .map((r) => Number(r.id.slice(prefix.length)) || 0);
    let n = Math.max(0, ...used) + 1;
    while (rooms.some((r) => r.id === `${prefix}${n}`)) n++;
    return `${prefix}${n}`;
  };
  const code = editing ? editing.id : nextCode();

  const toForm = (room) =>
    room ? { ...room, facilities: room.facilities.join(", ") } : EMPTY;

  const startForm = (room) => {
    setEditing(room);
    setForm(toForm(room));
    formRef.current.elements.namedItem("roomName").focus();
  };

  const submit = async (e) => {
    e.preventDefault();
    const id = code;
    setSaving(true);
    try {
      await onSaveRoom({
        ...form,
        id,
        name: form.name.trim(),
        categoryId: Number(form.categoryId),
        buildingId: Number(form.buildingId),
        floor: Number(form.floor),
        capacity: Number(form.capacity),
        facilities: form.facilities
          .split(",")
          .map((f) => f.trim())
          .filter(Boolean),
      });
      setNotice(`Data ${id} berhasil disimpan.`);
      setEditing(null);
      setForm(EMPTY);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setSaving(false);
    }
  };

  const askRemove = (room) => {
    if (bookings.some((b) => b.roomId === room.id))
      return setNotice(`${room.name} masih punya reservasi. Nonaktifkan saja.`);
    setPending(room);
  };

  const remove = async (room) => {
    try {
      await onDeleteRoom(room.dbId);
      if (editing?.id === room.id) {
        setEditing(null);
        setForm(EMPTY);
      }
      setNotice(`${room.name} dihapus.`);
    } catch (err) {
      setNotice(err.message);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">Manajemen Master Data Ruangan</h1>
          <p className="mt-1 text-sm text-muted">
            Kelola inventaris ruangan, kapasitas kursi, dan status operasional
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => startForm(null)}>
          + Tambah Ruangan Baru
        </button>
      </div>

      <dl className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-line bg-white p-5"
          >
            <dt className="text-xs font-medium text-muted">{label}</dt>
            <dd className="mt-1 font-mono text-3xl">{value}</dd>
          </div>
        ))}
      </dl>

      {notice && (
        <p
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl bg-frost px-4 py-2 text-sm"
        >
          {notice}
          <button
            className="min-h-11 px-2"
            onClick={() => setNotice("")}
            aria-label="Tutup notifikasi"
          >
            ✕
          </button>
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <section className="min-w-0 overflow-hidden rounded-xl border border-line bg-white lg:col-span-8">
          <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row">
            <input
              type="search"
              aria-label="Cari ruangan"
              placeholder="Cari nama ruangan atau gedung..."
              className="field"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              aria-label="Filter gedung"
              className="field sm:w-52"
              value={building}
              onChange={(e) => setBuilding(e.target.value)}
            >
              <option value="">Semua Gedung</option>
              {buildings.map((b) => (
                <option key={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-frost font-mono text-xs uppercase">
                <tr>
                  {[
                    "Kode",
                    "Nama Ruangan & Lokasi",
                    "Kapasitas",
                    "Status",
                    "Aksi",
                  ].map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((r) => (
                  <tr key={r.id} className="hover:bg-frost">
                    <td className="whitespace-nowrap px-4 py-4 font-mono">
                      {r.id}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-display font-semibold">{r.name}</p>
                      <p className="text-xs text-muted">
                        {r.building} Lt. {r.floor}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-mono">
                      {r.capacity} Kursi
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${r.active ? "bg-[#ECFDF5] text-[#047857]" : "bg-[#F1F5F9] text-muted"}`}
                      >
                        {r.active ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <button
                        className="min-h-11 px-2 font-semibold text-cobalt"
                        onClick={() => startForm(r)}
                      >
                        Edit
                      </button>
                      <button
                        className="min-h-11 px-2 font-semibold text-rose-700"
                        onClick={() => askRemove(r)}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {list.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-4 py-8 text-center text-muted"
                    >
                      Tidak ada ruangan.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="border-t border-line px-4 py-3 text-xs text-muted">
            Menampilkan {list.length} dari {rooms.length} ruangan
          </p>
        </section>

        <aside className="rounded-xl border border-cobalt bg-white p-5 lg:col-span-4">
          <span className="rounded bg-sky px-2 py-1 font-mono text-xs">
            CRUD MASTER RUANGAN
          </span>
          <h2 className="mt-3 text-xl font-bold">
            {editing ? `Ubah: ${editing.id}` : "Tambah Ruangan"}
          </h2>

          <form ref={formRef} onSubmit={submit} className="mt-4 space-y-3">
            <label className="label">
              Kode Ruangan (otomatis)
              <input
                readOnly
                className="field bg-frost font-mono"
                value={code}
                placeholder="Pilih gedung dan lantai"
              />
            </label>
            <label className="label">
              Nama Ruangan
              <input
                name="roomName"
                required
                maxLength="100"
                pattern=".*\S.*"
                className="field"
                value={form.name}
                onChange={set("name")}
              />
            </label>
            <label className="label">
              Kategori
              <select
                required
                className="field"
                value={form.categoryId}
                onChange={set("categoryId")}
              >
                <option value="">Pilih kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid grid-cols-[1fr_5rem] gap-3">
              <label className="label">
                Gedung
                <select
                  required
                  className="field"
                  value={form.buildingId}
                  onChange={set("buildingId")}
                >
                  <option value="">Pilih gedung</option>
                  {buildings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="label">
                Lantai
                <input
                  type="number"
                  required
                  min="1"
                  max="100"
                  className="field font-mono"
                  value={form.floor}
                  onChange={set("floor")}
                />
              </label>
            </div>
            <label className="label">
              Kapasitas Maksimal (Kursi)
              <input
                type="number"
                required
                min="1"
                max="10000"
                className="field font-mono"
                value={form.capacity}
                onChange={set("capacity")}
              />
            </label>
            <label className="label">
              Fasilitas Utama
              <input
                placeholder="Proyektor, AC"
                className="field"
                value={form.facilities}
                onChange={set("facilities")}
              />
            </label>
            <label className="flex min-h-11 items-center justify-between rounded-lg bg-frost px-3 text-sm">
              {form.active
                ? "Aktif — dapat dipesan"
                : "Nonaktif — tidak tersedia"}
              <input
                type="checkbox"
                className="size-5 accent-cobalt"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
              />
            </label>
            <button className="btn btn-primary w-full" disabled={saving}>
              {saving ? "Menyimpan…" : "Simpan Data Ruangan"}
            </button>
            <button
              type="button"
              className="btn btn-outline w-full"
              onClick={() => setForm(toForm(editing))}
            >
              Reset Form
            </button>
          </form>
        </aside>
      </div>

      {pending && (
        <ConfirmDialog
          title="Hapus Ruangan"
          message={`${pending.name} akan dihapus permanen.`}
          onConfirm={() => remove(pending)}
          onClose={() => setPending(null)}
        />
      )}
    </>
  );
}
