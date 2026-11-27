import { Router } from "express";

import { deleteLocationByDeviceId, fetchPostcodeLocation, getDistance, listAllLocation, getLocationByDeviceId, updateFcmToken, updateNotificationFrequency } from "./location.controller";

const router = Router();

router.post('/register', fetchPostcodeLocation);
router.put('/notification-frequency', updateNotificationFrequency);
router.patch('/notification-frequency', updateNotificationFrequency);
router.put('/fcm-token', updateFcmToken);
router.post('/distance', getDistance);
router.get('/device/:deviceId', getLocationByDeviceId);
router.get("/all", listAllLocation);
router.delete("/delete", deleteLocationByDeviceId);


export default router;