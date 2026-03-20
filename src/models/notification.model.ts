import mongoose from "mongoose";
import type { Document, Model, Schema } from "mongoose";
import mongooseAggregatePaginate from "mongoose-aggregate-paginate-v2";

export enum NotificationType {
    NEW_ORDER = "NEW_ORDER",
    ORDER_ACCEPTED = "ORDER_ACCEPTED",
    ORDER_REJECTED = "ORDER_REJECTED",
    ORDER_COMPLETED = "ORDER_COMPLETED",
    ORDER_CANCELLED = "ORDER_CANCELLED"
}

export interface INotification extends Document {
    recipient: mongoose.Types.ObjectId; // kisko bheja
    type: NotificationType;
    title: string;
    message: string;
    data?: {
        orderId?: string;
        productId?: string;
    };
    isRead: boolean;
    createdAt: Date;
}


export interface INotificationModel extends Model<INotification> {
    aggregatePaginate: any;
}

const notificationSchema: Schema<INotification> = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        type: {
            type: String,
            enum: Object.values(NotificationType),
            required: true
        },
        title: {
            type: String,
            required: true
        },
        message: { type: String, required: true },
        data: {
            orderId: { type: String },
            productId: { type: String },
        },
        isRead: { type: Boolean, default: false },
    }, {
    timestamps: true
}
)

notificationSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 30 } // 30 din baad auto delete
);

notificationSchema.plugin(mongooseAggregatePaginate);

export const Notification = (
    mongoose.models.Notification || 
    mongoose.model<INotification,INotificationModel>(
        "Notification",
        notificationSchema
    )
) as INotificationModel