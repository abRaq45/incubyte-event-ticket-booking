import express from "express";

import {
    create,
    getAll,
    update,
    remove
} from "../controllers/eventController.js";

import {
    authenticate,
    authorizeAdmin
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authenticate, getAll);

router.post("/", authenticate, authorizeAdmin, create);

router.put("/:id", authenticate, authorizeAdmin, update);

router.delete("/:id", authenticate, authorizeAdmin, remove);

export default router;