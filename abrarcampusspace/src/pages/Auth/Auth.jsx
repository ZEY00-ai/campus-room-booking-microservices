import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/ui/Icon";
import * as authApi from "../../api/auth";

const FEATURES = [
  "Konfirmasi Otomatis (Auto-Confirmed) tanpa antre admin",
  "Validasi Kapasitas & Anti-Bentrok Jadwal Real-Time",
  "Otomatis diarahkan ke Beranda (User) atau Admin Console (Admin)",
];

const tabClass = (active) =>
  `border-b-2 pb-3 text-center text-sm font-semibold transition-colors ${
    active
      ? "border-cobalt text-ink"
      : "border-transparent text-muted hover:text-ink"
  }`;

export default function Auth({ mode, onSubmit, onBack }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [show, setShow] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [wait, setWait] = useState(0); // detik sampai boleh mencoba lagi
  const locked = !isRegister && wait > 0;
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const clearNotice = () => setNotice("");

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const submit = async (e) => {
    e.preventDefault();
    setNotice("");
    setLoading(true);
    try {
      const user = isRegister
        ? await authApi.register(form.name.trim(), form.email, form.password)
        : await authApi.login(form.email, form.password);
      onSubmit(user);
    } catch (err) {
      if (err.status === 429) setWait(err.retryAfter || 60);
      // TypeError = fetch gagal (server mati atau diblokir CORS)
      else
        setNotice(
          err instanceof TypeError
            ? "Tidak bisa terhubung ke server."
            : err.message,
        );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel kiri: diam saat pindah tab */}
      <aside className="auth-grid flex flex-col justify-between gap-10 bg-navy p-6 text-white sm:p-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/" onClick={onBack} className="flex items-center gap-3">
            <span className="grid size-9 place-items-center rounded bg-cobalt">
              <Icon name="stage" />
            </span>
            <span className="font-display font-semibold">AbrarCampusSpace</span>
          </Link>
          <Link
            to="/"
            onClick={onBack}
            className="py-2 text-xs text-sky hover:text-white"
          >
            ← Kembali ke Beranda
          </Link>
        </div>

        <div className="rise max-w-lg">
          <p className="inline-block rounded-full border border-[#1E3A8A] bg-[#0A1942] px-4 py-1.5 font-mono text-xs tracking-wider text-sky">
            AKSES PORTAL RESERVASI KAMPUS
          </p>
          <h1 className="mt-5 text-3xl font-bold leading-tight lg:text-[44px]">
            Satu Akun untuk Reservasi{" "}
            <span className="text-[#60A5FA]">Ruangan & Jadwal Kampus.</span>
          </h1>
          <p className="mt-4 text-[#CBD5E1]">
            Masuk atau daftarkan akun mahasiswa, dosen, maupun pengelola gedung
            untuk mengunci reservasi ruangan secara real-time.
          </p>
        </div>

        <ul className="space-y-3 rounded-xl border border-[#1E3A8A] bg-[#0A1942] p-5 text-sm">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-start gap-3">
              <span className="grid size-5 shrink-0 place-items-center rounded-full bg-cobalt">
                <Icon name="check" className="size-3" />
              </span>
              {f}
            </li>
          ))}
        </ul>
      </aside>

      {/* Panel kanan */}
      <div className="flex items-center justify-center overflow-x-clip p-6 sm:p-12">
        <div className="w-full max-w-md space-y-6">
          <nav className="grid grid-cols-2 border-b border-line">
            <Link
              to="/masuk"
              replace
              onClick={clearNotice}
              className={tabClass(!isRegister)}
            >
              Masuk (Sign In)
            </Link>
            <Link
              to="/daftar"
              replace
              onClick={clearNotice}
              className={tabClass(isRegister)}
            >
              Daftar Akun (Register)
            </Link>
          </nav>

          <div
            key={mode}
            className="form-slide space-y-6"
            style={{ "--from": isRegister ? "80px" : "-80px" }}
          >
            <div>
              <h2 className="text-2xl font-bold">
                {isRegister
                  ? "Daftar Akun Kampus"
                  : "Masuk ke AbrarCampusSpace"}
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                {isRegister
                  ? "Daftarkan email institusi untuk mengajukan peminjaman ruangan otomatis."
                  : "Gunakan email institusi atau akun terdaftar Anda untuk melanjutkan reservasi."}
              </p>
            </div>

            <form onSubmit={submit} className="space-y-4">
              {isRegister && (
                <label className="label">
                  Nama Lengkap
                  <input
                    required
                    pattern=".*\S.*"
                    maxLength="255"
                    autoComplete="name"
                    placeholder="Abrar Fauzan"
                    className="field"
                    value={form.name}
                    onChange={set("name")}
                  />
                </label>
              )}

              <label className="label">
                Email Institusi / Kampus
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="nama@kampus.ac.id"
                  className="field"
                  value={form.email}
                  onChange={set("email")}
                />
              </label>

              <div>
                <label htmlFor="password" className="label">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={show ? "text" : "password"}
                    required
                    minLength={isRegister ? 8 : undefined}
                    autoComplete={
                      isRegister ? "new-password" : "current-password"
                    }
                    placeholder={
                      isRegister ? "Minimal 8 karakter" : "Masukkan kata sandi"
                    }
                    className="field pr-28"
                    value={form.password}
                    onChange={set("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShow(!show)}
                    className="absolute bottom-0 right-0 min-h-11 px-3 text-xs font-semibold text-muted hover:text-cobalt"
                  >
                    {show ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
              </div>

              {!isRegister && (
                <p className="text-right text-xs text-muted">
                  Lupa password? Silakan hubungi admin kampus.
                </p>
              )}
              <button
                className="btn btn-primary w-full rounded-full"
                disabled={loading || locked}
              >
                {loading
                  ? "Memproses…"
                  : isRegister
                    ? "Buat Akun Kampus →"
                    : "Masuk Sekarang →"}
              </button>

              {locked && (
                <p role="alert" className="rounded-xl bg-[#FEF3C7] p-3 text-sm">
                  Terlalu banyak percobaan. Coba lagi dalam{" "}
                  <span className="font-mono">
                    {Math.floor(wait / 60)}:{String(wait % 60).padStart(2, "0")}
                  </span>{" "}
                  menit.
                </p>
              )}
            </form>

            {notice && !locked && (
              <p
                role="alert"
                className="rounded-xl bg-frost p-3 text-sm text-ink"
              >
                {notice}
              </p>
            )}

            <p className="text-center text-sm text-muted">
              {isRegister
                ? "Sudah punya akun kampus?"
                : "Belum punya akun kampus?"}{" "}
              <Link
                to={isRegister ? "/masuk" : "/daftar"}
                replace
                onClick={clearNotice}
                className="font-semibold text-cobalt"
              >
                {isRegister ? "Masuk di sini" : "Daftar di sini"}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
