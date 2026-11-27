import { Schema, model, HydratedDocument } from "mongoose";
import { LocationInterface } from "./location.types";

export type LocationModel = HydratedDocument<LocationInterface>;

const locationSchema = new Schema<LocationModel>(
    {
        firebaseToken: { type: String, required: false, default: null },
        deviceId: { type: String, required: true, unique: true, trim: true },
        postCode: { type: String, required: true, trim: true },
        adEnabled: { type: Boolean, default: true }, // ads are enabled by default
        isPremium: { type: Boolean, default: false },
        notificationFrequency: {
            type: String,
            enum: ['instant', 'hourly', '6_hourly', '12_hourly', 'daily'],
            default: 'instant'
        },
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },

        subscriptionId: {
            type: String,
            ref: "Subscription",
        },
        subscription: {
            type: Schema.Types.ObjectId,
            ref: "Subscription",
        }, 
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },   

        location: {
            type: {
                type: String,
                enum: ['Point'],
                default: 'Point'
            },
            coordinates: {
                type: [Number], // [lng, lat]
                required: true
            }
        },
        city: { type: String, required: true },
        address: { type: String },
        miles: { type: Number, required: true }
    },
     { timestamps: true },
    
   
);
locationSchema.index({ location: '2dsphere' });
export default model<LocationModel>("Location", locationSchema);

// const LocationModel = model<LocationInterface & Document>(
//     'Location',
//     locationSchema
// );

// export default LocationModel;