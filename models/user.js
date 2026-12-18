const { randomBytes, scryptSync } = require("crypto");
const { Schema, model } = require("mongoose");
const { createTokenForUser } = require("../services/authentication");

const userSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    salt: {
      type: String,
    },
    password: {
      type: String,
      required: true,
    },
    profilePicture: {
      type: String,
      default: "/images/default.jpg",
    },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  { timestamps: true }
);

userSchema.pre("save", function () {
  if (!this.isModified("password")) return;

  const salt = randomBytes(16).toString("hex");
  const hashedPassword = scryptSync(this.password, salt, 64).toString("hex");

  this.salt = salt;
  this.password = hashedPassword;
});

/** Verify user credentials and return a signed JWT for the matched user. */
userSchema.static("matchPasswordAndReturnToken", async function (email, password) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  const user = await this.findOne({ email: normalizedEmail });
  if (!user) throw new Error("User not found!");

  const salt = user.salt;
  const hashedPassword = user.password;
  const userProvidedHash = scryptSync(String(password || ""), salt, 64).toString("hex");

  if (hashedPassword !== userProvidedHash) {
    throw new Error("Incorrect Password!");
  }

  const token = createTokenForUser(user);
  return token;
});

const User = model("user", userSchema);

module.exports = User;