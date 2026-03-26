export type UserType = 'farmer' | 'dealer';

export interface DealerProfile {
  businessName: string;
  description: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  userType: UserType;
  phone?: string;
  district?: string;
  location?: {
    latitude: number;
    longitude: number;
    address: string;
    district: string;
  };
  avatar?: string;
  createdAt: Date;
  rating?: number;
  totalRatings?: number;
  profileCompleted?: boolean;
  dealerProfile?: DealerProfile;
}

export interface Field {
  id: string;
  farmerId: string;
  name: string;
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  variety: string;
  plantingDate: Date;
  area?: number; // in hectares
  createdAt: Date;
}

export interface Warehouse {
  id: string;
  dealerId: string;
  name: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  phone?: string;
  createdAt: Date;
}

export interface Product {
  id: string;
  dealerId: string;
  warehouseId: string;
  name: string;
  category: string;
  price: number;
  unit: string; // e.g., "kg", "bag", "liter"
  description?: string;
  image?: string;
  inStock: boolean;
  createdAt: Date;
}

export interface DiseaseScan {
  id: string;
  farmerId: string;
  fieldId?: string;
  imageUri: string;
  imageUrl?: string; // Firebase Storage URL for stored image
  diseaseName: string;
  confidence: number;
  advice: string;
  location?: {
    latitude: number;
    longitude: number;
  };
  createdAt: Date;
}

export interface Rating {
  id: string;
  fromUserId: string;
  toUserId: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: Date;
}

export interface CropAdvisory {
  id: string;
  fieldId: string;
  stage: CropStage;
  title: string;
  message: string;
  variety: string;
  daysSincePlanting: number;
  createdAt: Date;
  read: boolean;
}

export type CropStage =
  | 'planting'
  | 'emergence'
  | 'vegetative'
  | 'flowering'
  | 'tuber_formation'
  | 'maturation'
  | 'harvest';

export interface CropStageInfo {
  stage: CropStage;
  name: string;
  daysFromPlanting: { min: number; max: number };
  advisories: {
    [variety: string]: string[];
  };
}

export type ProductRequestStatus = 'open' | 'closed' | 'expired';

export interface ProductRequest {
  id: string;
  farmer_id: string;
  product_name: string;
  category: string;
  quantity: number;
  budget?: number;
  location: {
    lat: number;
    lng: number;
  };
  radius_km: number;
  status: ProductRequestStatus;
  selected_offer_id?: string;
  expires_at?: Date;
  created_at: Date;
}

export interface DealerOffer {
  id: string;
  request_id: string;
  dealer_id: string;
  price: number;
  available_quantity: number;
  warehouse_id: string;
  message?: string;
  created_at: Date;
}

export interface DealerNearbyRequest extends ProductRequest {
  distanceKm: number;
  farmerName: string;
}

export interface FarmerOfferView extends DealerOffer {
  dealerName: string;
  dealerRating: number;
  dealerTotalRatings: number;
  warehouseName: string;
  warehouseDistanceKm: number;
  eta: string;
}

