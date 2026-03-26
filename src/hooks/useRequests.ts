import { useEffect, useState } from 'react';
import { DealerNearbyRequest, ProductRequest } from '../types';
import { requestService } from '../services/requestService';

export const useDealerNearbyRequests = (dealerId?: string, radiusKm: number = 50) => {
    const [requests, setRequests] = useState<DealerNearbyRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let unsubscribe: (() => void) | undefined;

        const start = async () => {
            if (!dealerId) {
                setRequests([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            setError(null);

            try {
                unsubscribe = await requestService.watchNearbyOpenRequestsForDealer(
                    dealerId,
                    radiusKm,
                    items => {
                        setRequests(items);
                        setLoading(false);
                    },
                    err => {
                        setError(err.message || 'Failed to load nearby requests');
                        setLoading(false);
                    },
                );
            } catch (err: any) {
                setError(err.message || 'Failed to load nearby requests');
                setLoading(false);
            }
        };

        start();

        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, [dealerId, radiusKm]);

    return { requests, loading, error };
};

export const useProductRequest = (requestId?: string) => {
    const [request, setRequest] = useState<ProductRequest | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!requestId) {
            setRequest(null);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        const unsubscribe = requestService.watchRequestById(
            requestId,
            data => {
                setRequest(data);
                setLoading(false);
            },
            err => {
                setError(err.message || 'Failed to watch request');
                setLoading(false);
            },
        );

        return unsubscribe;
    }, [requestId]);

    return { request, loading, error };
};
