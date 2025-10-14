import mongoose from "mongoose";
const TwoFactorAuthenticationSchema = mongoose.Schema(
    {
        token: { type: String, require: true },
        code: { type: Number, require: true },
    },
    { timestamps: true }
);

export default mongoose.model("TwoFactorAuthentication", TwoFactorAuthenticationSchema);
