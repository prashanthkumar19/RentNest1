const express = require('express');
const mongoose = require('mongoose');
const auth = require('../middleware/authMiddleware');
const Property = require('../models/Property');
const TenantRequest = require('../models/TenantRequest');
const Wishlist = require('../models/Wishlist');
const router = express.Router();

const tenantOnly = (req, res, next) => req.user.role === 'tenant' ? next() : res.status(403).json({ message: 'Tenant access only' });
const ownerOnly = (req, res, next) => req.user.role === 'owner' ? next() : res.status(403).json({ message: 'Owner access only' });

// Tenant wishlist
router.get('/wishlist', auth, tenantOnly, async (req, res) => {
  try {
    const list = await Wishlist.findOne({ tenant: req.user._id }).populate({ path: 'properties', match: { approvalStatus: 'Approved' } });
    res.json(list?.properties || []);
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.post('/wishlist/:propertyId', auth, tenantOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.propertyId)) return res.status(400).json({ message: 'Invalid property' });
    const property = await Property.findOne({ _id: req.params.propertyId, approvalStatus: 'Approved' });
    if (!property) return res.status(404).json({ message: 'Property not found' });
    const list = await Wishlist.findOneAndUpdate({ tenant: req.user._id }, { $addToSet: { properties: property._id } }, { upsert: true, new: true });
    res.json({ message: 'Added to wishlist', wishlist: list });
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.delete('/wishlist/:propertyId', auth, tenantOnly, async (req, res) => {
  try {
    await Wishlist.findOneAndUpdate({ tenant: req.user._id }, { $pull: { properties: req.params.propertyId } });
    res.json({ message: 'Removed from wishlist' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Tenant creates enquiry, visit or booking request
router.post('/requests', auth, tenantOnly, async (req, res) => {
  try {
    const { propertyId, requestType, message = '', preferredMoveInDate, preferredVisitDate } = req.body;
    if (!mongoose.isValidObjectId(propertyId) || !['Enquiry', 'Visit', 'Booking'].includes(requestType) || String(message).trim().length > 2000) return res.status(400).json({ message: 'Valid property and request type are required' });
    const requestedDate = requestType === 'Visit' ? preferredVisitDate : requestType === 'Booking' ? preferredMoveInDate : null;
    if (requestType !== 'Enquiry' && (!requestedDate || Number.isNaN(new Date(requestedDate).getTime()) || new Date(requestedDate) < new Date(new Date().toDateString()))) {
      return res.status(400).json({ message: `A valid future ${requestType === 'Visit' ? 'visit' : 'move-in'} date is required` });
    }
    const property = await Property.findOne({ _id: propertyId, approvalStatus: 'Approved', availabilityStatus: 'Available' });
    if (!property) return res.status(404).json({ message: 'Available approved property not found' });
    const request = await TenantRequest.create({ tenant: req.user._id, owner: property.owner, property: property._id, requestType, message, preferredMoveInDate: preferredMoveInDate || null, preferredVisitDate: preferredVisitDate || null });
    res.status(201).json({ message: `${requestType} request submitted`, request });
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.get('/requests/mine', auth, tenantOnly, async (req, res) => {
  try {
    const requests = await TenantRequest.find({ tenant: req.user._id }).populate('property', 'title location rent price image').populate('owner', 'name email phone').sort({ createdAt: -1 });
    res.json(requests);
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.patch('/requests/:id/cancel', auth, tenantOnly, async (req, res) => {
  try {
    const request = await TenantRequest.findOne({ _id: req.params.id, tenant: req.user._id, status: 'Pending' });
    if (!request) return res.status(404).json({ message: 'Pending request not found' });
    request.status = 'Cancelled'; await request.save(); res.json({ message: 'Request cancelled', request });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Owner views and responds to tenant requests
router.get('/owner/requests', auth, ownerOnly, async (req, res) => {
  try {
    const requests = await TenantRequest.find({ owner: req.user._id }).populate('property', 'title location address locality city state rent price image').populate('tenant', 'name email phone').sort({ createdAt: -1 });
    res.json(requests);
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.patch('/owner/requests/:id/respond', auth, ownerOnly, async (req, res) => {
  try {
    const { status, responseNote = '' } = req.body;
    if (!['Accepted', 'Rejected', 'Completed'].includes(status)) return res.status(400).json({ message: 'Invalid response status' });
    const request = await TenantRequest.findOne({ _id: req.params.id, owner: req.user._id, status: 'Pending' });
    if (!request) return res.status(404).json({ message: 'Pending request not found' });
    request.status = status; request.responseNote = responseNote; await request.save();
    res.json({ message: 'Request updated', request });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Admin booking oversight: list all booking requests with tenant, owner and property details.
router.get('/admin/bookings', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });
    const bookings = await TenantRequest.find({ requestType: 'Booking' })
      .populate('property', 'title location rent price listingPurpose image images')
      .populate('tenant', 'name email phone')
      .populate('owner', 'name email phone')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (e) { res.status(500).json({ message: 'Unable to load bookings', error: e.message }); }
});

// Admin can cancel a booking or set its final review status.
router.patch('/admin/bookings/:id/status', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Admin access only' });
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid booking ID' });
    const { status, responseNote = '' } = req.body;
    if (!['Accepted', 'Rejected', 'Cancelled', 'Completed'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Accepted, Rejected, Cancelled or Completed' });
    }
    const booking = await TenantRequest.findOne({ _id: req.params.id, requestType: 'Booking' });
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status === 'Cancelled' || booking.status === 'Completed') {
      return res.status(409).json({ message: `A ${booking.status.toLowerCase()} booking cannot be changed` });
    }
    booking.status = status;
    booking.responseNote = String(responseNote).trim().slice(0, 1000);
    await booking.save();
    const updated = await TenantRequest.findById(booking._id)
      .populate('property', 'title location rent price listingPurpose image images')
      .populate('tenant', 'name email phone')
      .populate('owner', 'name email phone');
    res.json({ message: `Booking ${status.toLowerCase()} successfully`, booking: updated });
  } catch (e) { res.status(500).json({ message: 'Unable to update booking', error: e.message }); }
});

module.exports = router;
