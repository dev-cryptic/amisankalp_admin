const svc = require('../services/content.service');
const asyncHandler = require('../utils/asyncHandler');
const clean = body => ({ type: body.type, title: String(body.title || '').trim(), description: String(body.description || '').trim(), body: body.body || '', category: body.category || '', linkUrl: body.linkUrl || '', publishedAt: body.publishedAt || undefined, isPublished: body.isPublished === true || body.isPublished === 'true', sortOrder: Number(body.sortOrder || 0) });
exports.publicList = asyncHandler(async (req, res) => res.json(await svc.list(req.params.type)));
exports.adminList = asyncHandler(async (req, res) => res.json(await svc.list(req.params.type, true)));
exports.create = asyncHandler(async (req, res) => { const data = clean(req.body); if (!data.title || !data.description) return res.status(400).json({ error: 'Title and description are required.' }); res.status(201).json(await svc.create(data, req.file)); });
exports.update = asyncHandler(async (req, res) => { const data = clean(req.body); delete data.type; res.json(await svc.update(req.params.id, data, req.file)); });
exports.remove = asyncHandler(async (req, res) => { await svc.remove(req.params.id); res.json({ ok: true }); });
