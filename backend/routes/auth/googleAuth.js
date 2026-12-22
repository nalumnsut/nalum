const express = require("express");
const { OAuth2Client } = require("google-auth-library");
const router = express.Router();
const VerificationQueue = require("../../models/verificationQueue.model.js");
const { validateQrInvite } = require("../../utils/qrInvite.js");
const { invalidateAlumniMapCache } = require("../../config/cacheKeys.js");

const User = require("../../models/user/user.model.js"); // To create new users
const users = require("../../controllers/user.controller.js"); // To find existing users
const sessions = require("../../controllers/session.controller.js"); // To generate tokens

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post("/", async (req, res) => {
  try {
    const { credential, role, inviteToken } = req.body; // This is the JWT token Google gives our frontend

    if (!credential) {
      return res.status(401).json({ error: true, message: "Google token not provided" });
    }

    // 1. VERIFY THE TOKEN WITH GOOGLE
    // This ensures no one is faking the token
    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (verifyError) {
      console.error("Google token verification failed:", verifyError);
      return res.status(401).json({ error: true, message: "Invalid or expired Google token" });
    }

    if (!payload || payload.email_verified === false || !payload.email) {
      return res.status(401).json({ error: true, message: "Google account email is not verified" });
    }

    // 'sub' is Google's unique permanent ID for the user
    const { email, name, sub: googleId } = payload;

    // 2. CHECK IF USER ALREADY EXISTS
    let userResponse = await users.findOne(email);
    let user = userResponse.data;

    // 3. IF NEW USER, CREATE THEM
    if (!user) {
      if (!role) {
        return res.status(400).json({ error: true, message: "Please select your role before signing up." });
      }

      // Block admin signup - admins can only be created via scripts
      if (role === "admin") {
        return res.status(403).json({
          error: true,
          message: "Admin accounts cannot be created via signup. Contact system administrator."
        });
      }

      if ((role === "student" || role === "faculty") && !email.endsWith('@nsut.ac.in')) {
        return res.status(400).json({ error: true, message: "Students and Faculty must use an @nsut.ac.in email address." });
      }

      user = new User({
        name: name,
        email: email,
        googleId: googleId,
        authProvider: 'google',
        role: role,
        email_verified: true, // We trust Google, so it's already verified
        email_verified_at: new Date(),
      });

      await user.save();
    } else {
      // IF THEY EXISTED (Account Linking!)
      // Link their Google ID to their existing local account if it's missing
      const updates = {};
      if (!user.googleId) {
        updates.googleId = googleId;
      }
      if (!user.email_verified) {
        updates.email_verified = true;
        updates.email_verified_at = new Date();
      }
      if (Object.keys(updates).length > 0) {
        user = await User.findByIdAndUpdate(user._id, updates, { new: true });
      }
    }

    // Check if banned
    if (user.banned) {
      return res.status(403).json({ error: true, message: "Your account is banned." });
    }

    if (inviteToken && user.role === "alumni" && user.email_verified) {
      const validation = validateQrInvite(inviteToken);
      if (validation.valid) {
        const wasAlreadyVerified = user.verified_alumni === true;
        if (!wasAlreadyVerified) {
          user.verified_alumni = true;
          await user.save();
        }
        await VerificationQueue.deleteMany({ user: user._id });

        try {
          await invalidateAlumniMapCache();

        } catch (cacheErr) {
          console.error("[googleAuth] cacahe invalidation failesd ", cacheErr.message);
        }
        console.info(
          JSON.stringify({
            event: "NSUT_ALUMNI_MEET_2026",
            action: "qr_verification_success",
            method: "qr_invitation_google",
            userId: String(user._id),
            alreadyVerified: wasAlreadyVerified,
            timestamp: new Date().toISOString(),
          })
        )
      }
    }

    // 4. CREATE DEVICE SESSION AND RESPOND
    const userAgent = req.headers["user-agent"] || "Unknown Device";
    const forwarded = req.headers["x-forwarded-for"];
    const ipAddress = forwarded ? forwarded.split(",")[0].trim() : req.socket.remoteAddress;

    const sessionData = await sessions.getOrCreate(email, user._id, {
      userAgent,
      ipAddress,
    });
    if (sessionData.error) return res.status(500).json(sessionData);

    const { refresh_token, ...rest } = sessionData.data;
    const access_token = sessionData.data.access_token;

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: "lax",
      path: "/",
    };

    // 1. Set refresh token in httpOnly cookie (7 days)
    res.cookie("refresh_token", refresh_token, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // 2. Set access token in httpOnly cookie (30 minutes)
    res.cookie("access_token", access_token, {
      ...cookieOptions,
      maxAge: 30 * 60 * 1000,
    });

    return res.status(200).json({
      error: false,
      data: {
        ...rest,
        access_token: sessionData.data.access_token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          email_verified: user.email_verified,
          profileCompleted: user.profileCompleted,
          verified_alumni: user.verified_alumni,
          hasPassword: !!user.password,
        },
      },
    });

  } catch (error) {
    console.error("Google Auth Error:", error);
    return res.status(500).json({ error: true, message: "Authentication failed" });
  }
});

module.exports = router;
