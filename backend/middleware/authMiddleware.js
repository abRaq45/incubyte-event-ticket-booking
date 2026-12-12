import jwt from "jsonwebtoken";

export function authenticate(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication token is required"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        if (
            typeof decoded.userId !== "string" ||
            !decoded.userId ||
            !["USER", "ADMIN"].includes(decoded.role)
        ) {
            return res.status(401).json({
                message: "Invalid token"
            });
        }

        req.user = {
            userId: decoded.userId,
            role: decoded.role
        };

        return next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

export function authorizeAdmin(req, res, next) {

    if (!req.user) {
        return res.status(401).json({
            message: "Authentication is required"
        });
    }

    if (req.user.role !== "ADMIN") {
        return res.status(403).json({
            message: "Admin access is required"
        });
    }

    return next();
}