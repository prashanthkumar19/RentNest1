
const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
    {
        // Existing fields - preserved
        title: {
            type: String,
            required: true,
            trim: true
        },

        location: {
            type: String,
            required: true,
            trim: true
        },

        // Legacy rent field - retained for existing records
        rent: {
            type: Number,
            min: 0
        },

        // New common price field for Rent or Sale
        price: {
            type: Number,
            min: 0
        },

        // Existing property type
        type: {
            type: String,
            enum: [
                "House",
                "Apartment",
                "Villa",
                "Office",
                "Shop",
                "Plot",
                "Other"
            ],
            default: "House"
        },

        // New college-required fields
        category: {
            type: String,
            enum: ["Residential", "Commercial", "Land/Plot"],
            default: "Residential"
        },

        listingPurpose: {
            type: String,
            enum: ["Rent", "Sale"],
            default: "Rent"
        },

        bedrooms: {
            type: Number,
            min: 0,
            default: 0
        },

        bathrooms: {
            type: Number,
            min: 0,
            default: 0
        },

        furnishing: {
            type: String,
            enum: ["Furnished", "Semi-Furnished", "Unfurnished"],
            default: "Unfurnished"
        },

        carpetArea: {
            type: Number,
            min: 0,
            default: 0
        },

        securityDeposit: {
            type: Number,
            min: 0,
            default: 0
        },

        maintenanceCharges: {
            type: Number,
            min: 0,
            default: 0
        },

        // Address information
        address: {
            type: String,
            trim: true,
            default: ""
        },

        locality: {
            type: String,
            trim: true,
            default: ""
        },

        city: {
            type: String,
            trim: true,
            default: ""
        },

        state: {
            type: String,
            trim: true,
            default: ""
        },

        // Existing single image field
        image: {
            type: String,
            default: ""
        },

        // New multiple image support
        images: {
            type: [String],
            default: []
        },

        description: {
            type: String,
            required: true,
            trim: true
        },

        amenities: {
            type: [String],
            default: []
        },

        // Owner-controlled availability
        availabilityStatus: {
            type: String,
            enum: [
                "Available",
                "Not Available",
                "Under Discussion"
            ],
            default: "Available"
        },

        // Admin property approval
        approvalStatus: {
            type: String,
            enum: ["Pending", "Approved", "Rejected"],
            default: "Pending"
        },

        approvalNote: {
            type: String,
            default: ""
        },

        approvedAt: {
            type: Date,
            default: null
        },

        // Existing owner reference
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);

// Validate that at least one valid price is provided
propertySchema.pre("validate", function () {
    const amount = this.price ?? this.rent;

    if (amount === undefined || amount === null || amount <= 0) {
        this.invalidate(
            "price",
            "Please provide a valid property price."
        );
    }
});

module.exports = mongoose.model("Property", propertySchema);
