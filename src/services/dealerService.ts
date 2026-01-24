import {firestore} from '../config/firebase';
import {Warehouse, Product} from '../types';
import {locationService} from './locationService';

export const dealerService = {
  // Create warehouse
  createWarehouse: async (
    warehouse: Omit<Warehouse, 'id' | 'createdAt'>,
  ): Promise<Warehouse> => {
    try {
      const warehouseRef = firestore().collection('warehouses').doc();
      const warehouseData: Warehouse = {
        id: warehouseRef.id,
        ...warehouse,
        createdAt: new Date(),
      };

      await warehouseRef.set(warehouseData);
      return warehouseData;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create warehouse');
    }
  },

  // Get warehouses by dealer
  getWarehousesByDealer: async (dealerId: string): Promise<Warehouse[]> => {
    try {
      const snapshot = await firestore()
        .collection('warehouses')
        .where('dealerId', '==', dealerId)
        .orderBy('createdAt', 'desc')
        .get();

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Warehouse[];
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch warehouses');
    }
  },

  // Find nearby dealers
  findNearbyDealers: async (
    userLat: number,
    userLon: number,
    radiusKm: number = 50,
  ): Promise<Array<Warehouse & {distance: number; dealerName: string}>> => {
    try {
      // Get all warehouses
      const snapshot = await firestore().collection('warehouses').get();
      
      const warehouses = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Warehouse[];

      // Calculate distances and filter
      const nearbyWarehouses = await Promise.all(
        warehouses.map(async warehouse => {
          const distance = locationService.calculateDistance(
            userLat,
            userLon,
            warehouse.location.latitude,
            warehouse.location.longitude,
          );

          // Get dealer name
          const dealerDoc = await firestore()
            .collection('users')
            .doc(warehouse.dealerId)
            .get();
          const dealerName = dealerDoc.data()?.name || 'Unknown';

          return {
            ...warehouse,
            distance,
            dealerName,
          };
        }),
      );

      // Filter by radius and sort by distance
      return nearbyWarehouses
        .filter(w => w.distance <= radiusKm)
        .sort((a, b) => a.distance - b.distance);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to find nearby dealers');
    }
  },

  // Create product
  createProduct: async (
    product: Omit<Product, 'id' | 'createdAt'>,
  ): Promise<Product> => {
    try {
      const productRef = firestore().collection('products').doc();
      const productData: Product = {
        id: productRef.id,
        ...product,
        createdAt: new Date(),
      };

      await productRef.set(productData);
      return productData;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create product');
    }
  },

  // Get products by warehouse
  getProductsByWarehouse: async (warehouseId: string): Promise<Product[]> => {
    try {
      const snapshot = await firestore()
        .collection('products')
        .where('warehouseId', '==', warehouseId)
        .where('inStock', '==', true)
        .orderBy('createdAt', 'desc')
        .get();

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Product[];
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch products');
    }
  },

  // Get products by dealer
  getProductsByDealer: async (dealerId: string): Promise<Product[]> => {
    try {
      const snapshot = await firestore()
        .collection('products')
        .where('dealerId', '==', dealerId)
        .orderBy('createdAt', 'desc')
        .get();

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Product[];
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch products');
    }
  },
};

