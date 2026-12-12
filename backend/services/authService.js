import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { validateRegistration } from "../utils/validateRegistration.js";

export async function registerUser(userData) {

    const validation = validateRegistration(userData);

    if (!validation.valid) {
        throw new Error(validation.errors.join(", "));
    }

    const email = userData.email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });

    if (existingUser) {
        throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(userData.password, 10);

    const user = await User.create({
        name: userData.name.trim(),
        email: email,
        password: hashedPassword,
        role: "USER"
    });

    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
}