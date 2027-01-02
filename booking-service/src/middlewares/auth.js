const { HttpError, getUser } = require("../services/external.service");

// Middleware untuk memvalidasi token JWT dan mendapatkan data user dari auth service
module.exports = async (req, _res, next) => {
    const header = req.headers.authorization;

    // Kalau header Authorization tidak ada atau tidak diawali dengan "Bearer ", throw error 401    
    if (!header?.startsWith('Bearer '))
        throw HttpError(401, 'Token wajib dikirim');

    req.user = await getUser(header); //ambil data user dari auth service, pakai token yang dikirim di header Authorization
    next();
};