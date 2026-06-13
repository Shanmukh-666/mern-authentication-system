import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import authRouter from "./routes/authRoute.js";
import userRouter from "./routes/userRoute.js";            

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

connectDB(); 

const allowedOrigins = ['http://localhost:5173'];

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: allowedOrigins, credentials: true }));

app.get("/", (req, res) => {
    res.send("API working");
});

app.use("/api/auth", authRouter);
app.use("/api/user", userRouter);


app.listen(PORT, () => {
    console.log(`Server started at port no : ${PORT}`);
});