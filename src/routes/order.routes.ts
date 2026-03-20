import {Router} from "express"
import * as orderController from "../controllers/order.controller"
import { isAuthenticated } from "../middleware/auth.middleware"
import { authorizeRoles } from "../middleware/authorizeRoles.middleware"
import { UserRole } from "../models/user.model"

const router = Router();
// Admin only — PEHLE
router.get(
    "/all",
    isAuthenticated,
    authorizeRoles(UserRole.ADMIN),
    orderController.getAllOrders
)

// BUYER+FARMER — BAAD MEIN
router.get("/my", isAuthenticated, orderController.getMyOrders)
router.get("/:id", isAuthenticated, orderController.getOrder)
router.patch("/:id/status", isAuthenticated, orderController.updateOrderStatus)

// Buyer only
router.post("/create/", isAuthenticated, authorizeRoles(UserRole.BUYER), orderController.createOrder)

export default router;