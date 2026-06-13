import jwt from "jsonwebtoken";

const userAuth = async (req, res, next) => {
    try {
        const { token } = req.cookies;

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Not Authorized, Login Again"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

        if (!decoded.id) {
            return res.status(401).json({
                success: false,
                message: "Invalid token"
            });
        }

        req.user = {
            userId: decoded.id
        }

        next();
    } catch (err) {
        console.error(err);
        return res.status(401).json({
            success: false,
            message: "Something went wrong!" 
        });
    }
}

export default userAuth;