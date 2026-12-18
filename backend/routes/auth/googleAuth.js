const express = require("express");
const { OAuth2Client } = require("google-auth-library");
const router = express.Router();

const User = require("../../models/user/user.model.js"); // To create new users
const users = require("../../controllers/user.controller.js"); // To find existing users
const { startSession, deliverRefreshToken, isMobileClient } = require("../../utils/sessionResponse.js"); // To generate tokens

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Client IDs whose ID tokens we accept: the website's GOOGLE_CLIENT_ID plus
// any extra ones (Android/iOS apps) listed comma-separated in GOOGLE_CLIENT_IDS
const allowedAudiences = () => [
  ...new Set(
    [process.env.GOOGLE_CLIENT_ID, ...(process.env.GOOGLE_CLIENT_IDS || "").split(",")]
      .map((id) => id && id.trim())
      .filter(Boolean),
  ),
];

router.post("/", async (req, res) => {
  try {
    const { credential, role } = req.body; // This is the JWT token Google gives our frontend

    if (!credential) {
      return res.status(401).json({ error: true, message: "Google token not provided" });
    }

    // 1. VERIFY THE TOKEN WITH GOOGLE
    // This ensures no one is faking the token
    let payload;
    try {
      const ticket = await client.verifyIdToken({
        idToken: credential,
        audience: allowedAudiences(),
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

    // 4. CREATE SESSION AND RESPOND (Exact same logic as your signIn.js)
    const sessionData = await startSession(req, email, user._id);
    if (sessionData.error) return res.status(500).json(sessionData);

    const { refresh_token, ...rest } = sessionData.data;

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: "lax",
      path: "/",
      maxAge: 3650 * 24 * 60 * 60 * 1000 // 10 years stay logged in
    };

    const tokenFields = deliverRefreshToken(res, refresh_token, cookieOptions, isMobileClient(req));

    return res.status(200).json({
      error: false,
      data: {
        ...rest,
        ...tokenFields,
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
