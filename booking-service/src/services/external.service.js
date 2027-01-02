const HttpError = (status, message) => Object.assign(new Error(message), { status });
const { requestId, log } = require('../logger');

const AUTH_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:8000'; //url auth service, defaultnya pakai docker-compose service name "auth-service"
const ROOM_URL = process.env.ROOM_SERVICE_URL || 'http://localhost:5000'; //url room service, defaultnya pakai docker-compose service name "room-service"

// Fungsi untuk melakukan request ke service lain dengan retry  
async function call(url, headers = {}, attempts = 3) {
  for (let i = 1; ; i++){ //loop sebanyak attempts kali, kalau gagal akan retry
    let reason; //penyebab gagal, untuk dicatat di log
    try{
      const res = await fetch(url, {
        headers: { Accept: 'application/json', 'X-Request-ID': requestId(), ...headers }, //supaya service lain bisa mencatat requestId yang sama di lognya
        signal: AbortSignal.timeout(5000), //timeout 5 detik, supaya kalau service lain lambat tidak menunggu terlalu lama
      });
      if(res.status < 500 || i === attempts) return res; //kalau status < 500 berarti errornya dari client, jadi tidak perlu retry. Kalau sudah retry sebanyak attempts kali, return juga walau status >= 500
      reason = `status ${res.status}`;
    }catch (err){
      if(i === attempts) throw HttpError(502, 'Sistem sedang sibuk. Silakan coba lagi beberapa saat.'); //kalau sudah retry sebanyak attempts kali, throw error 502 supaya user tahu kalau sistem sedang sibuk
      reason = err.message;
    }
    log('warn', { message: `Retry ${i}/${attempts - 1}`, url, reason }); //catat di log kalau gagal dan akan retry
    await new Promise((resolve) => setTimeout(resolve, 500 * i)); //tunggu 0.5 detik * i sebelum retry, supaya tidak terlalu cepat
  }
}

// Fungsi untuk mendapatkan data user dari auth service
async function getUser(authorization) {
  const res = await call(`${AUTH_URL}/api/me`, { Authorization: authorization }); //ambil data user dari auth service, pakai token yang dikirim di header Authorization
  if (res.status === 401) throw HttpError(401, 'Token tidak valid'); //kalau status 401 berarti token tidak valid, jadi throw error 401
  if (!res.ok) throw HttpError(502, 'Akun Anda belum bisa diperiksa. Silakan coba lagi.'); //kalau status bukan 200 dan bukan 401, berarti ada masalah di auth service, jadi throw error 502 supaya user tahu kalau sistem sedang sibuk

  const body = await res.json();
  const user = body.data ?? body.user ?? body; //ambil data user dari response, bisa di body.data, body.user, atau langsung di body
  if (!user.id) throw HttpError(502, 'Akun Anda belum bisa diperiksa. Silakan coba lagi.'); //kalau data user tidak ada id, berarti ada masalah di auth service, jadi throw error 502 supaya user tahu kalau sistem sedang sibuk
  return user;
}

// Fungsi untuk memastikan ruangan ada di room service
async function ensureRoomExists(roomId) {
  const res = await call(`${ROOM_URL}/rooms/${encodeURIComponent(roomId)}`); //ambil data ruangan dari room service
  if (res.status === 404) throw HttpError(404, 'Ruangan tidak ditemukan'); 
  if (!res.ok) throw HttpError(502, 'Data ruangan belum bisa dimuat. Silakan coba lagi.'); //kalau status bukan 200 dan bukan 404, berarti ada masalah di room service, jadi throw error 502 supaya user tahu kalau sistem sedang sibuk

  const body = await res.json();
  return body.data ?? body;
}

module.exports = { HttpError, getUser, ensureRoomExists };