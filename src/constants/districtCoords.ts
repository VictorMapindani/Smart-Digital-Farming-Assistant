// Zimbabwe district coordinates (centroids or representative points)
// Format: { name: string, latitude: number, longitude: number }
export const ZIMBABWE_DISTRICT_COORDS = [
    { name: 'Harare', latitude: -17.8292, longitude: 31.0522 },
    { name: 'Bulawayo', latitude: -20.15, longitude: 28.5833 },
    { name: 'Chitungwiza', latitude: -17.9938, longitude: 31.0487 },
    { name: 'Mutare', latitude: -18.9707, longitude: 32.6709 },
    { name: 'Gweru', latitude: -19.45, longitude: 29.8167 },
    { name: 'Kwekwe', latitude: -18.9281, longitude: 29.8149 },
    { name: 'Kadoma', latitude: -18.3333, longitude: 29.9167 },
    { name: 'Masvingo', latitude: -20.0637, longitude: 30.8277 },
    { name: 'Chinhoyi', latitude: -17.3667, longitude: 30.2 },
    { name: 'Marondera', latitude: -18.1853, longitude: 31.5519 },
    { name: 'Beitbridge', latitude: -22.2167, longitude: 30.0 },
    { name: 'Bindura', latitude: -17.3019, longitude: 31.3306 },
    { name: 'Binga', latitude: -17.6167, longitude: 27.3333 },
    { name: 'Bubi', latitude: -19.3833, longitude: 28.9167 },
    { name: 'Buhera', latitude: -19.3167, longitude: 31.4333 },
    { name: 'Bulilima', latitude: -20.5833, longitude: 28.3333 },
    { name: 'Chegutu', latitude: -18.1300, longitude: 30.1400 },
    { name: 'Chikomba', latitude: -19.0167, longitude: 31.8167 },
    { name: 'Chimanimani', latitude: -19.8000, longitude: 32.8667 },
    { name: 'Chipinge', latitude: -20.2000, longitude: 32.6200 },
    { name: 'Chiredzi', latitude: -21.0500, longitude: 31.6700 },
    { name: 'Chirumhanzu', latitude: -19.0167, longitude: 30.9333 },
    { name: 'Chitungwiza', latitude: -17.9938, longitude: 31.0487 },
    { name: 'Gokwe North', latitude: -17.5000, longitude: 28.8333 },
    { name: 'Gokwe South', latitude: -18.2167, longitude: 28.9333 },
    { name: 'Goromonzi', latitude: -17.8833, longitude: 31.3333 },
    { name: 'Gutu', latitude: -19.4000, longitude: 31.0833 },
    { name: 'Gwanda', latitude: -20.9333, longitude: 29.0000 },
    { name: 'Gweru', latitude: -19.4500, longitude: 29.8167 },
    { name: 'Hwange', latitude: -18.3667, longitude: 26.5000 },
    { name: 'Hurungwe', latitude: -16.7167, longitude: 29.6833 },
    { name: 'Insiza', latitude: -20.7833, longitude: 29.2000 },
    { name: 'Kadoma', latitude: -18.3333, longitude: 29.9167 },
    { name: 'Kariba', latitude: -16.5167, longitude: 28.8000 },
    { name: 'Karoi', latitude: -16.8167, longitude: 29.6833 },
    { name: 'Kwekwe', latitude: -18.9281, longitude: 29.8149 },
    { name: 'Lupane', latitude: -18.9333, longitude: 27.8000 },
    { name: 'Makonde', latitude: -17.3333, longitude: 30.2000 },
    { name: 'Makoni', latitude: -18.5333, longitude: 32.1667 },
    { name: 'Mangwe', latitude: -20.7833, longitude: 27.9333 },
    { name: 'Marondera', latitude: -18.1853, longitude: 31.5519 },
    { name: 'Masvingo', latitude: -20.0637, longitude: 30.8277 },
    { name: 'Matobo', latitude: -20.4000, longitude: 28.5000 },
    { name: 'Mazowe', latitude: -17.5167, longitude: 31.0833 },
    { name: 'Mbire', latitude: -16.0167, longitude: 30.3333 },
    { name: 'Mberengwa', latitude: -20.4333, longitude: 29.8000 },
    { name: 'Mudzi', latitude: -16.6833, longitude: 32.5167 },
    { name: 'Murehwa', latitude: -17.6333, longitude: 31.7833 },
    { name: 'Mutare', latitude: -18.9707, longitude: 32.6709 },
    { name: 'Mutasa', latitude: -18.4167, longitude: 32.6667 },
    { name: 'Mutoko', latitude: -17.4000, longitude: 32.2167 },
    { name: 'Mwenezi', latitude: -21.0500, longitude: 30.5000 },
    { name: 'Nkayi', latitude: -18.7833, longitude: 28.9000 },
    { name: 'Norton', latitude: -17.8833, longitude: 30.7000 },
    { name: 'Nyanga', latitude: -18.2167, longitude: 32.7500 },
    { name: 'Plumtree', latitude: -20.4833, longitude: 27.8167 },
    { name: 'Redcliff', latitude: -18.8333, longitude: 29.7833 },
    { name: 'Rushinga', latitude: -16.4333, longitude: 32.6167 },
    { name: 'Seke', latitude: -18.0000, longitude: 31.1833 },
    { name: 'Shamva', latitude: -17.1500, longitude: 31.5833 },
    { name: 'Shurugwi', latitude: -19.6667, longitude: 30.0000 },
    { name: 'Tsholotsho', latitude: -19.7500, longitude: 27.3333 },
    { name: 'Umguza', latitude: -19.5333, longitude: 28.6667 },
    { name: 'Umzingwane', latitude: -20.4167, longitude: 29.0000 },
    { name: 'Uzumba-Maramba-Pfungwe', latitude: -17.0000, longitude: 31.8333 },
    { name: 'Victoria Falls', latitude: -17.9333, longitude: 25.8333 },
    { name: 'Wedza', latitude: -18.6500, longitude: 31.6667 },
    { name: 'Zaka', latitude: -20.2833, longitude: 31.4167 },
    { name: 'Zvishavane', latitude: -20.3333, longitude: 30.0333 },
];

// Find the closest district to a given lat/lon
import { calculateDistance } from '../services/locationService';

export function getClosestDistrict(lat: number, lon: number): string {
    let minDist = Infinity;
    let closest = ZIMBABWE_DISTRICT_COORDS[0]?.name || '';
    for (const d of ZIMBABWE_DISTRICT_COORDS) {
        const dist = calculateDistance(lat, lon, d.latitude, d.longitude);
        if (dist < minDist) {
            minDist = dist;
            closest = d.name;
        }
    }
    return closest;
}
