import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";


const app = express();


app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {

    res.status(200).json({
        message: "Event Ticket Booking API is running"
    });
});


app.use("/api/auth", authRoutes);

app.use("/api/events", eventRoutes);

app.use("/api/bookings", bookingRoutes);


export default app;