import bcrypt from "bcryptjs";
import { Schema, Document, model, models } from "mongoose";

export interface IUser extends Document {
	name?: string;
	email: string;
	password?: string;
	avatar?: string;
	role?: string;
	hasCompletedProfile?: boolean;
}

const UserSchema = new Schema<IUser>(
	{
		name: {
			type: String,
			default: "", // Default to empty string to allow OAuth accounts with no public name to register
		},
		email: {
			type: String,
			required: [true, "Email is required"],
			unique: true, // Note: unique is a boolean in Mongoose indexing, not a validation message array
		},
		password: { type: String, default: "" },
		avatar: {
			type: String,
			default: "",
		},
		role: {
			type: String,
			default: "candidate",
		},
		hasCompletedProfile: {
			type: Boolean,
			default: false,
		},
	},
	{ timestamps: true }
);

// password encryption with bcryptjs (must be defined before compiling the model)
UserSchema.pre("save", async function (next) {
	if (this.isModified("password")) {
		const salt = await bcrypt.genSalt(10);
		if (this.password)
			this.password = await bcrypt.hash(this.password, salt);
	}
	next();
});

export const User = models.User || model<IUser>("User", UserSchema);
