import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, Rating } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { ratingService } from '../../services/ratingService';
import Icon from 'react-native-vector-icons/MaterialIcons';

const RatingScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasRated, setHasRated] = useState(false);

  const userId = (route.params as any)?.userId;

  useEffect(() => {
    checkIfRated();
  }, [userId]);

  const checkIfRated = async () => {
    if (!user || !userId) return;

    try {
      const alreadyRated = await ratingService.hasRated(user.id, userId);
      setHasRated(alreadyRated);
    } catch (error) {
      console.error('Failed to check rating status:', error);
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      Alert.alert('Error', 'Please select a rating');
      return;
    }

    if (!user || !userId) return;

    setLoading(true);
    try {
      await ratingService.submitRating(
        user.id,
        userId,
        rating,
        comment || undefined,
      );
      Alert.alert('Success', 'Rating submitted successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to submit rating');
    } finally {
      setLoading(false);
    }
  };

  if (hasRated) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <Icon name="check-circle" size={64} color="#4CAF50" />
          <Text variant="titleLarge" style={styles.message}>
            You have already rated this user
          </Text>
          <Button
            mode="contained"
            onPress={() => navigation.goBack()}
            style={styles.button}>
            Go Back
          </Button>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text variant="titleLarge" style={styles.title}>
          Rate User
        </Text>

        <View style={styles.ratingContainer}>
          <Text variant="bodyLarge" style={styles.ratingLabel}>
            Select Rating:
          </Text>
          <View style={styles.starsContainer}>
            {[1, 2, 3, 4, 5].map(star => (
              <Icon
                key={star}
                name={star <= rating ? 'star' : 'star-border'}
                size={48}
                color={star <= rating ? '#708090' : '#708090'}
                onPress={() => setRating(star)}
                style={styles.star}
              />
            ))}
          </View>
          {rating > 0 && (
            <Text variant="bodyMedium" style={styles.ratingText}>
              {rating} out of 5 stars
            </Text>
          )}
        </View>

        <TextInput
          label="Comment (Mantatory)"
          value={comment}
          onChangeText={setComment}
          mode="outlined"
          multiline
          numberOfLines={4}
          textColor="#000"
          style={styles.input}
          placeholder="Share your experience..."
        />

        <Button
          mode="contained"
          onPress={handleSubmit}
          loading={loading}
          disabled={loading || rating === 0}
          style={styles.submitButton}>
          Submit Rating
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  content: {
    padding: 20,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 30,
  },
  ratingContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  ratingLabel: {
    marginBottom: 20,
  },
  starsContainer: {
    flexDirection: 'row',
  },
  star: {
    padding: 5,
    marginHorizontal: 5,
  },
  ratingText: {
    marginTop: 15,
    color: '#000',
  },
  input: {
    marginBottom: 20,
    backgroundColor: 'white',
  },
  submitButton: {
    marginTop: 10,
    paddingVertical: 5,
    backgroundColor: '#4CAF50',
  },
  button: {
    marginTop: 20,
    backgroundColor: '#4CAF50',
  },
  message: {
    marginTop: 20,
    textAlign: 'center',
    color: '#000',
  },
});

export default RatingScreen;

