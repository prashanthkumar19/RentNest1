const mongoose = require('mongoose');
const wishlistSchema = new mongoose.Schema({
  tenant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  properties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }]
}, { timestamps: true });
module.exports = mongoose.model('Wishlist', wishlistSchema);
