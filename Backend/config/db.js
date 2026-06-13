import mongoose from "mongoose";

const connectDB = async() => {
    try {
        mongoose.connection.on('connected', () => {
            console.log("Database Connected Successfully");
        });

        mongoose.connection.on('error', (err) => {
            console.error(`Database Connection Failed : ${err}`);
        });
        
        await mongoose.connect(process.env.MONGODB_URL);
    } catch (err) {
        console.error(`Internal Connection Failed : ${err}`);
        process.exit(1);
    }
}

export default connectDB;