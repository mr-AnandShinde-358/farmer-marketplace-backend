import { Response,Request } from "express";
import { catchAsync } from "../utils/catchAsync";
import { ApiResponse } from "../utils/ApiResponse";
import * as notificationService from "../services/notification.services"


// GET /api/notifications

export const getMyNotifications = catchAsync(
    async(req:Request,res:Response)=>{
        const page = Number(req.query.page) ||1;
        const limit = Number(req.query.limit)||20;

        const notifications = await notificationService.getMyNotifications(
            req.user!._id.toString(),
            page,
            limit
        )

        res.json(
            new ApiResponse(
                200,
                notifications,
                "Notifications fetched"
            )
        )
    }
);


//PATCH /api/notifications/read-all

export const markAllAsRead = catchAsync(
    async(req:Request,res:Response)=>{
        await notificationService.markAllRead(req.user!._id.toString());

        res.json(
            new ApiResponse(200,null,"All marked as read")
        )
    }
)

// GET /api/notifications/unread-count 

export const getUnreadCount = catchAsync(
    async(req:Request,res:Response)=>{
        const count = await notificationService.getUnreadCount(req.user!._id.toString())

        res.json(
            new ApiResponse(200,{count},"Unread count fetched")
        )
    }
)