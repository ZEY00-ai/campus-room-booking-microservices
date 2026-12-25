const service = require('../services/booking.service');

exports.create = async (req, res) => {
    const data = await service.create(String(req.user.id), req.body ?? {})
    res.status(201).json({data});
};

exports.list = async (req, res) => {
    res.json({data:await service.listByUser(String(req.user.id))});
};

exports.cancel = async (req, res) => {
    res.json({data: await service.cancel(String(req.user.id),req.params.id)});
};