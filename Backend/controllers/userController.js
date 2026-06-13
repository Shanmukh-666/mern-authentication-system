import userModel from "../models/UserModel.js";

export const getUserData = async (req, res) => {
    try {
        const { userId } = req.user;

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User doesn't Exist"
            });
        }

        res.json({
            success: true,
            userData: {
                name: user.name,
                isAccountVerified: user.isAccountVerified
            }
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Something went wrong!" 
        });
    }
}