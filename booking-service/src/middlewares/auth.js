const { HttpError, getUser } = require("../services/external.service");

module.exports = async (req, _res, next) => {
    const header = req.headers.authorization;

    if (!header?.startsWith('Bearer '))
        throw HttpError(401, 'Token wajib dikirim');

    req.user = await getUser(header);
    next();
};