import express from "express";
import { getDevelopers } from "../controllers/userController.js";
import { protect } from "../middleware/auth.js";
import { authorize } from "../middleware/role.js";

const router = express.Router();

router.use(protect);

router.get("/developers", authorize("admin"), getDevelopers);

export default router;