import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/envConfig.js";

export function requireAuth(req, res, next) {
    const token = req.cookies?.accessToken;
    if(!token) {
        return res.status(401).json( {
            message: "Access token is missing",
            success: false,
            data: {},
        })
    }
    try {
        const payload = jwt.verify(token, JWT_SECRET);
        if (
            typeof payload !== "object" ||
            payload === null ||
            !Number.isInteger(payload.userId) ||
            payload.userId <= 0
        ) {
            return res.status(401).json( {
                message: "Invalid access token",
                success: false,
                data: {},
            })
        }
        req.userId = payload.userId;
        next();
    } catch (error) {
        return res.status(401).json( {
            message: "Invalid access token",
            success: false,
            data: {},
        })
    }
}