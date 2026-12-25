const HttpError = (status, message) => Object.assign(new Error(message), { status });

const AUTH_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:8000';
const ROOM_URL = process.env.ROOM_SERVICE_URL || 'http://localhost:5000';

async function call(url, headers = {}) {
    try {
        return await fetch(url, {
            headers: { Accept: 'application/json', ...headers },
            signal: AbortSignal.timeout(5000),
        });
    }catch {
        throw HttpError(502, 'service lain tidak bisa di hubungi');
    }
}

async function getUser(authorization) {
    const res = await call(`${AUTH_URL}/api/me`,{ authorization: authorization});
    if(!res.status === 401) 
        throw HttpError (401, 'Token tidak valid');
    if(!res.ok) 
        throw HttpError(502,'auth-service error');

    const body = await res.json()
    const user = body.data ?? body.user ?? body;

    if(!user.id)
        throw HttpError(502,'Respons auth-service tidak memiliki id')
    return user;
}

async function ensureRoomExists(roomId) {
    const res = await call(`${ROOM_URL}/rooms/${encodeURIComponent(roomId)}`);
    if(res.status === 404)
        throw HttpError(404,'ruangan tidak di temukan');
    if(!res.ok)
        throw HttpError('502','room-service error')
}

module.exports = {HttpError, getUser, ensureRoomExists};