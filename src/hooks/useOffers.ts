import { useEffect, useState } from 'react';
import { FarmerOfferView } from '../types';
import { offerService } from '../services/offerService';

export const useOffers = (
    requestId?: string,
    requestLocation?: { lat: number; lng: number },
) => {
    const [offers, setOffers] = useState<FarmerOfferView[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!requestId || !requestLocation) {
            setOffers([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        const unsubscribe = offerService.watchOffersForRequest(
            requestId,
            requestLocation,
            data => {
                setOffers(data);
                setLoading(false);
            },
            err => {
                setError(err.message || 'Failed to stream offers');
                setLoading(false);
            },
        );

        return unsubscribe;
    }, [requestId, requestLocation?.lat, requestLocation?.lng]);

    return { offers, loading, error };
};
