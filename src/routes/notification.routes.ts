import { Router } from "express";
import * as notificationController from "../controllers/notification.controller"
import { isAuthenticated } from "../middleware/auth.middleware";

const router = Router();

router.get("/",isAuthenticated,notificationController.getMyNotifications)

router.get("/unread-count",isAuthenticated,notificationController.getUnreadCount);

router.patch("/read-all",isAuthenticated,notificationController.markAllAsRead)

export default router
