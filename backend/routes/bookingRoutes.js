import express from "express";

import {
    create,
    getMyBookings,
    cancel
} from "../controllers/bookingController.js";

import {
    authenticate
} from "../middleware/authMiddleware.js";


const router = express.Router();


router.post("/", authenticate, create);

router.get("/my", authenticate, getMyBookings);

router.get("/me", authenticate, getMyBookings);

router.patch("/:id/cancel", authenticate, cancel);

router.post("/:id/cancel", authenticate, cancel);


export default router;