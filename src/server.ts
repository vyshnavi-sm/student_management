import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import { connectDB } from "./config/db";  

const PORT = process.env.PORT || 4000;

const startServer = async () => {
    try {
        await connectDB(); 
        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Error starting server:", error);
        process.exit(1);
    }
};

startServer();
