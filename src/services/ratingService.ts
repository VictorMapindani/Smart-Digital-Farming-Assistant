import { firestore } from '../config/firebase';
import { Rating, User } from '../types';

export const ratingService = {
  // Submit rating
  submitRating: async (
    fromUserId: string,
    toUserId: string,
    rating: number,
    comment?: string,
  ): Promise<Rating> => {
    try {
      // Validate rating
      if (rating < 1 || rating > 5) {
        throw new Error('Rating must be between 1 and 5');
      }

      // Create rating document
      const ratingRef = firestore().collection('ratings').doc();
      const ratingData: Rating = {
        id: ratingRef.id,
        fromUserId,
        toUserId,
        rating,
        comment,
        createdAt: new Date(),
      };

      await ratingRef.set(ratingData);

      // Update user's average rating
      await ratingService.updateUserRating(toUserId);

      return ratingData;
    } catch (error: any) {
      throw new Error(error.message || 'Failed to submit rating');
    }
  },

  // Update user's average rating
  updateUserRating: async (userId: string): Promise<void> => {
    try {
      const snapshot = await firestore()
        .collection('ratings')
        .where('toUserId', '==', userId)
        .get();

      const ratings = snapshot.docs.map(doc => doc.data().rating as number);
      const averageRating =
        ratings.length > 0
          ? ratings.reduce((sum, r) => sum + r, 0) / ratings.length
          : 0;

      await firestore()
        .collection('users')
        .doc(userId)
        .update({
          rating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
          totalRatings: ratings.length,
        });
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update user rating');
    }
  },

  // Get ratings for a user
  getRatingsForUser: async (userId: string): Promise<Rating[]> => {
    try {
      const snapshot = await firestore()
        .collection('ratings')
        .where('toUserId', '==', userId)
        .get();

      const ratings = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate() || new Date(),
      })) as Rating[];

      return ratings.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    } catch (error: any) {
      throw new Error(error.message || 'Failed to fetch ratings');
    }
  },

  // Check if user has already rated another user
  hasRated: async (fromUserId: string, toUserId: string): Promise<boolean> => {
    try {
      const snapshot = await firestore()
        .collection('ratings')
        .where('fromUserId', '==', fromUserId)
        .where('toUserId', '==', toUserId)
        .limit(1)
        .get();

      return !snapshot.empty;
    } catch (error) {
      return false;
    }
  },
};

