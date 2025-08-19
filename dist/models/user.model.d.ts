import mongoose, { Document } from "mongoose";
export interface IUser extends Document {
    googleId: string;
    name: string;
    email: string;
    avatar?: string;
}
declare const User: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
export default User;
//# sourceMappingURL=user.model.d.ts.map