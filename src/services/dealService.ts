import { firestore } from '../config/firebase';

type DealInteraction = {
    id: string;
    farmerId: string;
    dealerId: string;
    warehouseId?: string;
    status: 'completed';
    createdAt: Date;
};

type FarmerDealerInteraction = {
    dealerId: string;
    dealerName: string;
    createdAt: Date;
};

type DealerFarmerInteraction = {
    farmerId: string;
    farmerName: string;
    farmerRating: number;
    farmerTotalRatings: number;
    createdAt: Date;
};

type FarmerOption = {
    id: string;
    name: string;
    rating: number;
    totalRatings: number;
};

export const dealService = {
    markCompletedInteraction: async (
        farmerId: string,
        dealerId: string,
        warehouseId?: string,
    ): Promise<DealInteraction> => {
        try {
            const existing = await firestore()
                .collection('deals')
                .where('farmerId', '==', farmerId)
                .where('dealerId', '==', dealerId)
                .where('status', '==', 'completed')
                .limit(1)
                .get();

            if (!existing.empty) {
                const doc = existing.docs[0];
                return {
                    id: doc.id,
                    ...(doc.data() as Omit<DealInteraction, 'id'>),
                    createdAt: doc.data().createdAt?.toDate() || new Date(),
                };
            }

            const dealRef = firestore().collection('deals').doc();
            const dealData: DealInteraction = {
                id: dealRef.id,
                farmerId,
                dealerId,
                ...(warehouseId ? { warehouseId } : {}),
                status: 'completed',
                createdAt: new Date(),
            };

            await dealRef.set(dealData);
            return dealData;
        } catch (error: any) {
            throw new Error(error.message || 'Failed to mark interaction');
        }
    },

    getCompletedDealerInteractionsForFarmer: async (
        farmerId: string,
    ): Promise<FarmerDealerInteraction[]> => {
        try {
            const snapshot = await firestore()
                .collection('deals')
                .where('farmerId', '==', farmerId)
                .where('status', '==', 'completed')
                .get();

            const deals = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
            })) as DealInteraction[];

            const latestByDealer = new Map<string, DealInteraction>();
            deals.forEach(deal => {
                const existing = latestByDealer.get(deal.dealerId);
                if (!existing || deal.createdAt.getTime() > existing.createdAt.getTime()) {
                    latestByDealer.set(deal.dealerId, deal);
                }
            });

            const dealerIds = Array.from(latestByDealer.keys());
            const dealerDocs = await Promise.all(
                dealerIds.map(dealerId => firestore().collection('users').doc(dealerId).get()),
            );

            const dealerNameById = new Map(
                dealerDocs.map(doc => [doc.id, doc.data()?.name || 'Dealer']),
            );

            return Array.from(latestByDealer.values())
                .map(deal => ({
                    dealerId: deal.dealerId,
                    dealerName: dealerNameById.get(deal.dealerId) || 'Dealer',
                    createdAt: deal.createdAt,
                }))
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch interactions');
        }
    },

    getCompletedFarmerInteractionsForDealer: async (
        dealerId: string,
    ): Promise<DealerFarmerInteraction[]> => {
        try {
            const snapshot = await firestore()
                .collection('deals')
                .where('dealerId', '==', dealerId)
                .where('status', '==', 'completed')
                .get();

            const deals = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                createdAt: doc.data().createdAt?.toDate() || new Date(),
            })) as DealInteraction[];

            const latestByFarmer = new Map<string, DealInteraction>();
            deals.forEach(deal => {
                const existing = latestByFarmer.get(deal.farmerId);
                if (!existing || deal.createdAt.getTime() > existing.createdAt.getTime()) {
                    latestByFarmer.set(deal.farmerId, deal);
                }
            });

            const farmerIds = Array.from(latestByFarmer.keys());
            const farmerDocs = await Promise.all(
                farmerIds.map(farmerId => firestore().collection('users').doc(farmerId).get()),
            );

            const farmerMetaById = new Map(
                farmerDocs.map(doc => [
                    doc.id,
                    {
                        name: doc.data()?.name || 'Farmer',
                        rating: Number(doc.data()?.rating || 0),
                        totalRatings: Number(doc.data()?.totalRatings || 0),
                    },
                ]),
            );

            return Array.from(latestByFarmer.values())
                .map(deal => {
                    const meta = farmerMetaById.get(deal.farmerId);
                    return {
                        farmerId: deal.farmerId,
                        farmerName: meta?.name || 'Farmer',
                        farmerRating: meta?.rating || 0,
                        farmerTotalRatings: meta?.totalRatings || 0,
                        createdAt: deal.createdAt,
                    };
                })
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch dealer interactions');
        }
    },

    getFarmersForInteractionSelection: async (): Promise<FarmerOption[]> => {
        try {
            const snapshot = await firestore()
                .collection('users')
                .where('userType', '==', 'farmer')
                .get();

            const farmers = snapshot.docs.map(doc => ({
                id: doc.id,
                name: doc.data()?.name || 'Farmer',
                rating: Number(doc.data()?.rating || 0),
                totalRatings: Number(doc.data()?.totalRatings || 0),
            }));

            return farmers.sort((a, b) => a.name.localeCompare(b.name));
        } catch (error: any) {
            throw new Error(error.message || 'Failed to fetch farmers');
        }
    },
};
