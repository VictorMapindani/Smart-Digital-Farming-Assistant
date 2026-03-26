import { firestore } from '../config/firebase';
import { DealerNearbyRequest, ProductRequest } from '../types';
import { dealerService } from './dealerService';
import { geoService } from './geoService';
import { notificationService } from './notificationService';

const DEFAULT_REQUEST_EXPIRY_HOURS = 24;

const parseProductRequest = (doc: any): ProductRequest => ({
    id: doc.id,
    ...doc.data(),
    created_at: doc.data().created_at?.toDate?.() || new Date(),
    expires_at: doc.data().expires_at?.toDate?.(),
}) as ProductRequest;

export const requestService = {
    createRequest: async (
        payload: Omit<ProductRequest, 'id' | 'status' | 'created_at' | 'expires_at'>,
        expiryHours: number = DEFAULT_REQUEST_EXPIRY_HOURS,
    ): Promise<ProductRequest> => {
        try {
            const requestRef = firestore().collection('product_requests').doc();
            const createdAt = new Date();
            const expiresAt = new Date(createdAt.getTime() + expiryHours * 60 * 60 * 1000);

            const requestData: ProductRequest = {
                id: requestRef.id,
                ...payload,
                status: 'open',
                created_at: createdAt,
                expires_at: expiresAt,
            };

            await requestRef.set(requestData);
            return requestData;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to create product request');
        }
    },

    getRequestById: async (requestId: string): Promise<ProductRequest | null> => {
        try {
            const doc = await firestore().collection('product_requests').doc(requestId).get();
            if (!doc.exists) return null;
            return parseProductRequest(doc);
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch request');
        }
    },

    watchRequestById: (
        requestId: string,
        onChange: (request: ProductRequest | null) => void,
        onError?: (error: Error) => void,
    ) => {
        return firestore()
            .collection('product_requests')
            .doc(requestId)
            .onSnapshot(
                doc => {
                    if (!doc.exists) {
                        onChange(null);
                        return;
                    }
                    onChange(parseProductRequest(doc));
                },
                error => {
                    onError?.(error as Error);
                },
            );
    },

    closeRequestWithOffer: async (
        requestId: string,
        selectedOfferId: string,
    ): Promise<void> => {
        try {
            const requestDoc = await firestore().collection('product_requests').doc(requestId).get();
            if (!requestDoc.exists) {
                throw new Error('Request not found');
            }

            const requestData = requestDoc.data() || {};

            await firestore()
                .collection('product_requests')
                .doc(requestId)
                .update({
                    status: 'closed',
                    selected_offer_id: selectedOfferId,
                });

            const selectedOfferDoc = await firestore()
                .collection('dealer_offers')
                .doc(selectedOfferId)
                .get();

            const selectedOfferData = selectedOfferDoc.data();
            const dealerId = String(selectedOfferData?.dealer_id || '');

            if (dealerId) {
                await notificationService.createInAppNotification(
                    dealerId,
                    'Offer Selected',
                    `Your offer for ${String(requestData?.product_name || 'a request')} was selected by the farmer.`,
                    'offer_selected',
                    {
                        requestId,
                        offerId: selectedOfferId,
                    },
                );
            }
        } catch (error: any) {
            throw new Error(error.message || 'Failed to close request');
        }
    },

    expireRequest: async (requestId: string): Promise<void> => {
        try {
            await firestore().collection('product_requests').doc(requestId).update({
                status: 'expired',
            });
        } catch {
            // Best-effort expiry update.
        }
    },

    watchNearbyOpenRequestsForDealer: async (
        dealerId: string,
        radiusKm: number,
        onChange: (requests: DealerNearbyRequest[]) => void,
        onError?: (error: Error) => void,
    ) => {
        const warehouses = await dealerService.getWarehousesByDealer(dealerId);
        const warehousePoints = warehouses.map(w => ({
            lat: w.location.latitude,
            lng: w.location.longitude,
        }));

        return firestore()
            .collection('product_requests')
            .where('status', '==', 'open')
            .onSnapshot(
                async snapshot => {
                    try {
                        const now = new Date();
                        const docs = snapshot.docs.map(parseProductRequest);

                        const enriched = await Promise.all(
                            docs.map(async request => {
                                if (request.expires_at && request.expires_at.getTime() < now.getTime()) {
                                    await requestService.expireRequest(request.id);
                                    return null;
                                }

                                const distanceKm = geoService.getMinDistanceToPoints(
                                    { lat: request.location.lat, lng: request.location.lng },
                                    warehousePoints,
                                );

                                if (!Number.isFinite(distanceKm) || distanceKm > request.radius_km) {
                                    return null;
                                }

                                if (!Number.isFinite(distanceKm) || distanceKm > radiusKm) {
                                    return null;
                                }

                                const farmerDoc = await firestore()
                                    .collection('users')
                                    .doc(request.farmer_id)
                                    .get();

                                return {
                                    ...request,
                                    distanceKm,
                                    farmerName: farmerDoc.data()?.name || 'Farmer',
                                } as DealerNearbyRequest;
                            }),
                        );

                        const nearbyRequests = enriched
                            .filter((item): item is DealerNearbyRequest => Boolean(item))
                            .sort((a, b) => a.distanceKm - b.distanceKm);

                        onChange(nearbyRequests);
                    } catch (error: any) {
                        onError?.(error);
                    }
                },
                error => {
                    onError?.(error as Error);
                },
            );
    },
};
