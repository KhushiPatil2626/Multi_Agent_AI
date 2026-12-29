import express from "express"
import { agent } from "../controllers/agent.controller.js";
import multer from "../config/multer.js";
const router = express.Router();
router.post("/chat", multer.fields([
    { name: "file", maxCount: 1 },
    { name: "images", maxCount: 5 },
]), agent);

export default router;