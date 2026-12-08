import mongoose, { Document, Types } from "mongoose";
import { AccountStatus, UserRoles } from "../enums/admin";
import { ChatRequestsFrom } from "../enums/chatRequest";
export declare enum TTP_GENDERS {
    male = "male",
    female = "female"
}
export declare enum TTP_VOICE_NAMES {
    male = "en-GB-Neural2-O",
    female = "en-GB-Neural2-N"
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
    role: UserRoles;
    accountStatus: AccountStatus;
    statusReason?: string;
    statusUpdatedAt?: Date;
    statusUpdatedBy?: Types.ObjectId;
    suspendedUntil?: Date;
    creatorVerified?: boolean;
    creatorVerifiedAt?: Date;
    warnings?: number;
    lastWarnedAt?: Date;
    pointsToday?: {
        day: string;
        earned: number;
    };
}
declare const User: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser> & IUser & Required<{
    _id: unknown;
}>, any>;
export default User;
