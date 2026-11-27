import cron from 'node-cron';
import NotificationDigestQueue from './notificationDigest.model';
import { sendBulkPushNotification } from '../../utils/push';

export class NotificationDigestService {
    static async queueDigestItem(params: {
        deviceId: string;
        userId?: any;
        firebaseToken?: string | null;
        itemId: string;
        itemName: string;
        itemDescription?: string;
        distanceInMiles?: number;
        frequency: 'hourly' | '6_hourly' | '12_hourly' | 'daily';
    }) {
        try {
            await NotificationDigestQueue.create({
                deviceId: params.deviceId,
                userId: params.userId,
                firebaseToken: params.firebaseToken || null,
                itemId: params.itemId,
                itemName: params.itemName,
                itemDescription: params.itemDescription || '',
                distanceInMiles: params.distanceInMiles || 0,
                frequency: params.frequency,
                processed: false
            });
        } catch (error: any) {
            console.error('Error queuing notification digest item:', error?.message || error);
        }
    }

    static async processDigestForFrequency(frequency: 'hourly' | '6_hourly' | '12_hourly' | 'daily') {
        try {
            const pending = await NotificationDigestQueue.find({
                frequency,
                processed: false
            }).sort({ createdAt: 1 }).lean();

            if (!pending.length) {
                return;
            }

            console.log(`[DIGEST] Processing ${pending.length} pending items for '${frequency}' frequency`);

            // Group by deviceId
            const byDevice = new Map<string, typeof pending>();
            for (const item of pending) {
                const list = byDevice.get(item.deviceId) || [];
                list.push(item);
                byDevice.set(item.deviceId, list);
            }

            for (const [deviceId, items] of byDevice.entries()) {
                const token = items[0]?.firebaseToken;
                if (!token) continue;

                const frequencyLabel =
                    frequency === 'hourly'
                        ? 'Hourly'
                        : frequency === '6_hourly'
                            ? '6-Hourly'
                            : frequency === '12_hourly'
                                ? '12-Hourly'
                                : 'Daily';

                // Deliver all notifications in the interval set so the user sees every item
                for (let idx = 0; idx < items.length; idx++) {
                    const item = items[idx];
                    const itemTitle = items.length > 1
                        ? `[${frequencyLabel} Alert ${idx + 1}/${items.length}] ${item.itemName} 📍`
                        : `${item.itemName} near you 📍`;
                    const itemBody = item.itemDescription
                        ? `${item.itemDescription}`.trim()
                        : `${item.itemName} is available near you`;

                    try {
                        await sendBulkPushNotification([token], itemTitle, itemBody, {
                            id: String(item.itemId),
                            itemId: String(item.itemId),
                            type: 'New_Item_Alert',
                            frequency,
                            intervalTotal: String(items.length),
                            intervalIndex: String(idx + 1),
                        });
                    } catch (pushErr: any) {
                        console.error(`[DIGEST] Push failed for item ${item.itemId}:`, pushErr?.message || pushErr);
                    }
                }
            }

            // Mark all processed
            const ids = pending.map((p) => p._id);
            await NotificationDigestQueue.updateMany(
                { _id: { $in: ids } },
                { $set: { processed: true } }
            );

            console.log(`[DIGEST] Successfully processed ${pending.length} digest notifications for '${frequency}'`);
        } catch (err: any) {
            console.error(`[DIGEST] Error processing digest for ${frequency}:`, err?.message || err);
        }
    }

    static startCron() {
        // Run every hour at minute 5 to process digests
        cron.schedule('5 * * * *', async () => {
            const now = new Date();
            const hour = now.getUTCHours();
            console.log(`[DIGEST CRON] Running digest check at UTC hour ${hour}...`);

            // Always process hourly
            await NotificationDigestService.processDigestForFrequency('hourly');

            // 6-hourly (0, 6, 12, 18 UTC)
            if (hour % 6 === 0) {
                await NotificationDigestService.processDigestForFrequency('6_hourly');
            }

            // 12-hourly (0, 12 UTC)
            if (hour % 12 === 0) {
                await NotificationDigestService.processDigestForFrequency('12_hourly');
            }

            // Daily at 9:00 AM UTC
            if (hour === 9) {
                await NotificationDigestService.processDigestForFrequency('daily');
            }
        });

        console.log('🟢 Notification Digest cron started (runs hourly)');
    }
}
