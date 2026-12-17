
const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const authMiddleware = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// Separate upload configuration for owner verification documents.
// Property image uploads remain unchanged in propertyRoutes.js.
const verificationDir = path.join(__dirname, "../private_uploads/verification");
fs.mkdirSync(verificationDir, { recursive: true });

const verificationStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, verificationDir),
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const safeName = `owner-verification-${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
        cb(null, safeName);
    }
});

const verificationUpload = multer({
    storage: verificationStorage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = ["application/pdf", "image/jpeg", "image/png"];
        const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];
        const extension = path.extname(file.originalname).toLowerCase();

        if (allowedTypes.includes(file.mimetype) && allowedExtensions.includes(extension)) {
            return cb(null, true);
        }
        cb(new Error("Only PDF, JPG and PNG verification documents are allowed"));
    }
});

const requireOwner = (req, res, next) => {
    if (req.user?.role !== "owner") {
        return res.status(403).json({ message: "Only owner accounts can access this feature" });
    }
    next();
};

// Register Tenant or Owner
router.post("/register", async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body;

        if (!name || !email || !phone || !password || !role) {
            return res.status(400).json({ message: "Please fill all fields" });
        }
        const cleanName = String(name).trim();
        const cleanEmail = String(email).trim().toLowerCase();
        const cleanPhone = String(phone).trim();
        if (cleanName.length < 2 || cleanName.length > 80) {
            return res.status(400).json({ message: "Name must be between 2 and 80 characters" });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
            return res.status(400).json({ message: "Please enter a valid email address" });
        }
        if (!/^[0-9+()\-\s]{7,20}$/.test(cleanPhone)) {
            return res.status(400).json({ message: "Please enter a valid phone number" });
        }

        const selectedRole = role === "user" ? "tenant" : role;

        if (!["tenant", "owner"].includes(selectedRole)) {
            return res.status(400).json({
                message: "Invalid role selected"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingUser = await User.findOne({ email: cleanEmail });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            password: hashedPassword,
            role: selectedRole
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful!",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                phone: newUser.phone,
                role: newUser.role,
                ownerVerificationStatus: newUser.ownerVerificationStatus
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
});

// Get logged-in user
router.get("/me", authMiddleware, async (req, res) => {
    res.status(200).json({
        user: req.user
    });
});

// ==========================================
// OWNER: PROFILE DETAILS
// GET /api/users/owner/profile
// PATCH /api/users/owner/profile
// ==========================================
router.get("/owner/profile", authMiddleware, requireOwner, async (req, res) => {
    try {
        const owner = await User.findById(req.user._id).select("-password");
        if (!owner) return res.status(404).json({ message: "Owner not found" });
        res.status(200).json({ user: owner });
    } catch (error) {
        res.status(500).json({ message: "Unable to load owner profile", error: error.message });
    }
});

router.patch("/owner/profile", authMiddleware, requireOwner, async (req, res) => {
    try {
        const fields = ["ownerAddress", "ownerCity", "ownerState", "ownerPincode"];
        const updates = {};
        fields.forEach((field) => {
            if (typeof req.body[field] === "string") updates[field] = req.body[field].trim();
        });

        if (Object.keys(updates).length !== fields.length || Object.values(updates).some((value) => !value)) {
            return res.status(400).json({ message: "Please provide address, city, state and pincode" });
        }
        if (!/^\d{6}$/.test(updates.ownerPincode)) {
            return res.status(400).json({ message: "Pincode must contain exactly 6 digits" });
        }

        const owner = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updates },
            { new: true, runValidators: true }
        ).select("-password");

        res.status(200).json({ message: "Owner profile saved successfully", user: owner });
    } catch (error) {
        res.status(500).json({ message: "Unable to save owner profile", error: error.message });
    }
});

// ==========================================
// OWNER: UPLOAD VERIFICATION DOCUMENT
// POST /api/users/owner/verification-document
// multipart/form-data field: document
// ==========================================
router.post(
    "/owner/verification-document",
    authMiddleware,
    requireOwner,
    verificationUpload.single("document"),
    async (req, res) => {
        try {
            if (!req.file) return res.status(400).json({ message: "Please select a verification document" });

            const owner = await User.findByIdAndUpdate(
                req.user._id,
                {
                    $set: {
                        verificationDocument: req.file.filename,
                        verificationDocumentName: req.file.originalname
                    }
                },
                { new: true }
            ).select("-password");

            res.status(200).json({ message: "Verification document uploaded successfully", user: owner });
        } catch (error) {
            res.status(500).json({ message: "Verification document upload failed", error: error.message });
        }
    }
);

// ==========================================
// OWNER: SUBMIT PROFILE FOR ADMIN VERIFICATION
// POST /api/users/owner/submit-verification
// ==========================================
router.post("/owner/submit-verification", authMiddleware, requireOwner, async (req, res) => {
    try {
        const owner = await User.findById(req.user._id);
        if (!owner) return res.status(404).json({ message: "Owner not found" });

        const profileComplete = [owner.ownerAddress, owner.ownerCity, owner.ownerState, owner.ownerPincode]
            .every((value) => String(value || "").trim());
        if (!profileComplete || !owner.verificationDocument) {
            return res.status(400).json({ message: "Complete your owner profile and upload a verification document first" });
        }

        owner.ownerVerificationStatus = "Pending";
        owner.verificationNote = "";
        owner.verificationSubmittedAt = new Date();
        owner.verificationReviewedAt = null;
        await owner.save();

        res.status(200).json({
            message: "Owner verification submitted successfully. Waiting for admin review.",
            ownerVerificationStatus: owner.ownerVerificationStatus
        });
    } catch (error) {
        res.status(500).json({ message: "Unable to submit owner verification", error: error.message });
    }
});

// ==========================================
// ADMIN: OWNER VERIFICATION
// PATCH /api/users/:id/verification
// ==========================================

router.patch(
    "/:id/verification",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can verify owners"
                });
            }

            const { status, verificationNote } = req.body;

            if (!["Approved", "Rejected"].includes(status)) {
                return res.status(400).json({
                    message: "Status must be Approved or Rejected"
                });
            }

            const owner = await User.findOne({
                _id: req.params.id,
                role: "owner"
            });

            if (!owner) {
                return res.status(404).json({
                    message: "Owner not found"
                });
            }

            owner.ownerVerificationStatus = status;
            owner.verificationNote = verificationNote || "";
            owner.verificationReviewedAt = new Date();

            await owner.save();

            res.status(200).json({
                message: `Owner ${status.toLowerCase()} successfully`,
                owner: {
                    id: owner._id,
                    name: owner.name,
                    email: owner.email,
                    ownerVerificationStatus: owner.ownerVerificationStatus,
                    verificationNote: owner.verificationNote
                }
            });

        } catch (error) {
            res.status(500).json({
                message: "Owner verification failed",
                error: error.message
            });
        }
    }
);

// ==========================================
// ADMIN: VIEW PRIVATE OWNER VERIFICATION DOCUMENT
// GET /api/users/admin/verification-document/:filename
// ==========================================
router.get("/admin/verification-document/:filename", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ message: "Only admin can view verification documents" });
        }

        const filename = path.basename(req.params.filename);
        if (filename !== req.params.filename) {
            return res.status(400).json({ message: "Invalid document name" });
        }

        const owner = await User.findOne({ role: "owner", verificationDocument: filename });
        if (!owner) return res.status(404).json({ message: "Verification document not found" });

        const filePath = path.join(verificationDir, filename);
        if (!fs.existsSync(filePath)) return res.status(404).json({ message: "Verification document file not found" });
        return res.sendFile(filePath);
    } catch (error) {
        res.status(500).json({ message: "Unable to open verification document", error: error.message });
    }
});

// ==========================================
// ADMIN: GET PENDING OWNERS
// GET /api/users/admin/pending-owners
// ==========================================

router.get(
    "/admin/pending-owners",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can view pending owners"
                });
            }

            const owners = await User.find({
                role: "owner",
                ownerVerificationStatus: "Pending"
            }).select("-password");

            res.status(200).json(owners);

        } catch (error) {
            res.status(500).json({
                message: "Failed to fetch pending owners",
                error: error.message
            });
        }
    }
);

// ==========================================
// ADMIN: GET ALL USERS
// GET /api/users/admin/users
// ==========================================

router.get(
    "/admin/users",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can view users"
                });
            }

            const users = await User.find({
                role: { $ne: "admin" }
            })
                .select("-password")
                .sort({ createdAt: -1 });

            res.status(200).json(users);

        } catch (error) {
            res.status(500).json({
                message: "Failed to fetch users",
                error: error.message
            });
        }
    }
);

// ==========================================
// ADMIN: UPDATE USER ROLE
// PATCH /api/users/admin/users/:id/role
// ==========================================

router.patch(
    "/admin/users/:id/role",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can change user roles"
                });
            }

            const { role } = req.body;

            if (!["tenant", "owner"].includes(role)) {
                return res.status(400).json({
                    message: "Role must be tenant or owner"
                });
            }

            const user = await User.findOne({
                _id: req.params.id,
                role: { $ne: "admin" }
            });

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (user.role !== role) {
                user.role = role;

                if (role === "owner") {
                    user.ownerVerificationStatus = "Pending";
                    user.verificationNote = "";
                    user.verificationSubmittedAt = new Date();
                    user.verificationReviewedAt = null;
                } else {
                    user.ownerVerificationStatus = "Not Required";
                    user.verificationNote = "";
                }

                await user.save();
            }

            res.status(200).json({
                message: "User role updated successfully",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    ownerVerificationStatus: user.ownerVerificationStatus
                }
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to update user role",
                error: error.message
            });
        }
    }
);

// ==========================================
// ADMIN: ACTIVATE / DEACTIVATE USER
// PATCH /api/users/admin/users/:id/status
// ==========================================

router.patch(
    "/admin/users/:id/status",
    authMiddleware,
    async (req, res) => {
        try {
            if (req.user.role !== "admin") {
                return res.status(403).json({
                    message: "Only admin can change account status"
                });
            }

            const { isActive } = req.body;

            if (typeof isActive !== "boolean") {
                return res.status(400).json({
                    message: "isActive must be true or false"
                });
            }

            const user = await User.findOne({
                _id: req.params.id,
                role: { $ne: "admin" }
            });

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            user.isActive = isActive;
            await user.save();

            res.status(200).json({
                message: isActive
                    ? "User account activated successfully"
                    : "User account deactivated successfully",
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    isActive: user.isActive
                }
            });

        } catch (error) {
            res.status(500).json({
                message: "Failed to update account status",
                error: error.message
            });
        }
    }
);

module.exports = router;
