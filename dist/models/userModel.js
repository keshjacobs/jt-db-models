"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.TTP_VOICE_NAMES = exports.TTP_GENDERS = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const badge_1 = require("../enums/badge");
const admin_1 = require("../enums/admin");
const chatRequest_1 = require("../enums/chatRequest");
var TTP_GENDERS;
(function (TTP_GENDERS) {
    TTP_GENDERS["male"] = "male";
    TTP_GENDERS["female"] = "female";
})(TTP_GENDERS || (exports.TTP_GENDERS = TTP_GENDERS = {}));
var TTP_VOICE_NAMES;
(function (TTP_VOICE_NAMES) {
    TTP_VOICE_NAMES["male"] = "en-GB-Neural2-O";
    TTP_VOICE_NAMES["female"] = "en-GB-Neural2-N";
})(TTP_VOICE_NAMES || (exports.TTP_VOICE_NAMES = TTP_VOICE_NAMES = {}));
// Pending phone OTP. Never returned with the user (select: false on the path below).
const PhoneCodeSchema = new mongoose_1.Schema({
    codeHash: { type: String, required: true },
    // E.164 number the code was sent to; becomes `verifiedPhone` on success.
    phone: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    lastSentAt: { type: Date, required: true },
    // Rolling send limit: sends counted since `sendWindowStart`.
    sendCount: { type: Number, default: 1 },
    sendWindowStart: { type: Date, required: true },
}, { _id: false });
const UserSchema = new mongoose_1.Schema({
    t_id: { type: String, required: true },
    photo: { type: String, default: "photo/default.png" },
    photo_header: { type: String, default: "photo/header.png" },
    full_name: { type: String, required: true },
    user_name: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true },
    verified: { type: Boolean, default: false },
    admin: { type: Boolean, default: false },
    phone: { type: String, default: undefined },
    bio: { type: String, default: undefined },
    password: { type: String, required: false, select: false },
    googleId: { type: String, unique: true, sparse: true, index: true },
    pushtoken: { type: String, default: "000" },
    coord: {
        lat: { type: Number, default: 0 },
        long: { type: Number, default: 0 },
    },
    ratings: { type: Number, default: 0 },
    email_code: {
        code: {
            required: false,
            type: String,
        },
        expiresIn: {
            required: false,
            type: Date,
        },
    },
    badge: {
        level: {
            required: false,
            enum: badge_1.BadgeLevels,
            type: String,
        },
        points: {
            required: false,
            type: Number,
            default: 0,
        },
        dateOfLastClick: {
            required: false,
            type: Date,
        },
    },
    wallet: {
        points: {
            required: false,
            type: Number,
            default: 0,
        },
    },
    ttp: {
        gender: {
            required: false,
            type: String,
            enum: TTP_GENDERS,
        },
        voiceName: {
            required: false,
            type: String,
            enum: TTP_VOICE_NAMES,
        },
    },
    resetPasswordToken: { type: String },
    resetPasswordExpires: { type: Date },
    date_created: { type: Date, default: Date.now },
    status: { type: Number, default: 1 },
    referralCode: {
        type: String,
        unique: true,
        sparse: true, // allows multiple null values if user doesn't have referral code yet
        default: function () {
            return this.user_name.toLowerCase(); // 'this' refers to the document being created
        },
    },
    referredBy: {
        type: mongoose_1.default.Schema.Types.ObjectId,
        ref: "User",
        default: null,
    },
    // createdAt of the latest cast by this user the referrer has already been rewarded for.
    referralRewardedUntil: { type: Date, default: null },
    // When the referrer was paid their signup reward for this user. The reward
    // waits until this user verifies their phone, so null means "not paid yet".
    referralSignupRewardedAt: { type: Date, default: null },
    // Phone verification is optional, but points can't be spent or
    // transferred until it's done.
    phoneVerified: { type: Boolean, default: false, index: true },
    phoneVerifiedAt: { type: Date, default: null },
    // E.164 number, set only on successful verification. Unique so one number
    // can verify only one account.
    verifiedPhone: { type: String, unique: true, sparse: true },
    phone_code: { type: PhoneCodeSchema, select: false, default: undefined },
    // Who may send this user chat requests; they change it in settings.
    chatRequestsFrom: {
        type: String,
        enum: Object.values(chatRequest_1.ChatRequestsFrom),
        default: chatRequest_1.ChatRequestsFrom.everyone,
    },
    lastActive: { type: Date, default: Date.now, index: true },
    // ---- Admin console ----
    // `admin` (boolean) above is legacy; `role` is the source of truth.
    role: {
        type: String,
        enum: Object.values(admin_1.UserRoles),
        default: admin_1.UserRoles.user,
        index: true,
    },
    // Moderation state. The numeric `status` field is legacy and left untouched.
    accountStatus: {
        type: String,
        enum: Object.values(admin_1.AccountStatus),
        default: admin_1.AccountStatus.active,
        index: true,
    },
    statusReason: { type: String },
    statusUpdatedAt: { type: Date },
    statusUpdatedBy: { type: mongoose_1.default.Schema.Types.ObjectId, ref: "Users" },
    // Set while suspended; jt-identity reactivates the account once it passes.
    suspendedUntil: { type: Date, index: { sparse: true } },
    // Verified creator checkmark, granted through an approved VerificationRequest.
    // NB: `verified` above means the account's email/phone is verified, not this.
    creatorVerified: { type: Boolean, default: false, index: true },
    creatorVerifiedAt: { type: Date },
    // Times a moderator warned this user from a report ("Warn owner").
    warnings: { type: Number, default: 0 },
    lastWarnedAt: { type: Date },
    // Listen/cast badge points earned on `day` (UTC), checked against pointRules.dailyCap.
    pointsToday: {
        day: { type: String },
        earned: { type: Number, default: 0 },
    },
}, {
    timestamps: true, // Adds createdAt and updatedAt fields
});
UserSchema.set("toJSON", { virtuals: true });
const User = mongoose_1.default.model("Users", UserSchema);
exports.default = User;
