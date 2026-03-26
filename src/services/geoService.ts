import { locationService } from './locationService';

export const geoService = {
    calculateDistanceKm: (
        lat1: number,
        lng1: number,
        lat2: number,
        lng2: number,
    ): number => {
        return locationService.calculateDistance(lat1, lng1, lat2, lng2);
    },

    getMinDistanceToPoints: (
        origin: { lat: number; lng: number },
        points: Array<{ lat: number; lng: number }>,
    ): number => {
        if (points.length === 0) return Number.POSITIVE_INFINITY;

        return points.reduce((minDistance, point) => {
            const distance = locationService.calculateDistance(
                origin.lat,
                origin.lng,
                point.lat,
                point.lng,
            );
            return Math.min(minDistance, distance);
        }, Number.POSITIVE_INFINITY);
    },
};
