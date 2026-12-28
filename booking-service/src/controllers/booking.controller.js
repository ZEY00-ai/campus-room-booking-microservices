const service = require('../services/booking.service');

exports.create = async (req, res) => {
  const data = await service.create(req.user, req.body ?? {});
  res.status(201).json({ data });
};

exports.list = async (req, res) => {
  res.json({ data: await service.list(req.user) });
};

exports.cancel = async (req, res) => {
  res.json({ data: await service.cancel(req.user, req.params.id) });
};

exports.availability = async (req, res) => {
  res.json({ data: await service.availability(req.query.roomId) });
};