import { Request, Response, NextFunction } from "express";
import { LocationService } from "./location.service";
import ApiError from "../../utils/ApiError";

const locationService = new LocationService();

export const fetchPostcodeLocation = async (req: Request, res: Response) => {
  const locationService = new LocationService();
  const { firebaseToken, postcode, deviceId, miles, notificationFrequency } = req.body;

  if (!postcode?.trim()) {
    return res.status(400).json({ message: 'Postcode is required' });
  }

  if (!deviceId?.trim()) {
    return res.status(400).json({ message: 'Device ID is required' });
  }

  if (!miles || miles <= 0) {
    return res.status(400).json({ message: 'Miles Travel is required' });
  }

  try {
    const locationData = await locationService.getLocationByPostcode(
      firebaseToken,
      postcode,
      deviceId,
      Number(miles),
      notificationFrequency
    );

    // res.status(201).json(locationData);
    res.status(201).json({
      status: true,
      message: 'Locations created successfully',
      data: locationData
    });


  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Internal server error'
    });
  }
};

export const updateNotificationFrequency = async (req: Request, res: Response) => {
  const { deviceId, frequency } = req.body;

  if (!deviceId?.trim()) {
    return res.status(400).json({ message: 'Device ID is required' });
  }

  if (!frequency?.trim()) {
    return res.status(400).json({ message: 'Frequency is required' });
  }

  try {
    const updated = await locationService.updateNotificationFrequency(deviceId, frequency);
    res.status(200).json({
      status: true,
      message: 'Notification frequency updated successfully',
      data: updated
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Internal server error'
    });
  }
};

export const updateFcmToken = async (req: Request, res: Response) => {
  const { deviceId, firebaseToken } = req.body;

  if (!deviceId?.trim()) {
    return res.status(400).json({ message: 'Device ID is required' });
  }

  if (!firebaseToken?.trim()) {
    return res.status(400).json({ message: 'Firebase Token is required' });
  }

  try {
    const updated = await locationService.updateFcmToken(deviceId, firebaseToken);
    res.status(200).json({
      status: true,
      message: 'FCM token updated successfully',
      data: updated
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      message: error.message || 'Internal server error'
    });
  }
};


export const getDistance = async (req: Request, res: Response) => {
  const { from, to } = req.body;

  if (!from || !to) {
    return res.status(400).json({ message: 'Both "from" and "to" locations are required' });
  }

  try {
    const distance = await new LocationService().calculateDistance(from, to);

    res.json({ distanceInMiles: distance });
  } catch (error) {
    console.error(error);

    // ✅ Proper ApiError handling
    if (error instanceof ApiError) {
      return res.status(error.statusCode).json({
        message: error.message
      });
    }

    res.status(500).json({ message: 'Internal server error' });
  }
};

export const getLocationByDeviceId = async (req: Request, res: Response) => {
  const { deviceId } = req.params as { deviceId: string };

  if (!deviceId?.trim()) {
    return res.status(400).json({ message: 'Device ID is required' });
  }

  try {
    const location = await locationService.getLocationByDeviceId(deviceId);
    res.status(200).json({
      status: true,
      message: 'Location fetched successfully',
      data: location
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: false,
      message: error.message || 'Failed to fetch location'
    });
  }
};


export const listAllLocation = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const locations = await locationService.fetchAllLocation();

    res.status(200).json({
      success: true,
      message: "Locations fetched successfully",
      data: locations,
    });

  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to fetch items'
    });
  }
};

export const deleteLocationByDeviceId = async (req: Request, res: Response) => {
  const { deviceId } = req.body;

  if (!deviceId?.trim()) {
    return res.status(400).json({ message: 'Device ID is required' });
  }

  try {
    const result = await locationService.deleteLocationByDeviceId(deviceId);
    res.status(200).json({
      status: true,
      message: 'Location deleted successfully',
      data: result
    });
  } catch (error: any) {
    res.status(error.statusCode || 500).json({
      status: false,
      message: error.message || 'Failed to delete location'
    });
  }
};



