import AsyncStorage from '@react-native-async-storage/async-storage';
import { firestore, storage } from '../config/firebase';
import { DiseaseScan } from '../types';

const PENDING_SCANS_KEY = '@agrisphere_pending_scans';

type PendingScan = Omit<DiseaseScan, 'id' | 'createdAt'> & {
    queuedAt: string;
};

let syncInProgress = false;
let netInfoUnsubscribe: (() => void) | null = null;
let netInfoUnavailableLogged = false;

const getNetInfoModule = () => {
    try {
        const module = require('@react-native-community/netinfo');
        return module?.default || module;
    } catch (error) {
        if (!netInfoUnavailableLogged) {
            console.warn(
                'NetInfo native module unavailable. Offline auto-sync listener disabled; manual/background sync still works when app calls syncPendingScans.',
            );
            netInfoUnavailableLogged = true;
        }
        return null;
    }
};

const getPendingScans = async (): Promise<PendingScan[]> => {
    const raw = await AsyncStorage.getItem(PENDING_SCANS_KEY);
    if (!raw) {
        return [];
    }

    try {
        return JSON.parse(raw) as PendingScan[];
    } catch {
        return [];
    }
};

const setPendingScans = async (items: PendingScan[]) => {
    await AsyncStorage.setItem(PENDING_SCANS_KEY, JSON.stringify(items));
};

const uploadScanToBackend = async (scan: Omit<PendingScan, 'queuedAt'>) => {
    const imageRef = storage().ref(`scans/${Date.now()}_${scan.farmerId}.jpg`);
    const localPath = scan.imageUri.startsWith('file://')
        ? scan.imageUri.substring(7)
        : scan.imageUri;

    await imageRef.putFile(localPath);
    const imageUrl = await imageRef.getDownloadURL();

    const scanRef = firestore().collection('scans').doc();
    await scanRef.set({
        id: scanRef.id,
        ...scan,
        imageUri: imageUrl,
        imageUrl,
        createdAt: new Date(),
    });
};

const isLikelyOfflineError = (error: any): boolean => {
    const message = String(error?.message || '').toLowerCase();
    return (
        message.includes('network') ||
        message.includes('offline') ||
        message.includes('unavailable') ||
        message.includes('timeout') ||
        message.includes('failed to connect') ||
        message.includes('fetch')
    );
};

export const offlineSyncService = {
    isLikelyOfflineError,

    enqueuePendingScan: async (scan: Omit<DiseaseScan, 'id' | 'createdAt'>) => {
        const current = await getPendingScans();
        current.push({
            ...scan,
            queuedAt: new Date().toISOString(),
        });
        await setPendingScans(current);
    },

    getPendingScanCount: async (): Promise<number> => {
        const current = await getPendingScans();
        return current.length;
    },

    syncPendingScans: async () => {
        if (syncInProgress) {
            return;
        }

        syncInProgress = true;
        try {
            const pending = await getPendingScans();
            if (pending.length === 0) {
                return;
            }

            const stillPending: PendingScan[] = [];

            for (const item of pending) {
                try {
                    const { queuedAt: _queuedAt, ...scan } = item;
                    await uploadScanToBackend(scan);
                } catch (error) {
                    stillPending.push(item);
                }
            }

            await setPendingScans(stillPending);
        } finally {
            syncInProgress = false;
        }
    },

    initialize: async () => {
        if (netInfoUnsubscribe) {
            return;
        }

        const NetInfo = getNetInfoModule();

        if (!NetInfo) {
            return;
        }

        try {
            const current = await NetInfo.fetch();
            if (current?.isConnected) {
                await offlineSyncService.syncPendingScans();
            }

            netInfoUnsubscribe = NetInfo.addEventListener((state: any) => {
                if (state?.isConnected) {
                    offlineSyncService.syncPendingScans().catch(console.error);
                }
            });
        } catch (error) {
            console.warn('NetInfo initialization failed. Continuing without connectivity listener.');
        }
    },

    cleanup: () => {
        if (netInfoUnsubscribe) {
            netInfoUnsubscribe();
            netInfoUnsubscribe = null;
        }
    },
};
