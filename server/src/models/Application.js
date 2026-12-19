const mongoose = require('mongoose');
const { STATUSES } = require('../utils/stats');

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    jobUrl: { type: String, trim: true, maxlength: 500, default: '' },
    status: { type: String, enum: STATUSES, default: 'applied' },
    appliedDate: { type: Date, default: Date.now },
    followUpDate: { type: Date, default: null },
    notes: { type: String, trim: true, maxlength: 2000, default: '' },
  },
  { timestamps: true }
);

// Most queries are "this user's applications, filtered by status"
applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ user: 1, followUpDate: 1 });

module.exports = mongoose.model('Application', applicationSchema);
