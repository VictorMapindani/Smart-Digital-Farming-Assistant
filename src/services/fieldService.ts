import {firestore} from '../config/firebase';
import {Field} from '../types';

export const fieldService = {
  // Create a new field
  createField: async (field: Omit<Field, 'id' | 'createdAt'>): Promise<Field> => {
    try {
      const fieldRef = firestore().collection('fields').doc();
      const fieldData: Field = {
        id: fieldRef.id,
        ...field,
        createdAt: new Date(),
      };

      await fieldRef.set(fieldData);
      return fieldData;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create field');
    }
  },

  // Get all fields for a farmer
  getFieldsByFarmer: async (farmerId: string): Promise<Field[]> => {
    try {
      const snapshot = await firestore()
        .collection('fields')
        .where('farmerId', '==', farmerId)
        .orderBy('createdAt', 'desc')
        .get();

      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        plantingDate: doc.data().plantingDate?.toDate() || new Date(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Field[];
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch fields');
    }
  },

  // Update field
  updateField: async (
    fieldId: string,
    updates: Partial<Field>,
  ): Promise<void> => {
    try {
      await firestore().collection('fields').doc(fieldId).update(updates);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update field');
    }
  },

  // Delete field
  deleteField: async (fieldId: string): Promise<void> => {
    try {
      await firestore().collection('fields').doc(fieldId).delete();
    } catch (error: any) {
      throw new Error(error.message || 'Failed to delete field');
    }
  },
};

