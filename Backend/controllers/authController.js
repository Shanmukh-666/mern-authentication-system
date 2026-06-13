import userModel from "../models/UserModel.js"
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import "dotenv/config";
import transporter from "../config/nodemailer.js";

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Missing credentials"
            });
        }

        const isExist = await userModel.findOne({email});
        
        if (isExist) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        const hashpassword = await bcrypt.hash(password, 10);

        const user = new userModel({
            name: name,
            email: email,
            password: hashpassword
        });

        await user.save();

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "7d"}
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        const mailContent = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: `Welcome ${user.name}`,
            text: `Welcome to this website. Your account has been created with email id: ${user.email}`
        };

        const result = await transporter.sendMail(mailContent);

        return res.status(201).json({
            success: true,
            message: "User created Successfully"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Something Went Wrong!"
        });
    }
}

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).status({
                success: false,
                message: "Missing Credentials"
            });    
        }

        const user = await userModel.findOne({ email });

        if (!user) {
            return res.status(409).json({
                success: false,
                message: "User does not Exists"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid Credentials"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "7d"}
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.status(200).json({
            success: true,
            message: "User logged in Successfully"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Something went wrong!" 
        });
    }
}

export const logout = async (req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
        });

        return res.status(200).json({
            success: true,
            message: "User logged out successfully"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Something went wrong!" 
        });
    }
}

export const sendVerifyOtp = async (req, res) => {
    try {
        const { userId } = req.user;

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (user.isAccountVerified) {
            return res.status(200).json({
                success: true,
                message: "Account already verified"
            });
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        
        user.verifyOtp = otp;
        user.verifyOtpExpireAt = Date.now() + 24 + 60 * 60 * 1000;

        await user.save();

        const mailContent = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: "Account Verification OTP",
            text: `Your OTP is ${otp}. Verify your account using this OTP`
        }

        await transporter.sendMail(mailContent);

        return res.status(200).json({
            success: true,
            message: "Verification OTP send to email" 
        });
        
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Something went wrong!" 
        });
    }
}

export const verifyEmail = async (req, res) => {
    try {
        const { userId } = req.user;
        const { otp } = req.body;

        if (!userId || !otp) {
            return res.status(400).json({
                success: false,
                message: "Missing credentials"
            });
        }

        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User does not Exists"
            });
        }

        if (user.verifyOtp === '' || user.verifyOtp !== otp) {
            return res.status(400).json({
                success: false,
                message: "Incorrect OTP"
            });
        }

        if (user.verifyOtpExpireAt < Date.now()) {
            return res.status(400).json({
                success: false,
                message: "OTP expired"
            });
        }

        user.verifyOtp = '';
        user.isAccountVerified = true;
        user.verifyOtpExpireAt = 0;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Account verified successfully"
        });
    
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Something went wrong!" 
        });
    }
}

export const isAuthenticated = async (req, res) => {
    try {
        return res.status(200).json({
            success: true,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Something went wrong!" 
        });
    }
}

export const sendResetOtp = async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is Required"
            });
        }

        const user = await userModel.findOne({email});
        
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const otp = String(Math.floor(100000 + Math.random() * 900000));
        
        user.resetOtp = otp;
        user.resetOtpExpireAt = Date.now() + 15 * 60 * 1000;

        await user.save();

        const mailContent = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: 'Password Reset OTP',
            text: `Your OTP for resetting your password is ${otp}. Use this OTP to proceed with resetting your password.`
        }

        await transporter.sendMail(mailContent);

        return res.status(200).json({
            success: true,
            message: "Password Reset OTP sent to you mail"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Something went wrong!" 
        });
    }
}

export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Missing credentials"
            });
        }

        const user = await userModel.findOne({email});

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User does not Exists"
            });
        }

        if (user.resetOtp !== otp || user.resetOtp === '') {
            return res.status(400).json({
                success: false,
                message: "Incorrect OTP"
            });
        }

        if (user.resetOtpExpireAt < Date.now()) {
            return res.status(400).json({
                success: false,
                message: "OTP expired"
            });
        }
        
        const hashpassword = await bcrypt.hash(newPassword, 10);
        
        user.password = hashpassword;
        user.resetOtp = '';
        user.resetOtpExpireAt = 0;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password has been reset successfully"
        });

    } catch (err) {
        console.error(err);
        return res.status(500).json({
            success: false,
            message: "Something went wrong!" 
        });
    }
}