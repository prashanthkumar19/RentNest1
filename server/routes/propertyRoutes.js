
const express = require("express");
const Property = require("../models/Property");
const User = require("../models/user");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ==========================================
// OWNER ACCESS CHECK
// ==========================================

const requireOwner = (req, res, next) => {
    if (req.user.role !== "owner") {
        return res.status(403).json({
            message: "Only property owners can perform this action"
        });
    }

    next();
};

// ==========================================
// ADMIN ACCESS CHECK
// ==========================================

const requireAdmin = (req, res, next) => {
    if (req.user.role !== "admin") {
        return res.status(403).json({
            message: "Only admin can perform this action"
        });
    }

    next();
};

// ==========================================
// UPLOAD FOLDER
// ==========================================

const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// ==========================================
// MULTER CONFIGURATION
// ==========================================

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1E9);

        cb(null, uniqueName + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowed = ["image/jpeg", "image/png", "image/webp"];
        if (allowed.includes(file.mimetype)) cb(null, true);
        else cb(new Error("Only JPG, PNG and WEBP images are allowed"));
    }
});

// ==========================================
// ALLOWED PROPERTY FIELDS
// ==========================================

const allowedFields = [
    "title",
    "location",
    "rent",
    "price",
    "type",
    "category",
    "listingPurpose",
    "bedrooms",
    "bathrooms",
    "furnishing",
    "carpetArea",
    "securityDeposit",
    "maintenanceCharges",
    "address",
    "locality",
    "city",
    "state",
    "image",
    "images",
    "description",
    "amenities",
    "availabilityStatus"
];

const getPropertyData = (body) => {
    const data = {};

    allowedFields.forEach((field) => {
        if (body[field] !== undefined) {
            data[field] = body[field];
        }
    });

    return data;
};

// ==========================================
// IMAGE URL
// ==========================================

const getImageUrl = (req, filename) => {
    return `${req.protocol}://${req.get("host")}/uploads/${filename}`;
};

// ==========================================
// CHECK PROPERTY OWNERSHIP
// ==========================================

const getOwnedProperty = async (propertyId, userId) => {
    return Property.findOne({
        _id: propertyId,
        owner: userId
    });
};

// ==========================================
// 1. UPLOAD SINGLE IMAGE
// POST /api/properties/upload-image
// ==========================================

router.post(
    "/upload-image",
    authMiddleware,
    requireOwner,
    upload.single("image"),
    (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please select an image"
                });
            }

            res.status(200).json({
                message: "Image uploaded successfully!",
                image: getImageUrl(req, req.file.filename)
            });

        } catch (error) {
            res.status(500).json({
                message: "Image upload failed",
                error: error.message
            });
        }
    }
);

// ==========================================
// 2. UPLOAD MULTIPLE IMAGES
// POST /api/properties/upload-images
// ==========================================

router.post(
    "/upload-images",
    authMiddleware,
    requireOwner,
    upload.array("images", 10),
    (req, res) => {
        try {
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({
                    message: "Please select at least one image"
                });
            }

            const images = req.files.map((file) =>
                getImageUrl(req, file.filename)
            );

            res.status(200).json({
                message: "Images uploaded successfully!",
                images
            });

        } catch (error) {
            res.status(500).json({
                message: "Multiple image upload failed",
                error: error.message
            });
        }
    }
);

// ==========================================
// 3. ADD NEW PROPERTY
// POST /api/properties/add
// ==========================================

router.post(
    "/add",
    authMiddleware,
    requireOwner,
    async (req, res) => {
        try {
            const data = getPropertyData(req.body);

            if (
                !data.title || data.title.trim().length < 5 || data.title.trim().length > 100 ||
                !data.location || data.location.trim().length < 3 || data.location.trim().length > 160 ||
                !data.description || data.description.trim().length < 20 || data.description.trim().length > 2000
            ) {
                return res.status(400).json({
                    message: "Title (5-100 chars), location (3-160 chars) and description (20-2000 chars) are required"
                });
            }

            if ((!Array.isArray(data.images) || data.images.length === 0) && !data.image) {
                return res.status(400).json({ message: "Please upload at least one property image" });
            }

            const amount = Number(data.price ?? data.rent);

            if (!Number.isFinite(amount) || amount <= 0) {
                return res.status(400).json({
                    message: "Please enter a valid property price or rent"
                });
            }
            for (const field of ["bedrooms", "bathrooms", "carpetArea", "securityDeposit", "maintenanceCharges"]) {
                if (data[field] !== undefined && (!Number.isFinite(Number(data[field])) || Number(data[field]) < 0)) {
                    return res.status(400).json({ message: `${field} must be a non-negative number` });
                }
            }
            if (Array.isArray(data.images) && data.images.length > 10) {
                return res.status(400).json({ message: "A maximum of 10 property images is allowed" });
            }
            if (data.images && !Array.isArray(data.images)) {
                return res.status(400).json({ message: "Images must be provided as a list" });
            }

            if (data.listingPurpose === "Sale") {
                data.price = amount;
                delete data.rent;
            } else {
                data.rent = amount;
            }

            if (!data.image && data.images && data.images.length > 0) {
                data.image = data.images[0];
            }

            if (data.image && (!data.images || data.images.length === 0)) {
                data.images = [data.image];
            }

            const newProperty = new Property({
                ...data,
                owner: req.user._id,
                approvalStatus: "Pending"
            });

            await newProperty.save();

            res.status(201).json({
                message: "Property added successfully! Waiting for admin approval.",
                property: newProperty
            });

        } catch (error) {
            res.status(400).json({
                message: "Failed to add property",
                error: error.message
            });
        }
    }
);

// ==========================================
// 4. GET ALL APPROVED PUBLIC PROPERTIES
// GET /api/properties
// ==========================================

router.get("/", async (req, res) => {
    try {
        const {
            search,
            location,
            city,
            locality,
            category,
            purpose,
            type,
            bedrooms,
            furnishing,
            minPrice,
            maxPrice,
            minRent,
            maxRent,
            availability,
            sort
        } = req.query;

        const filter = {
            approvalStatus: "Approved"
        };

        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } },
                { city: { $regex: search, $options: "i" } },
                { locality: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        if (location) {
            filter.location = { $regex: location, $options: "i" };
        }

        if (city) {
            filter.city = { $regex: city, $options: "i" };
        }

        if (locality) {
            filter.locality = { $regex: locality, $options: "i" };
        }

        if (category) {
            filter.category = category;
        }

        if (purpose) {
            filter.listingPurpose = purpose;
        }

        if (type) {
            filter.type = type;
        }

        if (bedrooms !== undefined && bedrooms !== "") {
            filter.bedrooms = Number(bedrooms);
        }

        if (furnishing) {
            filter.furnishing = furnishing;
        }

        if (availability) {
            filter.availabilityStatus = availability;
        }

        const lowerPrice = minPrice ?? minRent;
        const upperPrice = maxPrice ?? maxRent;

        if (
            (lowerPrice !== undefined && lowerPrice !== "") ||
            (upperPrice !== undefined && upperPrice !== "")
        ) {
            const amountFilter = {};

            if (lowerPrice !== undefined && lowerPrice !== "") {
                amountFilter.$gte = Number(lowerPrice);
            }

            if (upperPrice !== undefined && upperPrice !== "") {
                amountFilter.$lte = Number(upperPrice);
            }

            if (
                Object.values(amountFilter).some(
                    (value) => !Number.isFinite(value)
                )
            ) {
                return res.status(400).json({
                    message: "Invalid price filter"
                });
            }

            const priceCondition = {
                $or: [
                    { price: amountFilter },
                    { rent: amountFilter }
                ]
            };

            if (filter.$or) {
                filter.$and = [
                    { $or: filter.$or },
                    priceCondition
                ];

                delete filter.$or;
            } else {
                Object.assign(filter, priceCondition);
            }
        }

        let query = Property.find(filter)
            .populate(
                "owner",
                "name email phone ownerVerificationStatus"
            );

        if (sort === "lowToHigh") {
            query = query.sort({ rent: 1, price: 1 });
        } else if (sort === "highToLow") {
            query = query.sort({ rent: -1, price: -1 });
        } else {
            query = query.sort({ createdAt: -1 });
        }

        const results = await query;

        const properties = results.filter(
            (property) =>
                property.owner &&
                property.owner.ownerVerificationStatus === "Approved"
        );

        res.status(200).json(properties);

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch properties",
            error: error.message
        });
    }
});

// ==========================================
// 5. ADMIN: GET PENDING PROPERTIES
// GET /api/properties/admin/pending-properties
// ==========================================

router.get(
    "/admin/pending-properties",
    authMiddleware,
    requireAdmin,
    async (req, res) => {
        try {
            const properties = await Property.find({
                approvalStatus: "Pending"
            })
                .populate(
                    "owner",
                    "name email phone ownerVerificationStatus"
                )
                .sort({ createdAt: -1 });

            res.status(200).json(properties);

        } catch (error) {
            res.status(500).json({
                message: "Failed to fetch pending properties",
                error: error.message
            });
        }
    }
);

// ==========================================
// ADMIN: DASHBOARD STATISTICS
// GET /api/properties/admin/stats
// ==========================================

router.get(
    "/admin/stats",
    authMiddleware,
    requireAdmin,
    async (req, res) => {
        try {
            const [
                totalUsers,
                totalOwners,
                totalTenants,
                approvedOwners,
                pendingOwners,
                rejectedOwners,
                approvedProperties,
                pendingProperties,
                rejectedProperties,
                totalBookings,
                pendingBookings,
                acceptedBookings,
                cancelledBookings
            ] = await Promise.all([
                User.countDocuments({ role: { $ne: "admin" } }),
                User.countDocuments({ role: "owner" }),
                User.countDocuments({ role: "tenant" }),
                User.countDocuments({
                    role: "owner",
                    ownerVerificationStatus: "Approved"
                }),
                User.countDocuments({
                    role: "owner",
                    ownerVerificationStatus: "Pending"
                }),
                User.countDocuments({
                    role: "owner",
                    ownerVerificationStatus: "Rejected"
                }),
                Property.countDocuments({ approvalStatus: "Approved" }),
                Property.countDocuments({ approvalStatus: "Pending" }),
                Property.countDocuments({ approvalStatus: "Rejected" }),
                require("../models/TenantRequest").countDocuments({ requestType: "Booking" }),
                require("../models/TenantRequest").countDocuments({ requestType: "Booking", status: "Pending" }),
                require("../models/TenantRequest").countDocuments({ requestType: "Booking", status: "Accepted" }),
                require("../models/TenantRequest").countDocuments({ requestType: "Booking", status: "Cancelled" })
            ]);

            res.status(200).json({
                totalUsers,
                totalOwners,
                totalTenants,
                approvedOwners,
                pendingOwners,
                rejectedOwners,
                approvedProperties,
                pendingProperties,
                rejectedProperties,
                totalBookings,
                pendingBookings,
                acceptedBookings,
                cancelledBookings
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to fetch admin statistics",
                error: error.message
            });
        }
    }
);

// ==========================================
// 6. GET PROPERTY BY ID
// GET /api/properties/:id
// ==========================================

router.get("/:id", async (req, res) => {
    try {
        const property = await Property.findOne({
            _id: req.params.id,
            approvalStatus: "Approved"
        }).populate(
            "owner",
            "name email phone ownerVerificationStatus"
        );

        if (!property) {
            return res.status(404).json({
                message: "Property not found or not approved"
            });
        }

        if (
            !property.owner ||
            property.owner.ownerVerificationStatus !== "Approved"
        ) {
            return res.status(404).json({
                message: "Property is not available"
            });
        }

        res.status(200).json(property);

    } catch (error) {
        res.status(400).json({
            message: "Unable to fetch property",
            error: error.message
        });
    }
});

// ==========================================
// 7. ADMIN: APPROVE OR REJECT PROPERTY
// PATCH /api/properties/:id/approval
// ==========================================

router.patch(
    "/:id/approval",
    authMiddleware,
    requireAdmin,
    async (req, res) => {
        try {
            const { approvalStatus, approvalNote } = req.body;

            if (!["Approved", "Rejected"].includes(approvalStatus)) {
                return res.status(400).json({
                    message: "Invalid approval status"
                });
            }

            const property = await Property.findById(req.params.id);

            if (!property) {
                return res.status(404).json({
                    message: "Property not found"
                });
            }

            if (approvalStatus === "Approved") {
                const owner = await User.findById(property.owner);

                if (
                    !owner ||
                    owner.role !== "owner" ||
                    owner.ownerVerificationStatus !== "Approved"
                ) {
                    return res.status(400).json({
                        message: "Owner must be verified before property approval"
                    });
                }
            }

            property.approvalStatus = approvalStatus;
            property.approvalNote = approvalNote || "";
            property.approvedAt =
                approvalStatus === "Approved" ? new Date() : null;

            await property.save();

            res.status(200).json({
                message: `Property ${approvalStatus.toLowerCase()} successfully`,
                property
            });

        } catch (error) {
            res.status(400).json({
                message: "Property approval failed",
                error: error.message
            });
        }
    }
);

// ==========================================
// 8. UPDATE PROPERTY
// PUT /api/properties/:id
// ==========================================

router.put(
    "/:id",
    authMiddleware,
    requireOwner,
    async (req, res) => {
        try {
            const property = await getOwnedProperty(
                req.params.id,
                req.user._id
            );

            if (!property) {
                return res.status(404).json({
                    message: "Property not found or unauthorized"
                });
            }

            const data = getPropertyData(req.body);

            if (data.title !== undefined && (data.title.trim().length < 5 || data.title.trim().length > 100)) {
                return res.status(400).json({ message: "Title must be between 5 and 100 characters" });
            }
            if (data.location !== undefined && (data.location.trim().length < 3 || data.location.trim().length > 160)) {
                return res.status(400).json({ message: "Location must be between 3 and 160 characters" });
            }
            if (data.description !== undefined && (data.description.trim().length < 20 || data.description.trim().length > 2000)) {
                return res.status(400).json({ message: "Description must be between 20 and 2000 characters" });
            }
            if (data.images !== undefined && (!Array.isArray(data.images) || data.images.length > 10)) {
                return res.status(400).json({ message: "A maximum of 10 property images is allowed" });
            }
            for (const field of ["bedrooms", "bathrooms", "carpetArea", "securityDeposit", "maintenanceCharges"]) {
                if (data[field] !== undefined && (!Number.isFinite(Number(data[field])) || Number(data[field]) < 0)) {
                    return res.status(400).json({ message: `${field} must be a non-negative number` });
                }
            }

            if (data.listingPurpose === "Sale") {
                const amount = Number(data.price ?? data.rent);

                if (!Number.isFinite(amount) || amount <= 0) {
                    return res.status(400).json({
                        message: "Please enter a valid sale price"
                    });
                }

                data.price = amount;
                delete data.rent;

            } else if (data.listingPurpose === "Rent") {
                const amount = Number(data.rent ?? data.price);

                if (!Number.isFinite(amount) || amount <= 0) {
                    return res.status(400).json({
                        message: "Please enter a valid monthly rent"
                    });
                }

                data.rent = amount;
                delete data.price;

            } else {
                if (data.price !== undefined) {
                    data.price = Number(data.price);
                }

                if (data.rent !== undefined) {
                    data.rent = Number(data.rent);
                }
            }

            if (data.images && data.images.length > 0 && !data.image) {
                data.image = data.images[0];
            }

            Object.assign(property, data);

            // Changes require fresh admin approval
            property.approvalStatus = "Pending";
            property.approvalNote = "";
            property.approvedAt = null;

            await property.save();

            res.status(200).json({
                message: "Property updated successfully! Waiting for admin approval.",
                property
            });

        } catch (error) {
            res.status(400).json({
                message: "Property update failed",
                error: error.message
            });
        }
    }
);

// ==========================================
// 9. UPDATE PROPERTY AVAILABILITY
// PATCH /api/properties/:id/availability
// ==========================================

router.patch(
    "/:id/availability",
    authMiddleware,
    requireOwner,
    async (req, res) => {
        try {
            const { availabilityStatus } = req.body;

            const allowedStatuses = [
                "Available",
                "Not Available",
                "Under Discussion"
            ];

            if (!allowedStatuses.includes(availabilityStatus)) {
                return res.status(400).json({
                    message: "Invalid availability status"
                });
            }

            const property = await Property.findOneAndUpdate(
                {
                    _id: req.params.id,
                    owner: req.user._id
                },
                {
                    availabilityStatus
                },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!property) {
                return res.status(404).json({
                    message: "Property not found or unauthorized"
                });
            }

            res.status(200).json({
                message: "Property availability updated",
                property
            });

        } catch (error) {
            res.status(400).json({
                message: "Availability update failed",
                error: error.message
            });
        }
    }
);

// ==========================================
// 10. DELETE PROPERTY
// DELETE /api/properties/:id
// ==========================================

router.delete(
    "/:id",
    authMiddleware,
    requireOwner,
    async (req, res) => {
        try {
            const property = await getOwnedProperty(
                req.params.id,
                req.user._id
            );

            if (!property) {
                return res.status(404).json({
                    message: "Property not found or unauthorized"
                });
            }

            await Property.findByIdAndDelete(req.params.id);

            res.status(200).json({
                message: "Property deleted successfully!"
            });

        } catch (error) {
            res.status(400).json({
                message: "Delete failed",
                error: error.message
            });
        }
    }
);
// ==========================================
// UPLOAD ERROR HANDLER
// ==========================================

router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        return res.status(400).json({
            message: error.code === "LIMIT_FILE_SIZE"
                ? "Image size must not exceed 5 MB"
                : error.message
        });
    }

    if (error) {
        return res.status(400).json({
            message: error.message
        });
    }

    next();
});

module.exports = router;
