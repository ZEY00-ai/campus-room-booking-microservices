const HttpError = (status, message) => Object.assign(new Error(message), { status });
const { requestId, log } = require('../logger');

const AUTH_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:8000';
const ROOM_URL = process.env.ROOM_SERVICE_URL || 'http://localhost:5000';

async function call(url, headers = {}, attempts = 3) {
  for (let i = 1; ; i++){
    let reason;
    try{
      const res = await fetch(url, {
        headers: { Accept: 'application/json', 'X-Request-ID': requestId(), ...headers },
        signal: AbortSignal.timeout(5000),
      });
      if(res.status < 500 || i === attempts) return res;
      reason = `status ${res.status}`;
    }catch (err){
      if(i === attempts) throw HttpError(502, 'Sistem sedang sibuk. Silakan coba lagi beberapa saat.');
      reason = err.message;
    }
    log('warn', { message: `Retry ${i}/${attempts - 1}`, url, reason });
    await new Promise((resolve) => setTimeout(resolve, 500 * i));
  }
}

async function getUser(authorization) {
  const res = await call(`${AUTH_URL}/api/me`, { Authorization: authorization });
  if (res.status === 401) throw HttpError(401, 'Token tidak valid');
  if (!res.ok) throw HttpError(502, 'Akun Anda belum bisa diperiksa. Silakan coba lagi.');

  const body = await res.json();
  const user = body.data ?? body.user ?? body;
  if (!user.id) throw HttpError(502, 'Akun Anda belum bisa diperiksa. Silakan coba lagi.');
  return user;
}

async function ensureRoomExists(roomId) {
  const res = await call(`${ROOM_URL}/rooms/${encodeURIComponent(roomId)}`);
  if (res.status === 404) throw HttpError(404, 'Ruangan tidak ditemukan');
  if (!res.ok) throw HttpError(502, 'Data ruangan belum bisa dimuat. Silakan coba lagi.');

  const body = await res.json();
  return body.data ?? body;
}

module.exports = { HttpError, getUser, ensureRoomExists };