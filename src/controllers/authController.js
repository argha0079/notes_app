import authService from "../services/authService.js";

export async function getCurrentUser(req, res) {
    try {
        const userId = req.userId;
        const user = await authService.getUserById(userId);
        return res.status(200).json({
            data: { id: user.id, username: user.username, email: user.email },
            success: true,
            message: "Current user fetched successfully",
            err: {}
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            data: {},
            success: false,
            message: "not able to fetch current user",
            err: error
        });
    }
}

export async function registerUser(req, res) {
    try {
        const { username, email, password } = req.body;
        if (!username || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }
        const newUser = await authService.registerUser({ username, email, password });
        return res.status(201).json({
            data: newUser,
            success: true,
            message: "User registered successfully",
            err: {}
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            data: {},
            success: false,
            message: "not able to register a user",
            err: error
        });
    }
}

export async function refresh(req, res) {
    try {
        const rawRefreshToken = req.cookies?.refreshToken;
        if (!rawRefreshToken) {
            return res.status(400).json({ message: "Refresh token is required" });
        }
        const tokens = await authService.refresh(rawRefreshToken);
        res.cookie(
            "refreshToken",
            tokens.refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        }); // 7 days

        res.cookie(
            "accessToken",
            tokens.accessToken, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/",
            maxAge: 15 * 60 * 1000
        }); // 15 minutes

        return res.status(200).json({
            data: {},
            success: true,
            message: "Tokens refreshed successfully",
            err: {}
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            data: {},
            success: false,
            message: "not able to refresh a user",
            err: error
        });
    }
}

export async function loginUser(req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const existingUser = await authService.loginUser({ email, password });

        res.cookie(
            "refreshToken",
            existingUser.refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/",
            maxAge: 7 * 24 * 60 * 60 * 1000
        }); // 7 days

        res.cookie(
            "accessToken",
            existingUser.accessToken, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/",
            maxAge: 15 * 60 * 1000
        }); // 15 minutes

        return res.status(200).json({
            data: {},
            success: true,
            message: "User logged in successfully",
            err: {}
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            data: {},
            success: false,
            message: "not able to login a user",
            err: error
        });
    }
}

export async function logoutUser(req, res) {
    try {
        const refreshToken = req.cookies?.refreshToken;
        if (refreshToken) {
            await authService.logout(refreshToken);
        }

        res.clearCookie("refreshToken", { path: "/" });
        res.clearCookie("accessToken", { path: "/" });

        return res.status(200).json({
            data: {},
            success: true,
            message: "User logged out successfully",
            err: {}
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            data: {},
            success: false,
            message: "not able to logout a user",
            err: error
        });
    }
}