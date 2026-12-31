import { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import BookingDrawer from "./components/booking/BookingDrawer";

import Home from "./pages/Home";
import ReservasiSaya from "./pages/ReservasiSaya";
import CaraBooking from "./pages/CaraBooking";
import TataTertib from "./pages/TataTertib";
import Auth from "./pages/Auth/Auth";
import Admin from "./pages/Admin/Admin";

import { iconFor, tomorrow } from "./data/rooms";
import { getUser, logout as endSession } from "./api/auth";
import * as roomsApi from "./api/rooms";
import * as bookingsApi from "./api/bookings";

// urutan menu, untuk menentukan arah geser animasi
const PAGES = ["/", "/reservasi-saya", "/cara-booking", "/tata-tertib"];
const defaultSearch = () => ({
  building: "",
  date: tomorrow(),
  start: "08:00",
  end: "10:30",
  participants: 1,
});

export default function App() {
  const [user, setUser] = useState(getUser);
  const [search, setSearch] = useState(defaultSearch);
  const [resetKey, setResetKey] = useState(0);
  const [category, setCategory] = useState("all");
  const [room, setRoom] = useState(null); // ruangan yang akan dibooking
  const [catalog, setCatalog] = useState({
    rooms: [],
    categories: [],
    buildings: [],
  });
  const [slots, setSlots] = useState([]);
  const [records, setRecords] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [bookingError, setBookingError] = useState("");

  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const isAuth = pathname === "/masuk" || pathname === "/daftar";
  const hideLayout = isAuth || pathname === "/admin";

  const [nav, setNav] = useState({ path: pathname, dir: 1 });
  if (nav.path !== pathname) {
    setNav({
      path: pathname,
      dir: PAGES.indexOf(pathname) > PAGES.indexOf(nav.path) ? 1 : -1,
    });
  }

  useEffect(() => {
    const target = hash && document.querySelector(hash);
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  const loadCatalog = () =>
    roomsApi
      .fetchCatalog()
      .then((data) => {
        setCatalog(data);
        setLoadError("");
      })
      .catch((err) => setLoadError(`Gagal memuat ruangan: ${err.message}`));

  const loadBookings = () =>
    Promise.all([
      bookingsApi.fetchSlots(),
      user ? bookingsApi.fetchBookings() : [],
    ])
      .then(([s, r]) => {
        setSlots(s);
        setRecords(r);
        setBookingError("");
      })
      .catch((err) => setBookingError(`Gagal memuat booking: ${err.message}`));

  useEffect(() => {
    loadCatalog();
  }, []);
  useEffect(() => {
    loadBookings();
  }, [user]);

  // booking-service memakai id angka, UI memakai kode ruangan
  const withCode = (b) => ({
    ...b,
    roomId:
      catalog.rooms.find((r) => String(r.dbId) === b.roomId)?.id ?? b.roomId,
  });
  const busy = slots.map(withCode);
  const bookings = records.map(withCode);

  const categoryOptions = [
    { id: "all", label: "Semua Ruangan", icon: "grid" },
    ...catalog.categories.map((c) => ({
      id: c.code,
      label: c.name,
      icon: iconFor(`${c.code} ${c.name}`),
    })),
  ];

  const rooms = catalog.rooms.filter(
    (r) =>
      r.active &&
      (category === "all" || r.category === category) &&
      (!search.building || r.building === search.building) &&
      r.capacity >= search.participants,
  );

  const close = () => setRoom(null);

  const goAuth = (path) => {
    close();
    navigate(path);
  };

  const book = (selected) => {
    setRoom(selected);
    if (!user) navigate("/masuk");
  };

  const login = (data) => {
    setUser(data);

    if (data.role === "admin") {
      close();
      navigate("/admin");
      return;
    }
    navigate("/#cari");
  };

  const logout = () => {
    endSession();
    setUser(null);
    close();
    navigate("/");
  };

  const confirm = async (data) => {
    await bookingsApi.createBooking(data);
    await loadBookings();
  };

  const cancel = async (id) => {
    try {
      await bookingsApi.cancelBooking(id);
      await loadBookings();
    } catch (err) {
      setBookingError(`Gagal membatalkan: ${err.message}`);
    }
  };

  const saveRoom = async (data) => {
    await roomsApi.saveRoom(data);
    await loadCatalog();
  };

  const deleteRoom = async (dbId) => {
    await roomsApi.deleteRoom(dbId);
    await loadCatalog();
  };

  const saveMaster = async (type, data) => {
    await roomsApi.saveMaster(type, data);
    await loadCatalog();
  };

  const deleteMaster = async (type, id) => {
    await roomsApi.deleteMaster(type, id);
    await loadCatalog();
  };

  const reset = () => {
    setSearch(defaultSearch());
    setCategory("all");
    setResetKey((k) => k + 1);
  };

  useEffect(() => {
    const expire = () => {
      if (!user) return;
      endSession();
      setUser(null);
      close();
      navigate("/masuk");
    };
    window.addEventListener("session-expired", expire);
    return () => window.removeEventListener("session-expired", expire);
  }, [user, navigate]);

  return (
    <>
      {!hideLayout && (
        <Navbar
          user={user}
          onLogin={() => goAuth("/masuk")}
          onRegister={() => goAuth("/daftar")}
          onLogout={logout}
        />
      )}

      <main className="overflow-x-clip">
        {loadError && !isAuth && (
          <p role="alert" className="bg-[#FEF3C7] p-3 text-center text-sm">
            {loadError}
          </p>
        )}
        {bookingError && !isAuth && (
          <p role="alert" className="bg-[#FEF3C7] p-3 text-center text-sm">
            {bookingError}
          </p>
        )}
        <div
          key={isAuth ? "auth" : pathname}
          className={hideLayout ? "" : "page-slide"}
          style={{ "--from": `${nav.dir * 80}px` }}
        >
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  resetKey={resetKey}
                  search={search}
                  onSearch={setSearch}
                  category={category}
                  onCategory={setCategory}
                  categories={categoryOptions}
                  buildings={catalog.buildings}
                  rooms={rooms}
                  bookings={busy}
                  onBook={book}
                  onReset={reset}
                />
              }
            />
            <Route
              path="/reservasi-saya"
              element={
                user && user.role !== "admin" ? (
                  <ReservasiSaya
                    rooms={catalog.rooms}
                    bookings={bookings}
                    onCancel={cancel}
                  />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="/cara-booking" element={<CaraBooking user={user} />} />
            <Route path="/tata-tertib" element={<TataTertib />} />
            <Route
              path="/masuk"
              element={<Auth mode="login" onSubmit={login} onBack={close} />}
            />
            <Route
              path="/daftar"
              element={<Auth mode="register" onSubmit={login} onBack={close} />}
            />
            <Route
              path="/admin"
              element={
                user?.role === "admin" ? (
                  <Admin
                    user={user}
                    rooms={catalog.rooms}
                    categories={catalog.categories}
                    buildings={catalog.buildings}
                    bookings={bookings.filter((b) => b.status === "CONFIRMED")}
                    onCancel={cancel}
                    onSaveRoom={saveRoom}
                    onDeleteRoom={deleteRoom}
                    onSaveMaster={saveMaster}
                    onDeleteMaster={deleteMaster}
                    onLogout={logout}
                  />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      {!hideLayout && <Footer showGuarantees={pathname !== "/tata-tertib"} />}

      {room && user && !isAuth && (
        <BookingDrawer
          room={room}
          search={search}
          bookings={busy}
          onConfirm={confirm}
          onClose={close}
          onViewBookings={() => {
            close();
            navigate("/reservasi-saya");
          }}
        />
      )}
    </>
  );
}
