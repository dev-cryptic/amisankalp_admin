const svc = require("../services/campaign.service");
const asyncHandler = require("../utils/asyncHandler");

exports.listPublic = asyncHandler(async (req, res) => res.json(await svc.listPublic(req.query.category)));
exports.listAll = asyncHandler(async (req, res) => res.json(await svc.listAll()));
exports.getOne = asyncHandler(async (req, res) => res.json(await svc.getPublic(req.params.id)));
exports.create = asyncHandler(async (req, res) => res.status(201).json(await svc.create(req.data, req.file)));
exports.update = asyncHandler(async (req, res) => res.json(await svc.update(req.params.id, req.data, req.file)));
exports.addOfflineDonation = asyncHandler(async (req, res) => res.json(await svc.addOfflineDonation(req.params.id, req.data)));
exports.remove = asyncHandler(async (req, res) => { await svc.remove(req.params.id); res.json({ ok: true }); });
