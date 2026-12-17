const mongoose = require('mongoose');

const tenantRequestSchema = new mongoose.Schema({
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  requestType: { type: String, enum: ['Enquiry', 'Visit', 'Booking'], required: true },
  message: { type: String, trim: true, maxlength: 2000, default: '' },
  preferredMoveInDate: { type: Date, default: null },
  preferredVisitDate: { type: Date, default: null },
  status: { type: String, enum: ['Pending', 'Accepted', 'Rejected', 'Cancelled', 'Completed'], default: 'Pending' },
  responseNote: { type: String, trim: true, maxlength: 1000, default: '' }
}, { timestamps: true });

tenantRequestSchema.index({ tenant: 1, createdAt: -1 });
tenantRequestSchema.index({ owner: 1, status: 1 });
module.exports = mongoose.model('TenantRequest', tenantRequestSchema);
