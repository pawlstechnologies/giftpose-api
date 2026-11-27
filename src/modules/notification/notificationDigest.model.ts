import mongoose, { Schema } from 'mongoose';

const NotificationDigestQueueSchema = new Schema({
    deviceId: { type: String, required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    firebaseToken: { type: String, default: null },
    itemId: { type: String, required: true },
    itemName: { type: String, required: true },
    itemDescription: { type: String, default: '' },
    distanceInMiles: { type: Number, default: 0 },
    frequency: {
        type: String,
        enum: ['hourly', '6_hourly', '12_hourly', 'daily'],
        required: true,
        index: true
    },
    processed: { type: Boolean, default: false, index: true },
}, { timestamps: true });

export default mongoose.model('NotificationDigestQueue', NotificationDigestQueueSchema);
