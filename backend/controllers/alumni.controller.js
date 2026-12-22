const axios = require("axios");
const { validateQrInvite } = require("../utils/qrInvite");
const { nanoid } = require("nanoid");
const VerificationCode = require("../models/verificationCode.model.js");
const User = require("../models/user/user.model.js");
const VerificationQueue = require("../models/verificationQueue.model.js");
const { invalidateAlumniMapCache } = require("../config/cacheKeys");
exports.getVerificationStatus = async (req, res) => {
  try {
    const { user_id } = req.user;

    // Find the user
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Check queue for pending or rejected entry
    const queueEntry = await VerificationQueue.findOne({ user: user_id });

    // Return the verification status
    return res.status(200).json({
      success: true,
      verified_alumni: user.verified_alumni,
      pending_verification: queueEntry?.status === "pending",
      rejected_verification: queueEntry?.status === "rejected",
      rejection_reason: queueEntry?.rejection_reason || null,
    });
  } catch (error) {
    console.error("Error fetching verification status:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching verification status",
    });
  }
};

exports.verifyCode = async (req, res) => {
  try {
    let { code } = req.body;
    const { user_id } = req.user;

    // Check if code is provided
    if (!code) {
      return res.status(400).json({
        success: false,
        message: "Verification code is required",
      });
    }

    // Trim whitespace from code
    code = code.trim();

    // Find the user
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Only alumni can use verification codes
    if (user.role !== "alumni") {
      return res.status(403).json({
        success: false,
        message: "Verification codes are only for alumni users",
      });
    }

    // Check if email is verified first
    if (!user.email_verified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email address first before using a verification code",
      });
    }

    // Check if user is already verified
    if (user.verified_alumni) {
      return res.status(400).json({
        success: false,
        message: "User is already verified",
      });
    }

    // ==========================================
    // SPECIAL EVENT CODE: ALUMNI2025
    // Valid for Alumni Meet 2025 (December 27-31, 2025)
    // ==========================================
    const SPECIAL_CODE = "ALUMNI2025";
    const SPECIAL_CODE_EXPIRY = new Date("2025-12-31T23:59:59Z"); // Expires end of year (UTC)

    if (code.toUpperCase() === SPECIAL_CODE) {
      const now = new Date();

      if (now > SPECIAL_CODE_EXPIRY) {
        return res.status(400).json({
          success: false,
          message: "This special event code has expired",
        });
      }

      // Verify using special code - no database code needed
      user.verified_alumni = true;
      await user.save();

      // Newly verified alumni become eligible for the public map
      await invalidateAlumniMapCache();

      // Log for audit trail
      console.log(`[ALUMNI2025] User ${user_id} verified using special event code at ${now.toISOString()}`);

      return res.status(200).json({
        success: true,
        message: "Alumni status verified successfully with Alumni Meet 2025 code!",
      });
    }
    // ==========================================

    // Find the verification code (normal flow)
    const verificationCode = await VerificationCode.findOne({
      code: code,
      is_used: false,
    });

    if (!verificationCode) {
      return res.status(404).json({
        success: false,
        message: "Verification code is invalid or has already been used",
      });
    }

    // Check if code is expired
    if (!verificationCode.isValid()) {
      return res.status(400).json({
        success: false,
        message: "Verification code has expired",
      });
    }

    // Mark the code as used
    verificationCode.is_used = true;
    verificationCode.used_by = user_id;
    verificationCode.used_at = new Date();
    await verificationCode.save();

    // Update user's alumni verification status
    user.verified_alumni = true;
    await user.save();

    // Newly verified alumni become eligible for the public map
    await invalidateAlumniMapCache();

    // Send success response
    return res.status(200).json({
      success: true,
      message: "Alumni status verified successfully",
    });
  } catch (error) {
    console.error("Error verifying alumni code:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while verifying the code",
    });
  }
};

exports.checkManualVerification = async (req, res) => {
  try {
    const { name, roll_no, batch, branch, contact_info } = req.body;
    const { user_id } = req.user;

    // Manual review goes directly to admin verification queue
    // No database checking - admin will manually verify

    // Clear any previous rejected entry before checking for pending
    await VerificationQueue.deleteOne({ user: user_id, status: "rejected" });

    // Check if user already has a pending request
    const existingRequest = await VerificationQueue.findOne({ user: user_id, status: "pending" });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "You already have a pending verification request",
      });
    }

    // Create verification queue entry
    await VerificationQueue.create({
      user: user_id,
      details_provided: {
        name,
        roll_no,
        batch,
        branch,
      },
      contact_info: contact_info || {},
    });

    console.log(`Added user ${user_id} to manual verification queue`);

    return res.status(200).json({
      success: true,
      message: "Verification request submitted to admin for review",
      matches: [], // No matches - goes directly to manual review
    });
  } catch (error) {
    console.error("Error submitting manual verification:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while submitting verification request",
    });
  }
};

exports.confirmManualMatch = async (req, res) => {
  try {
    const { user_id } = req.user;
    const { roll_no } = req.body;

    // Check if roll_no is provided
    if (!roll_no) {
      return res.status(400).json({
        success: false,
        message: "Roll number of the selected match is required",
      });
    }

    // Find the user and update their verification status
    const user = await User.findById(user_id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Update user's alumni verification status
    user.verified_alumni = true;
    await user.save();

    // Newly verified alumni become eligible for the public map
    await invalidateAlumniMapCache();

    return res.status(200).json({
      success: true,
      message: "User successfully verified.",
    });
  } catch (error) {
    console.error("Error confirming manual match:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while confirming verification",
    });
  }
};

exports.getQueue = async (req, res) => {
  try {
    // Get all pending verification requests with user details
    const queue = await VerificationQueue.find()
      .populate("user", "name email role")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      queue: queue,
    });
  } catch (error) {
    console.error("Error fetching verification queue:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while fetching the queue",
    });
  }
};

exports.approveFromQueue = async (req, res) => {
  try {
    const { userId } = req.params;

    // Update user's verification status
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    user.verified_alumni = true;
    await user.save();

    // Newly verified alumni become eligible for the public map
    await invalidateAlumniMapCache();

    // Remove from queue
    await VerificationQueue.deleteOne({ user: userId });

    return res.status(200).json({
      success: true,
      message: "User verification approved successfully",
    });
  } catch (error) {
    console.error("Error approving verification:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while approving verification",
    });
  }
};

exports.denyFromQueue = async (req, res) => {
  try {
    const { userId } = req.params;

    // Remove from queue
    const result = await VerificationQueue.deleteOne({ user: userId });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: "Verification request not found in queue",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Verification request denied and removed from queue",
    });
  } catch (error) {
    console.error("Error denying verification:", error);
    return res.status(500).json({
      success: false,
      message: "An error occurred while denying verification",
    });
  }
};

exports.verifyQr = async (req, res) => {
  try {
    const userId = req.user?.user_id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { inviteToken } = req.body || {};

    // 1. Validate QR token & expiry
    const validation = validateQrInvite(inviteToken);
    if (!validation.valid) {
      return res.status(validation.status).json({
        success: false,
        message: validation.reason,
      });
    }

    // 2. Fetch the actual user from MongoDB (never trust stale JWT role/flags)
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // 3. Enforce role & email verification
    if (user.role !== "alumni") {
      return res.status(403).json({
        success: false,
        message: "QR verification is only available for alumni accounts",
      });
    }

    if (!user.email_verified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email address before alumni verification",
      });
    }

    // 4. Mark as verified alumni (idempotent if already true)
    const wasAlreadyVerified = user.verified_alumni === true;
    if (!wasAlreadyVerified) {
      user.verified_alumni = true;
      await user.save();
    }

    // 5. Remove this user's pending VerificationQueue entry (scoped strictly to user._id)
    await VerificationQueue.deleteMany({ user: user._id });

    // 6. Invalidate alumni map cache without failing the verification response
    try {
      await invalidateAlumniMapCache();
    } catch (cacheErr) {
      console.error("[verifyQr] Cache invalidation failed:", cacheErr.message);
    }

    // 7. Audit log (never log the QR secret, OTPs, or access tokens)
    console.info(
      JSON.stringify({
        event: "NSUT_ALUMNI_MEET_2026",
        action: "qr_verification_success",
        method: "qr_invitation",
        userId: String(user._id),
        alreadyVerified: wasAlreadyVerified,
        timestamp: new Date().toISOString(),
      })
    );

    return res.status(200).json({
      success: true,
      message: "Alumni verification successful",
      verified_alumni: true,
    });
  } catch (err) {
    console.error("[verifyQr] Unexpected error:", err.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error during QR verification",
    });
  }
};
