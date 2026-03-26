import messaging from '@react-native-firebase/messaging';
import { Alert, Platform } from 'react-native';
import { firestore } from '../config/firebase';

export type AppNotification = {
    id: string;
    user_id: string;
    type: 'offer_submitted' | 'offer_selected' | 'general';
    title: string;
    body: string;
    data?: Record<string, string>;
    read: boolean;
    created_at: Date;
};

const parseAppNotification = (doc: any): AppNotification => ({
    id: doc.id,
    ...doc.data(),
    created_at: doc.data().created_at?.toDate?.() || new Date(),
}) as AppNotification;

// Request notification permissions
export const requestNotificationPermission = async (): Promise<boolean> => {
    try {
        const authStatus = await messaging().requestPermission();
        const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (enabled) {
            console.log('Notification permission granted:', authStatus);
            return true;
        } else {
            console.log('Notification permission denied');
            return false;
        }
    } catch (error) {
        console.error('Error requesting notification permission:', error);
        return false;
    }
};

// Get FCM token for the device
export const getFCMToken = async (): Promise<string | null> => {
    try {
        const token = await messaging().getToken();
        console.log('FCM Token:', token);
        return token;
    } catch (error) {
        console.error('Error getting FCM token:', error);
        return null;
    }
};

// Handle foreground messages
export const setupForegroundMessageHandler = () => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
        console.log('Foreground message received:', remoteMessage);

        if (remoteMessage.notification) {
            // Show local notification
            Alert.alert(
                remoteMessage.notification.title || 'AgriSphere',
                remoteMessage.notification.body || 'You have a new notification',
            );
        }
    });

    return unsubscribe;
};

// Handle background messages (when app is closed)
export const setupBackgroundMessageHandler = () => {
    messaging().setBackgroundMessageHandler(async remoteMessage => {
        console.log('Background message handled!', remoteMessage);
        // FCM automatically displays notifications when the app is in the background
    });
};

// Handle notification when app is opened from notification
export const setupNotificationOpenedHandler = (
    onNotificationOpened?: (title?: string, body?: string, data?: any) => void,
) => {
    messaging().onNotificationOpenedApp(remoteMessage => {
        console.log('Notification opened from background state:', remoteMessage);
        if (remoteMessage.notification && onNotificationOpened) {
            onNotificationOpened(
                remoteMessage.notification.title,
                remoteMessage.notification.body,
                remoteMessage.data,
            );
        }
    });

    // Check if app was opened from a notification when it was completely closed
    messaging()
        .getInitialNotification()
        .then(remoteMessage => {
            if (remoteMessage && onNotificationOpened) {
                console.log('App opened from notification (closed state):', remoteMessage);
                onNotificationOpened(
                    remoteMessage.notification?.title,
                    remoteMessage.notification?.body,
                    remoteMessage.data,
                );
            }
        });
};

// Setup all notification handlers
export const initializeNotifications = async (
    onNotificationOpened?: (title?: string, body?: string, data?: any) => void,
) => {
    try {
        // Request permission
        await requestNotificationPermission();

        // Get FCM token
        const token = await getFCMToken();

        // Setup handlers
        setupForegroundMessageHandler();
        setupBackgroundMessageHandler();
        setupNotificationOpenedHandler(onNotificationOpened);

        return token;
    } catch (error) {
        console.error('Error initializing notifications:', error);
        return null;
    }
};

export const notificationService = {
    createInAppNotification: async (
        userId: string,
        title: string,
        body: string,
        type: AppNotification['type'] = 'general',
        data?: Record<string, string>,
    ): Promise<void> => {
        try {
            const ref = firestore().collection('app_notifications').doc();
            await ref.set({
                id: ref.id,
                user_id: userId,
                type,
                title,
                body,
                data: data || {},
                read: false,
                created_at: new Date(),
            });
        } catch (error) {
            console.error('Failed to create in-app notification:', error);
        }
    },

    listenForUserNotifications: (
        userId: string,
        onNotification: (notification: AppNotification) => void,
        onError?: (error: Error) => void,
    ) => {
        let isInitialSnapshot = true;

        return firestore()
            .collection('app_notifications')
            .where('user_id', '==', userId)
            .orderBy('created_at', 'desc')
            .limit(20)
            .onSnapshot(
                snapshot => {
                    if (isInitialSnapshot) {
                        isInitialSnapshot = false;
                        return;
                    }

                    snapshot.docChanges().forEach(change => {
                        if (change.type !== 'added') return;
                        const notification = parseAppNotification(change.doc);
                        onNotification(notification);
                    });
                },
                error => {
                    onError?.(error as Error);
                },
            );
    },

    watchUserNotificationHistory: (
        userId: string,
        onChange: (notifications: AppNotification[]) => void,
        onError?: (error: Error) => void,
    ) => {
        return firestore()
            .collection('app_notifications')
            .where('user_id', '==', userId)
            .orderBy('created_at', 'desc')
            .limit(100)
            .onSnapshot(
                snapshot => {
                    const notifications = snapshot.docs.map(parseAppNotification);
                    onChange(notifications);
                },
                error => {
                    onError?.(error as Error);
                },
            );
    },

    watchUnreadCount: (
        userId: string,
        onChange: (count: number) => void,
        onError?: (error: Error) => void,
    ) => {
        return firestore()
            .collection('app_notifications')
            .where('user_id', '==', userId)
            .where('read', '==', false)
            .onSnapshot(
                snapshot => {
                    onChange(snapshot.size);
                },
                error => {
                    onError?.(error as Error);
                },
            );
    },

    markAsRead: async (notificationId: string): Promise<void> => {
        try {
            await firestore().collection('app_notifications').doc(notificationId).update({
                read: true,
            });
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
        }
    },

    markAllAsRead: async (userId: string): Promise<void> => {
        try {
            const snapshot = await firestore()
                .collection('app_notifications')
                .where('user_id', '==', userId)
                .where('read', '==', false)
                .get();

            if (snapshot.empty) {
                return;
            }

            const updates = snapshot.docs.map(doc =>
                doc.ref.update({
                    read: true,
                }),
            );

            await Promise.all(updates);
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error);
        }
    },
};
