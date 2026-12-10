import mongoose, { Document } from "mongoose";
import { IUser } from "./userModel";
export interface IChat extends Document {
    roomType: string;
    photo: string;
    members: {
        user: mongoose.Types.ObjectId | IUser;
        admin: boolean;
        accepted: boolean;
        lastReadAt?: Date;
    }[];
    idemKey: string;
    groupRequestId?: any;
    groupTitle?: string;
    groupImage?: string;
    lastMessage: {
        content: string;
        sender: IUser;
        played: boolean;
        createdAt: Date;
    };
    last_modified: string;
    status: string;
    dissolvedAt?: Date;
    dissolvedBy?: mongoose.Types.ObjectId;
    dissolveReason?: string;
}
declare const Chat: mongoose.Model<IChat, {}, {}, {}, mongoose.Document<unknown, {}, IChat> & IChat & Required<{
    _id: unknown;
}>, any>;
export default Chat;
