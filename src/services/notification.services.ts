import mongoose, { Mongoose } from "mongoose";
import { Notification,NotificationType } from "../models/notification.model";
import { title } from "process";


// Notification templates;

const templates = {
    [NotificationType.NEW_ORDER]:(productName:string)=>({
        title:"🛒 New order arrived!",
        message:`A new order has arrived for ${productName} `
    }),

    [NotificationType.ORDER_ACCEPTED]:(farmerName:string)=>({
        title:'✅ Order accepted!',
        message:`${farmerName} has accepted your order`
        
    }),

    [NotificationType.ORDER_REJECTED]:(farmerName:string)=>({
 title: "❌ Order was rejected",
    message: `${farmerName} rejected your order`,
    }),
    [NotificationType.ORDER_COMPLETED]: (productName: string) => ({
    title: "🎉 Order Complete!",
    message: `The order of ${productName} was successfully completed.`,
  }),
  [NotificationType.ORDER_CANCELLED]: (buyerName: string) => ({
    title: "🚫 Order cancelled",
    message: `${buyerName} cancelled the order`,
  }),
};

// Create notification

export const  createNotification = async(
    recipientId:string,
    type:NotificationType,
    templateParam:string,
    data?:{
        orderId?:string;
        productId?:string;
    }
)=>{
    const {title,message} = templates[type](templateParam);

    return await Notification.create({
        recipient:new mongoose.Types.ObjectId(recipientId),
        type,
        title,
        message,
        data,
    })
}

// Get my notifications

export const getMyNotifications = async (
    userId:string,
    page:number=1,
    limit:number=20
)=>{
    const aggregate = Notification.aggregate([
        {
            $match:{
                recipient:new mongoose.Types.ObjectId(userId)
            }
        },
        {
            $sort:{
                createdAt:-1
            }
        },
        {
            $project:{
                type:1,
                title:1,
                message:1,
                data:1,
                isRead:1,
                createdAt:1
            }
        }
    ])

    return await Notification.aggregatePaginate(aggregate,{
        page,
        limit
    })
}


// Mark as read 

export const markAllRead = async(userId:string) =>{
    return await Notification.updateMany(
        {
            recipient:new mongoose.Types.ObjectId(userId),
            isRead:false,
        },
        {
            $set:{
                isRead:true
            }
        }
    )
}


//Unread count 

export const getUnreadCount = async (userId:string)=>{
    return await Notification.countDocuments({
        recipient:new mongoose.Types.ObjectId(userId),
        isRead:false
    })
}