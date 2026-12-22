process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "qr-invite-route-test-secret";
process.env.GOOGLE_CLIENT_ID = "test-google-client-id";

const VALID_INVITE_TOKEN =
  "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2";
const FUTURE_EXPIRY = "2099-12-31T23:59:59+05:30";
const PAST_EXPIRY = "2020-01-01T00:00:00+05:30";

const mockVerifyIdToken = jest.fn();
const mockUserSave = jest.fn();

jest.mock("google-auth-library", () => ({
  OAuth2Client: jest.fn().mockImplementation(() => ({
    verifyIdToken: mockVerifyIdToken,
  })),
}));

jest.mock("../../controllers/user.controller.js", () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
}));

jest.mock("../../controllers/otp.controller.js", () => ({
  create: jest.fn(),
  find: jest.fn(),
  remove: jest.fn(),
}));

jest.mock("../../controllers/session.controller.js", () => ({
  getOrCreate: jest.fn(),
  validateAccessToken: jest.fn(),
}));

jest.mock("../../models/user/user.model.js", () => {
  const MockUser = jest.fn().mockImplementation((data) => ({
    _id: "new-user-id",
    email_verified: false,
    profileCompleted: false,
    verified_alumni: false,
    ...data,
    save: mockUserSave,
  }));
  MockUser.findById = jest.fn();
  MockUser.findByIdAndUpdate = jest.fn();
  return MockUser;
});

jest.mock("../../models/verificationQueue.model.js", () => ({
  deleteMany: jest.fn().mockResolvedValue({ acknowledged: true, deletedCount: 1 }),
}));

jest.mock("../../config/cacheKeys.js", () => ({
  invalidateAlumniMapCache: jest.fn().mockResolvedValue(undefined),
}));

const express = require("express");
const cookieParser = require("cookie-parser");
const request = require("supertest");

const googleAuthRoute = require("../../routes/auth/googleAuth");
const verifyOtpRoute = require("../../routes/auth/verifyAccountUsingOTP");
const alumniRoutes = require("../../routes/alumni");

const userController = require("../../controllers/user.controller");
const otpController = require("../../controllers/otp.controller");
const sessionController = require("../../controllers/session.controller");
const User = require("../../models/user/user.model");
const VerificationQueue = require("../../models/verificationQueue.model");
const { invalidateAlumniMapCache } = require("../../config/cacheKeys");

const buildApp = () => {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/api/auth/google", googleAuthRoute);
  app.use("/api/auth/verify-account-otp", verifyOtpRoute);
  app.use("/api/alumni", alumniRoutes);
  return app;
};

describe("QR Alumni Invite Verification Routes (Cases A-E)", () => {
  const app = buildApp();

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.ALUMNI_MEET_QR_TOKEN = VALID_INVITE_TOKEN;
    process.env.ALUMNI_MEET_QR_EXPIRES_AT = FUTURE_EXPIRY;

    mockUserSave.mockResolvedValue(true);
    sessionController.getOrCreate.mockResolvedValue({
      error: false,
      data: {
        access_token: "fresh-access-token",
        refresh_token: "fresh-refresh-token",
      },
    });
  });

  test("Case A: New Google signup with valid inviteToken marks alumni verified", async () => {
    mockVerifyIdToken.mockResolvedValue({
      getPayload: () => ({
        email: "google-alumni@example.com",
        name: "Google Alumni",
        sub: "google-sub-123",
      }),
    });
    userController.findOne.mockResolvedValue({ error: false, data: null });

    const res = await request(app).post("/api/auth/google").send({
      credential: "mock-google-jwt",
      role: "alumni",
      inviteToken: VALID_INVITE_TOKEN,
    });

    expect(res.status).toBe(200);
    expect(res.body.error).toBe(false);
    expect(res.body.data.access_token).toBe("fresh-access-token");
    expect(res.body.data.user).toMatchObject({
      email: "google-alumni@example.com",
      role: "alumni",
      email_verified: true,
      verified_alumni: true,
    });
    expect(mockUserSave).toHaveBeenCalledTimes(2); // initial save + verified_alumni save
    expect(VerificationQueue.deleteMany).toHaveBeenCalledWith({ user: "new-user-id" });
    expect(invalidateAlumniMapCache).toHaveBeenCalledTimes(1);
  });

  test("Case B: Email + OTP verification with valid inviteToken marks alumni verified", async () => {
    userController.findOne.mockResolvedValue({
      error: false,
      data: {
        _id: "otp-user-1",
        name: "OTP Alumni",
        email: "otp-alumni@example.com",
        role: "alumni",
        email_verified: false,
        profileCompleted: false,
        verified_alumni: false,
      },
    });
    otpController.find.mockResolvedValue({ error: false, data: { otp: "123456" } });
    otpController.remove.mockResolvedValue({ error: false });
    userController.update.mockResolvedValue({ error: false });

    const res = await request(app).post("/api/auth/verify-account-otp").send({
      email: "otp-alumni@example.com",
      otp: "123456",
      inviteToken: VALID_INVITE_TOKEN,
    });

    expect(res.status).toBe(200);
    expect(res.body.error).toBe(false);
    expect(res.body.data.user.verified_alumni).toBe(true);
    expect(userController.update).toHaveBeenCalledWith("otp-alumni@example.com", {
      verified_alumni: true,
    });
    expect(VerificationQueue.deleteMany).toHaveBeenCalledWith({ user: "otp-user-1" });
    expect(invalidateAlumniMapCache).toHaveBeenCalledTimes(1);
  });

  test("Case C: Existing unverified alumni redeems POST /api/alumni/verify-qr", async () => {
    const saveMock = jest.fn().mockResolvedValue(true);
    sessionController.validateAccessToken.mockResolvedValue({
      user_id: "existing-alumni-1",
      sessionId: "sess-1",
      role: "alumni",
    });
    User.findById.mockResolvedValue({
      _id: "existing-alumni-1",
      role: "alumni",
      email_verified: true,
      verified_alumni: false,
      save: saveMock,
    });

    const res = await request(app)
      .post("/api/alumni/verify-qr")
      .set("Authorization", "Bearer valid-access-token")
      .send({ inviteToken: VALID_INVITE_TOKEN });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      success: true,
      verified_alumni: true,
    });
    expect(saveMock).toHaveBeenCalledTimes(1);
    expect(VerificationQueue.deleteMany).toHaveBeenCalledWith({
      user: "existing-alumni-1",
    });
    expect(invalidateAlumniMapCache).toHaveBeenCalledTimes(1);
  });

  test("Case D: Invalid and expired inviteToken fail gracefully without verifying or blocking login", async () => {
    const saveMock = jest.fn().mockResolvedValue(true);
    sessionController.validateAccessToken.mockResolvedValue({
      user_id: "existing-alumni-2",
      sessionId: "sess-2",
      role: "alumni",
    });
    User.findById.mockResolvedValue({
      _id: "existing-alumni-2",
      role: "alumni",
      email_verified: true,
      verified_alumni: false,
      save: saveMock,
    });

    // 1. Invalid token on /api/alumni/verify-qr
    const badRes = await request(app)
      .post("/api/alumni/verify-qr")
      .set("Authorization", "Bearer valid-access-token")
      .send({ inviteToken: "wrong-token" });

    expect(badRes.status).toBe(403);
    expect(badRes.body.success).toBe(false);
    expect(badRes.body.verified_alumni).toBeUndefined();
    expect(saveMock).not.toHaveBeenCalled();

    // 2. Expired token on /api/alumni/verify-qr
    process.env.ALUMNI_MEET_QR_EXPIRES_AT = PAST_EXPIRY;
    const expiredRes = await request(app)
      .post("/api/alumni/verify-qr")
      .set("Authorization", "Bearer valid-access-token")
      .send({ inviteToken: VALID_INVITE_TOKEN });

    expect(expiredRes.status).toBe(403);
    expect(expiredRes.body.success).toBe(false);
    expect(expiredRes.body.message).toMatch(/expired/i);
    expect(saveMock).not.toHaveBeenCalled();

    // 3. Invalid token on Google signup still logs in cleanly with verified_alumni: false
    mockVerifyIdToken.mockResolvedValue({
      getPayload: () => ({
        email: "google-bad@example.com",
        name: "Google Bad",
        sub: "google-sub-bad",
      }),
    });
    userController.findOne.mockResolvedValue({ error: false, data: null });

    const googleRes = await request(app).post("/api/auth/google").send({
      credential: "mock-google-jwt",
      role: "alumni",
      inviteToken: "wrong-token",
    });
    expect(googleRes.status).toBe(200);
    expect(googleRes.body.data.user.verified_alumni).toBe(false);
  });

  test("Case E: Normal Google and OTP signup without inviteToken keep verified_alumni false", async () => {
    // 1. Google without inviteToken
    mockVerifyIdToken.mockResolvedValue({
      getPayload: () => ({
        email: "normal-google@example.com",
        name: "Normal Google",
        sub: "google-sub-normal",
      }),
    });
    userController.findOne.mockResolvedValue({ error: false, data: null });

    const googleRes = await request(app).post("/api/auth/google").send({
      credential: "mock-google-jwt",
      role: "alumni",
    });
    expect(googleRes.status).toBe(200);
    expect(googleRes.body.data.user.verified_alumni).toBe(false);
    expect(VerificationQueue.deleteMany).not.toHaveBeenCalled();

    // 2. OTP without inviteToken
    userController.findOne.mockResolvedValue({
      error: false,
      data: {
        _id: "otp-user-normal",
        name: "Normal OTP",
        email: "normal-otp@example.com",
        role: "alumni",
        email_verified: false,
        profileCompleted: false,
        verified_alumni: false,
      },
    });
    otpController.find.mockResolvedValue({ error: false, data: { otp: "654321" } });
    otpController.remove.mockResolvedValue({ error: false });
    userController.update.mockResolvedValue({ error: false });

    const otpRes = await request(app).post("/api/auth/verify-account-otp").send({
      email: "normal-otp@example.com",
      otp: "654321",
    });
    expect(otpRes.status).toBe(200);
    expect(otpRes.body.data.user.verified_alumni).toBe(false);
    expect(userController.update).toHaveBeenCalledTimes(1);
  });

  test("Security: Non-alumni (student) is rejected by POST /api/alumni/verify-qr", async () => {
    sessionController.validateAccessToken.mockResolvedValue({
      user_id: "student-1",
      sessionId: "sess-3",
      role: "student",
    });
    User.findById.mockResolvedValue({
      _id: "student-1",
      role: "student",
      email_verified: true,
      verified_alumni: false,
    });

    const res = await request(app)
      .post("/api/alumni/verify-qr")
      .set("Authorization", "Bearer valid-access-token")
      .send({ inviteToken: VALID_INVITE_TOKEN });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });
});

