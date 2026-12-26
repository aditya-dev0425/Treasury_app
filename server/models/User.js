import mongoose from "mongoose";

// Regex from CONTEXT.md: matches [name][student_number]@akgec.ac.in
const akgecEmailRegex = /^[a-zA-Z]+[0-9]+@akgec\.ac\.in$/i;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "College email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        akgecEmailRegex,
        "Please use a valid AKGEC email (e.g., name123456@akgec.ac.in)",
      ],
    },
    passwordHash: {
      type: String,
      required: [true, "Password is required"],
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    otpHash: {
      type: String,
      default: null,
    },
    otpExpiresAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;