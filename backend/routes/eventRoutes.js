import express from "express";

import {
    create,
    getAll,
    update,
    remove,
    increaseSeats
} from "../controllers/eventController.js";

import {
    create as createBooking
} from "../controllers/bookingController.js";

import {
    authenticate,
    authorizeAdmin
} from "../middleware/authMiddleware.js";


const router = express.Router();


router.get(
    "/",
    authenticate,
    getAll
);

router.get(
    "/search",
    authenticate,
    getAll
);

router.post(
    "/",
    authenticate,
    authorizeAdmin,
    create
);

router.put(
    "/:id",
    authenticate,
    authorizeAdmin,
    update
);

router.delete(
    "/:id",
    authenticate,
    authorizeAdmin,
    remove
);

router.patch(
    "/:id/seats",
    authenticate,
    authorizeAdmin,
    increaseSeats
);

router.post(
    "/:id/add-seats",
    authenticate,
    authorizeAdmin,
    increaseSeats
);

router.post(
    "/:id/book",
    authenticate,
    createBooking
);


export default router;