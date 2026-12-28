import { useEffect, useState } from "react";
import Modal from "../../components/ui/Modal";
import { listUsers, resetPassword } from "../../api/users";
import PasswordInput from "../../components/ui/PasswordInput";

export default function AkunMahasiswa({ onClose }) {
  const [result, setResult] = useState(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const [target, setTarget] = useState(null); // mahasiswa yang direset
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    listUsers(page)
      .then(setResult)
      .catch((err) => setNotice(err.message));
  }, [page]);

  // shortcut: pencarian hanya di halaman yang tampil, pindahkan ke server kalau mahasiswa sudah banyak
  const students = (result?.data ?? []).filter(
    (u) =>
      u.role !== "admin" &&
      `${u.name} ${u.email}`.toLowerCase().includes(query.toLowerCase()),
  );

  const open = (user) => {
    setNotice("");
    setTarget(user);
  };

  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (data.password !== data.password_confirmation)
      return setNotice("Ulangi password tidak sama.");
    setSaving(true);
    try {
      await resetPassword(target.id, data);
      setNotice(`Password ${target.name} berhasil diubah.`);
      setTarget(null);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      variant="center"
      title={target ? "Reset Password" : "Akun Mahasiswa"}
      onClose={onClose}
    >
      {notice && (
        <p role="status" className="mb-3 rounded-lg bg-frost p-3 text-sm">
          {notice}
        </p>
      )}

      {target ? (
        <form onSubmit={submit} className="space-y-3">
          <p className="break-words text-sm text-muted">
            {target.name} · {target.email}
          </p>
          <PasswordInput
            label="Password Baru"
            name="password"
            required
            minLength="8"
            autoComplete="new-password"
          />
          <PasswordInput
            label="Ulangi Password Baru"
            name="password_confirmation"
            required
            minLength="8"
            autoComplete="new-password"
          />
          <button className="btn btn-primary w-full" disabled={saving}>
            {saving ? "Menyimpan…" : "Simpan Password"}
          </button>
          <button
            type="button"
            className="btn btn-outline w-full"
            onClick={() => open(null)}
          >
            Kembali
          </button>
        </form>
      ) : (
        <>
          <input
            type="search"
            aria-label="Cari mahasiswa"
            placeholder="Cari nama atau email"
            className="field"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <ul className="mt-3 max-h-72 divide-y divide-line overflow-y-auto">
            {students.map((u) => (
              <li
                key={u.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{u.name}</p>
                  <p className="truncate font-mono text-xs text-muted">
                    {u.email}
                  </p>
                </div>
                <button
                  className="btn btn-outline shrink-0"
                  onClick={() => open(u)}
                >
                  Reset
                </button>
              </li>
            ))}
            {result && students.length === 0 && (
              <li className="py-6 text-center text-sm text-muted">
                Tidak ada akun.
              </li>
            )}
          </ul>
          {result?.last_page > 1 && (
            <div className="mt-3 flex items-center justify-between gap-2 text-sm">
              <button
                className="btn btn-outline"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                ‹
              </button>
              <span className="font-mono">
                {page} / {result.last_page}
              </span>
              <button
                className="btn btn-outline"
                disabled={page === result.last_page}
                onClick={() => setPage(page + 1)}
              >
                ›
              </button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
