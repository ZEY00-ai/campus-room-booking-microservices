import { useEffect, useState } from "react";
import Modal from "../ui/Modal";
import Icon from "../ui/Icon";
import { isBooked } from "../../data/rooms";
import { getUser } from "../../api/auth";
import Calendar from "../ui/Calendar";

const drafts = new Map(); // isian yang belum dikirim, per akun dan ruangan

const minutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

function scheduleError({ date, start, end }) {
  if (!date || !start || !end) return "";
  const duration = minutes(end) - minutes(start);
  if (duration <= 0) return "Jam selesai harus setelah jam mulai.";
  if (duration > 8 * 60) return "Durasi maksimal 8 jam.";
  if (new Date(`${date}T${start}+07:00`) <= new Date())
    return "Waktu yang dipilih sudah lewat.";
  return "";
}

export default function BookingDrawer({
  room,
  search,
  bookings,
  onConfirm,
  onClose,
  onViewBookings,
}) {
  const key = `${getUser()?.email}:${room.id}`;
  const [form, setForm] = useState(
    () =>
      drafts.get(key) ?? {
        date: search.date,
        start: search.start,
        end: search.end,
        participants: search.participants,
        purpose: "",
        phone: "",
      },
  );
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (field) => (e) => {
    setError("");
    setForm({ ...form, [field]: e.target.value });
  };

  const over = Number(form.participants) > room.capacity;
  const invalidTime = !done && !saving ? scheduleError(form) : "";
  const conflict =
    !done && !saving && !invalidTime && isBooked(bookings, room.id, form);

  useEffect(() => {
    if (!done) drafts.set(key, form);
  }, [key, form, done]);

  const submit = async (e) => {
    e.preventDefault();
    if (over || invalidTime || conflict || !form.purpose.trim()) return;
    setSaving(true);
    setError("");
    try {
      await onConfirm({
        ...form,
        roomId: room.dbId,
        participants: Number(form.participants),
        purpose: form.purpose.trim(),
        phone: `+62${form.phone}`,
      });
      drafts.delete(key);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      variant="center"
      title={done ? "Booking Berhasil" : "Ajukan Booking"}
      onClose={onClose}
    >
      <div className="rounded-xl bg-frost p-4">
        <p className="font-display font-semibold">{room.name}</p>
        <p className="mt-1 font-mono text-sm">
          {room.id} · {room.capacity} Kursi
        </p>
        {done && (
          <p className="font-mono text-sm">
            {form.date} · {form.start} - {form.end}
          </p>
        )}
      </div>

      {done ? (
        <div className="mt-6 text-center" role="status">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#ECFDF5] text-[#047857]">
            <Icon name="check" className="size-8" />
          </span>
          <p className="mt-3 font-mono font-medium">CONFIRMED</p>
          <button
            className="btn btn-primary mt-5 w-full"
            onClick={onViewBookings}
          >
            Lihat Reservasi Saya
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div>
            <p className="label">Tanggal</p>
            <Calendar
              value={form.date}
              onChange={(date) => {
                setError("");
                setForm({ ...form, date });
              }}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="label">
              Jam Mulai
              <input
                type="time"
                required
                step="1800"
                className="field font-mono"
                value={form.start}
                onChange={set("start")}
              />
            </label>
            <label className="label">
              Jam Selesai
              <input
                type="time"
                required
                step="1800"
                className="field font-mono"
                value={form.end}
                onChange={set("end")}
              />
            </label>
          </div>
          {invalidTime && (
            <p role="alert" className="text-sm text-red-700">
              {invalidTime}
            </p>
          )}
          {conflict && (
            <p role="alert" className="text-sm text-red-700">
              Jadwal ini sudah dipesan.
            </p>
          )}

          <label className="label">
            Jumlah Peserta
            <input
              type="number"
              required
              min="1"
              max={room.capacity}
              className="field font-mono"
              aria-invalid={over}
              value={form.participants}
              onChange={set("participants")}
            />
          </label>
          {over && (
            <p role="alert" className="text-sm text-red-700">
              Melebihi kapasitas maksimal {room.capacity} kursi.
            </p>
          )}

          <label className="label">
            Tujuan Peminjaman / Nama Kegiatan
            <textarea
              required
              rows="3"
              maxLength="255"
              className="field"
              value={form.purpose}
              onChange={set("purpose")}
            />
          </label>

            <div>
            <label htmlFor="phone" className="label">No. HP Penanggung Jawab</label>
            <div className="flex items-center gap-2">
              <span className="mt-1 flex min-h-11 items-center rounded-lg border border-line bg-frost px-3 font-mono">+62</span>
              <input id="phone" type="tel" inputMode="numeric" required autoComplete="tel-national"
                pattern="8[1-9][0-9]{7,10}" title="masukan nomor yang valid"
                placeholder="81234567890" className="field font-mono" value={form.phone}
                onChange={(e) => {
                  setError('')
                  setForm({ ...form, phone: e.target.value.replace(/\D/g, '').replace(/^(62|0)+/, '').slice(0, 12) })
                }} />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            className="btn btn-primary w-full"
            disabled={over || !!invalidTime || conflict || saving}
          >
            {saving ? "Memproses…" : "Konfirmasi Booking Sekarang →"}
          </button>
        </form>
      )}
    </Modal>
  );
}
