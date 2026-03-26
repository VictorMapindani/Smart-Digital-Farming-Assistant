import { firestore } from '../config/firebase';
import { DealerOffer, FarmerOfferView } from '../types';
import { geoService } from './geoService';
import { notificationService } from './notificationService';

const parseDealerOffer = (doc: any): DealerOffer => ({
    id: doc.id,
    ...doc.data(),
    created_at: doc.data().created_at?.toDate?.() || new Date(),
}) as DealerOffer;

export const offerService = {
    submitOffer: async (
        payload: Omit<DealerOffer, 'id' | 'created_at'>,
    ): Promise<DealerOffer> => {
        try {
            if (payload.price <= 0) {
                throw new Error('Price must be greater than 0');
            }

            if (payload.available_quantity <= 0) {
                throw new Error('Available quantity must be greater than 0');
            }

            const requestDoc = await firestore()
                .collection('product_requests')
                .doc(payload.request_id)
                .get();

            if (!requestDoc.exists) {
                throw new Error('Request not found');
            }

            if (requestDoc.data()?.status !== 'open') {
                throw new Error('This request is no longer open');
            }

            const requestData = requestDoc.data();

            // Prevent duplicate offer docs from the same dealer by using deterministic ID.
            const offerRef = firestore()
                .collection('dealer_offers')
                .doc(`${payload.request_id}_${payload.dealer_id}`);

            const offerData: DealerOffer = {
                id: offerRef.id,
                ...payload,
                created_at: new Date(),
            };

            await offerRef.set(offerData, { merge: true });

            const dealerDoc = await firestore().collection('users').doc(payload.dealer_id).get();
            const dealerName = dealerDoc.data()?.name || 'A dealer';
            const farmerId = String(requestData?.farmer_id || '');
            const productName = String(requestData?.product_name || 'your request');

            if (farmerId) {
                await notificationService.createInAppNotification(
                    farmerId,
                    'New Offer Received',
                    `${dealerName} offered $${payload.price} for ${productName}.`,
                    'offer_submitted',
                    {
                        requestId: payload.request_id,
                        offerId: offerData.id,
                        dealerId: payload.dealer_id,
                    },
                );
            }

            return offerData;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to submit offer');
        }
    },

    watchOffersForRequest: (
        requestId: string,
        requestLocation: { lat: number; lng: number },
        onChange: (offers: FarmerOfferView[]) => void,
        onError?: (error: Error) => void,
    ) => {
        return firestore()
            .collection('dealer_offers')
            .where('request_id', '==', requestId)
            .onSnapshot(
                async snapshot => {
                    try {
                        const offers = snapshot.docs.map(parseDealerOffer);

                        const enriched = await Promise.all(
                            offers.map(async offer => {
                                const [dealerDoc, warehouseDoc] = await Promise.all([
                                    firestore().collection('users').doc(offer.dealer_id).get(),
                                    firestore().collection('warehouses').doc(offer.warehouse_id).get(),
                                ]);

                                const warehouseData = warehouseDoc.data();
                                const warehouseLat = Number(warehouseData?.location?.latitude || 0);
                                const warehouseLng = Number(warehouseData?.location?.longitude || 0);
                                const warehouseDistanceKm = geoService.calculateDistanceKm(
                                    requestLocation.lat,
                                    requestLocation.lng,
                                    warehouseLat,
                                    warehouseLng,
                                );

                                return {
                                    ...offer,
                                    dealerName: dealerDoc.data()?.name || 'Dealer',
                                    dealerRating: Number(dealerDoc.data()?.rating || 0),
                                    dealerTotalRatings: Number(dealerDoc.data()?.totalRatings || 0),
                                    warehouseName: warehouseData?.name || 'Warehouse',
                                    warehouseDistanceKm,
                                    eta: 'ETA TBD',
                                } as FarmerOfferView;
                            }),
                        );

                        onChange(
                            enriched.sort((a, b) => {
                                if (a.price !== b.price) return a.price - b.price;
                                return a.warehouseDistanceKm - b.warehouseDistanceKm;
                            }),
                        );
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
