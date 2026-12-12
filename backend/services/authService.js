import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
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

export async function loginUser(userData) {

    if (
        typeof userData?.email !== "string" ||
        typeof userData?.password !== "string" ||
        !userData.email.trim() ||
        !userData.password
    ) {
        throw new Error("Email and password are required");
    }

    const email = userData.email.trim().toLowerCase();

    const user = await User.findOne({ email });

    if (!user) {
        throw new Error("Invalid credentials");
    }

    const isPasswordValid = await bcrypt.compare(
        userData.password,
        user.password
    );

    if (!isPasswordValid) {
        throw new Error("Invalid credentials");
    }

    const token = jwt.sign(
        {
            userId: user._id.toString(),
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "24h",
            algorithm: "HS256"
        }
    );

    return {
        token: token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
}