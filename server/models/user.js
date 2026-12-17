
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            required: true,
            trim: true
        },

        // Owner Profile Details
        ownerAddress: { type: String, default: "", trim: true },
        ownerCity: { type: String, default: "", trim: true },
        ownerState: { type: String, default: "", trim: true },
        ownerPincode: { type: String, default: "", trim: true },

        // Owner Verification Document
        verificationDocument: { type: String, default: "" },
        verificationDocumentName: { type: String, default: "" },

        password: {
            type: String,
            required: true
        },

        // User roles
        role: {
            type: String,
            enum: ["user", "tenant", "owner", "admin"],
            default: "tenant"
        },

        // Owner verification
        ownerVerificationStatus: {
            type: String,
            enum: [
                "Not Required",
                "Pending",
                "Approved",
                "Rejected"
            ],
            default: function () {
                return this.role === "owner"
                    ? "Pending"
                    : "Not Required";
            }
        },

        verificationNote: {
            type: String,
            default: ""
        },

        verificationSubmittedAt: {
            type: Date,
            default: null
        },

        verificationReviewedAt: {
            type: Date,
            default: null
        },

        // Account status
        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
