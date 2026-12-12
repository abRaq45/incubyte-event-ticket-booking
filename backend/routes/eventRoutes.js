import express from "express";

import {
    create,
    getAll,
    update,
    remove,
    increaseSeats
} from "../controllers/eventController.js";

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


export default router;