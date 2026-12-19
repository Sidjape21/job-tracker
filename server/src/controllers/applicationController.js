const mongoose = require('mongoose');
const Application = require('../models/Application');
const ApiError = require('../utils/ApiError');
const { computeStats } = require('../utils/stats');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Always scope by owner so one user can never read or change another user's data.
async function findOwned(id, userId) {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid id');
  const doc = await Application.findOne({ _id: id, user: userId });
  if (!doc) throw new ApiError(404, 'Application not found');
  return doc;
}

exports.list = async (req, res) => {
  const { q, status, sort, page, limit } = req.validatedQuery;
  const filter = { user: req.userId };
  if (status) filter.status = status;
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ company: rx }, { role: rx }, { location: rx }];
  }

  const [data, total] = await Promise.all([
    Application.find(filter)
      .sort(sort.startsWith('-') ? { [sort.slice(1)]: -1 } : { [sort]: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({ data, page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) });
};

exports.create = async (req, res) => {
  const doc = await Application.create({ ...req.body, user: req.userId });
  res.status(201).json(doc);
};

exports.getOne = async (req, res) => {
  res.json(await findOwned(req.params.id, req.userId));
};

exports.update = async (req, res) => {
  const doc = await findOwned(req.params.id, req.userId);
  doc.set(req.body);
  await doc.save(); // save() runs schema validators on the changed fields
  res.json(doc);
};

exports.remove = async (req, res) => {
  const doc = await findOwned(req.params.id, req.userId);
  await doc.deleteOne();
  res.status(204).end();
};

// Aggregation: count applications per status, then derive dashboard numbers.
exports.stats = async (req, res) => {
  const rows = await Application.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(req.userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const counts = Object.fromEntries(rows.map((r) => [r._id, r.count]));
  res.json(computeStats(counts));
};

// Applications that still need attention and have a follow-up date today or earlier.
exports.followUps = async (req, res) => {
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);
  const data = await Application.find({
    user: req.userId,
    status: { $in: ['applied', 'assessment', 'interview'] },
    followUpDate: { $ne: null, $lte: endOfToday },
  }).sort({ followUpDate: 1 });
  res.json({ data });
};
