import { firestore, storage } from '../config/firebase';
import { DiseaseScan } from '../types';

export const scanService = {
  // Save disease scan
  saveScan: async (scan: Omit<DiseaseScan, 'id' | 'createdAt'>): Promise<DiseaseScan> => {
    try {
      // Upload image to Firebase Storage
      const imageRef = storage().ref(`scans/${Date.now()}_${scan.farmerId}.jpg`);
      const localPath = scan.imageUri.startsWith('file://')
        ? scan.imageUri.substring(7)
        : scan.imageUri;
      await imageRef.putFile(localPath);
      const imageUrl = await imageRef.getDownloadURL();

      // Save scan data to Firestore
      const scanRef = firestore().collection('scans').doc();
      const scanData: DiseaseScan = {
        id: scanRef.id,
        ...scan,
        imageUri: imageUrl,
        createdAt: new Date(),
      };

      await scanRef.set(scanData);
      return scanData;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to save scan');
    }
  },

  // Get scans by farmer
  getScansByFarmer: async (farmerId: string): Promise<DiseaseScan[]> => {
    try {
      const snapshot = await firestore()
        .collection('scans')
        .where('farmerId', '==', farmerId)
        .get();

      const scans = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as DiseaseScan[];

      // Sort by createdAt in memory to avoid composite index
      return scans.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch scans');
    }
  },

  // Get scan statistics
  getScanStatistics: async (farmerId: string): Promise<{
    totalScans: number;
    healthyCount: number;
    diseaseCount: number;
    mostCommonDisease: string;
  }> => {
    try {
      const scans = await scanService.getScansByFarmer(farmerId);
      const totalScans = scans.length;
      const healthyCount = scans.filter(s => s.diseaseName === 'Healthy').length;
      const diseaseCount = totalScans - healthyCount;

      // Find most common disease
      const diseaseCounts: { [key: string]: number } = {};
      scans.forEach(scan => {
        if (scan.diseaseName !== 'Healthy') {
          diseaseCounts[scan.diseaseName] = (diseaseCounts[scan.diseaseName] || 0) + 1;
        }
      });

      const mostCommonDisease =
        Object.keys(diseaseCounts).length > 0
          ? Object.entries(diseaseCounts).sort((a, b) => b[1] - a[1])[0][0]
          : 'None';

      return {
        totalScans,
        healthyCount,
        diseaseCount,
        mostCommonDisease,
      };
    } catch (error: any) {
      throw new Error(error.message || 'Failed to get statistics');
    }
  },
};

