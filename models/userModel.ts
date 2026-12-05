import mongoose, { Schema, Document, Types } from "mongoose";
import { BadgeLevels } from "../enums/badge";
import { AccountStatus, UserRoles } from "../enums/admin";
import { ChatRequestsFrom } from "../enums/chatRequest";

export enum TTP_GENDERS {
  male = "male",
  female = "female",
}

export enum TTP_VOICE_NAMES {
  male = "en-GB-Neural2-O",
  female = "en-GB-Neural2-N",
}

export interface IUser extends Document {
  t_id: string;
  photo: string;
  photo_header: string;
  full_name: string;
  user_name: string;
  email: string;
  verified: boolean;
  admin: boolean;
  phone?: string;
  bio?: string;
  password?: string;
  googleId?: string;
  pushtoken: string;
  coord: {
    lat: number;
    long: number;
  };
  ratings: number;
  email_code?: {
    code: string;
    expiresIn: string;
  };
  badge?: {
    level: string;
    points: number;
    dateOfLastClick: Date;
  };
  wallet?: {
    points: number;
  };
  ttp: {
    gender: string;
    voiceName: string;
  };
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  date_created: Date;
  status: number;
  phoneVerified: boolean;
  phoneVerifiedAt?: Date | null;
  verifiedPhone?: string;
  phone_code?: {
    codeHash: string;
    phone: string;
    expiresAt: Date;
    attempts: number;
    lastSentAt: Date;
    sendCount: number;
    sendWindowStart: Date;
  };
  chatRequestsFrom: ChatRequestsFrom;
  referralCode?: string;
  referredBy?: Types.ObjectId;
  referralRewardedUntil?: Date | null;
  referralSignupRewardedAt?: Date | null;
  lastActive: Date;
  // Admin console
  role: UserRoles;
  accountStatus: AccountStatus;
  statusReason?: string;
  statusUpdatedAt?: Date;
  statusUpdatedBy?: Types.ObjectId;
  // When a suspension ends (lifted automatically by jt-identity's job)
  suspendedUntil?: Date;
  // Verified creator checkmark (separate from `verified`, which means email/phone verified)
  creatorVerified?: boolean;
  creatorVerifiedAt?: Date;
  // Moderation warnings ("Warn owner" on a report)
  warnings?: number;
  lastWarnedAt?: Date;
  // Listen/cast badge points earned today, for the daily cap (day = UTC "YYYY-MM-DD")
  pointsToday?: { day: string; earned: number };
}

// Pending phone OTP. Never returned with the user (select: false on the path below).
const PhoneCodeSchema: Schema = new Schema(
  {
    codeHash: { type: String, required: true },
    // E.164 number the code was sent to; becomes `verifiedPhone` on success.
    phone: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    lastSentAt: { type: Date, required: true },
    // Rolling send limit: sends counted since `sendWindowStart`.
    sendCount: { type: Number, default: 1 },
    sendWindowStart: { type: Date, required: true },
  },
  { _id: false },
);

const UserSchema: Schema = new Schema(
  {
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
        enum: BadgeLevels,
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
      default: function (this: IUser): String {
        return this.user_name.toLowerCase(); // 'this' refers to the document being created
      },
    },

    referredBy: {
      type: mongoose.Schema.Types.ObjectId,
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
      enum: Object.values(ChatRequestsFrom),
      default: ChatRequestsFrom.everyone,
    },
    lastActive: { type: Date, default: Date.now, index: true },

    // ---- Admin console ----
    // `admin` (boolean) above is legacy; `role` is the source of truth.
    role: {
      type: String,
      enum: Object.values(UserRoles),
      default: UserRoles.user,
      index: true,
    },
    // Moderation state. The numeric `status` field is legacy and left untouched.
    accountStatus: {
      type: String,
      enum: Object.values(AccountStatus),
      default: AccountStatus.active,
      index: true,
    },
    statusReason: { type: String },
    statusUpdatedAt: { type: Date },
    statusUpdatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Users" },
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
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields
  },
);

UserSchema.set("toJSON", { virtuals: true });

const User = mongoose.model<IUser>("Users", UserSchema);

export default User;