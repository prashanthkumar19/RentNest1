const mongoose = require("mongoose");

const chatMessageSchema = new mongoose.Schema({
    request: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TenantRequest",
        required: true,
        index: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    content: {
        type: String,
        required: true,
        trim: true,
        maxlength: 2000
    },
    readAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

chatMessageSchema.index({ request: 1, createdAt: 1 });
chatMessageSchema.index({ recipient: 1, readAt: 1 });

module.exports = mongoose.model("ChatMessage", chatMessageSchema);
