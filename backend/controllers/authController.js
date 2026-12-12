import {
    registerUser,
    loginUser
} from "../services/authService.js";

export async function register(req, res) {

    try {
        const user = await registerUser(req.body);

        return res.status(201).json({
            message: "User registered successfully",
            user: user
        });

    } catch (error) {

        if (
            error.message === "Email already registered" ||
            error.code === 11000
        ) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        return res.status(400).json({
            message: error.message
        });
    }
}

export async function login(req, res) {

    try {
        const result = await loginUser(req.body);

        return res.status(200).json({
            message: "Login successful",
            token: result.token,
            user: result.user
        });

    } catch (error) {


        if (error.message === "Email and password are required") {
            return res.status(400).json({
                message: error.message
            });
        }

        if (error.message === "Invalid credentials") {
            return res.status(401).json({
                message: "Invalid credentials"
            });
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}