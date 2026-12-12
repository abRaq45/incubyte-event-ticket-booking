import { registerUser } from "../services/authService.js";

export async function register(req, res) {
    try {
        const user = await registerUser(req.body);

        return res.status(201).json({
            message: "User registered successfully",
            user: user
        });

    } catch (error) {
        if (error.message === "Email already registered" ||
            error.code === 11000) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        return res.status(400).json({
            message: error.message
        });
    }
}