import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { Card, Text, Button } from 'react-native-paper';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { dealerService } from '../../services/dealerService';
import { ratingService } from '../../services/ratingService';
import { dealService } from '../../services/dealService';
import { firestore } from '../../config/firebase';
import { Warehouse, Product, Rating } from '../../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

type RatingWithFarmer = Rating & {
  fromUserName: string;
  fromUserRating: number;
  fromUserTotalRatings: number;
};

type FarmerInteraction = {
  farmerId: string;
  farmerName: string;
  farmerRating: number;
  farmerTotalRatings: number;
  createdAt: Date;
};

type FarmerOption = {
  id: string;
  name: string;
  rating: number;
  totalRatings: number;
};

const DealerDashboardScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [ratings, setRatings] = useState<RatingWithFarmer[]>([]);
  const [farmerInteractions, setFarmerInteractions] = useState<FarmerInteraction[]>([]);
  const [farmerOptions, setFarmerOptions] = useState<FarmerOption[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      const [warehousesData, productsData, ratingsData, interactionsData, farmersData] = await Promise.all([
        dealerService.getWarehousesByDealer(user.id),
        dealerService.getProductsByDealer(user.id),
        ratingService.getRatingsForUser(user.id),
        dealService.getCompletedFarmerInteractionsForDealer(user.id),
        dealService.getFarmersForInteractionSelection(),
      ]);

      const fromUserIds = Array.from(new Set(ratingsData.map(item => item.fromUserId)));
      const usersSnapshot = await Promise.all(
        fromUserIds.map(fromUserId => firestore().collection('users').doc(fromUserId).get()),
      );

      const usersMap = new Map(
        usersSnapshot.map(snapshot => {
          const userData = snapshot.data();
          return [
            snapshot.id,
            {
              name: userData?.name || 'Farmer',
              rating: Number(userData?.rating || 0),
              totalRatings: Number(userData?.totalRatings || 0),
            },
          ];
        }),
      );

      const ratingsWithFarmer: RatingWithFarmer[] = ratingsData.map(item => {
        const fromUser = usersMap.get(item.fromUserId);
        return {
          ...item,
          fromUserName: fromUser?.name || 'Farmer',
          fromUserRating: fromUser?.rating || 0,
          fromUserTotalRatings: fromUser?.totalRatings || 0,
        };
      });

      setWarehouses(warehousesData);
      setProducts(productsData);
      setRatings(ratingsWithFarmer);
      setFarmerInteractions(interactionsData);
      setFarmerOptions(farmersData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkInteraction = () => {
    if (!user) {
      return;
    }

    if (farmerOptions.length === 0) {
      Alert.alert('No Farmers Found', 'No farmers are available to mark interactions yet.');
      return;
    }

    const buttons = farmerOptions.slice(0, 6).map(farmer => ({
      text: `${farmer.name} (${farmer.rating.toFixed(1)})`,
      onPress: async () => {
        try {
          await dealService.markCompletedInteraction(farmer.id, user.id);
          Alert.alert('Success', 'Interaction marked successfully. You can now rate this farmer.');
          await loadDashboardData();
        } catch (error: any) {
          Alert.alert('Error', error.message || 'Failed to mark interaction');
        }
      },
    }));

    Alert.alert('Mark Interaction', 'Select a farmer:', [
      ...buttons,
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const inStockProducts = products.filter(p => p.inStock).length;
  const outOfStockProducts = products.length - inStockProducts;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text variant="headlineSmall" style={styles.title}>
          Dashboard
        </Text>

        {/* Overview Cards */}
        <View style={styles.statsGrid}>
          <Card style={styles.statCard}>
            <Card.Content>
              <Icon name="warehouse" size={32} color="#4CAF50" />
              <Text variant="headlineMedium" style={styles.statNumber}>
                {warehouses.length}
              </Text>
              <Text variant="bodyMedium" style={styles.bodyText}>Warehouses</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content>
              <Icon name="inventory" size={32} color="#2196F3" />
              <Text variant="headlineMedium" style={styles.statNumber}>
                {products.length}
              </Text>
              <Text variant="bodyMedium" style={styles.bodyText}>Products</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Product Status */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.cardTitle}>
              Product Status
            </Text>
            <View style={styles.productStats}>
              <View style={styles.statRow}>
                <Icon name="check-circle" size={24} color="#4CAF50" />
                <Text variant="bodyLarge" style={styles.statText}>
                  In Stock: {inStockProducts}
                </Text>
              </View>
              <View style={styles.statRow}>
                <Icon name="cancel" size={24} color="#708090" />
                <Text variant="bodyLarge" style={styles.statText}>
                  Out of Stock: {outOfStockProducts}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Rating */}
        {(user?.rating !== undefined && user?.rating !== null) && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleLarge" style={styles.cardTitle}>
                Your Rating
              </Text>
              <View style={styles.ratingRow}>
                <Icon name="star" size={32} color="#708090" style={{ marginRight: 10 }} />
                <Text variant="headlineMedium" style={styles.rating}>
                  {user.rating.toFixed(1)} / 5.0
                </Text>
              </View>
              <Text variant="bodySmall" style={styles.ratingNote}>
                Based on {user.totalRatings || 0} ratings from farmers
              </Text>
            </Card.Content>
          </Card>
        )}

        {/* Recent Ratings */}
        {ratings.length > 0 && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleLarge" style={styles.cardTitle}>
                Recent Ratings
              </Text>
              {ratings.slice(0, 3).map(rating => (
                <View key={rating.id} style={styles.ratingItem}>
                  <Text variant="bodyMedium" style={styles.raterName}>
                    {rating.fromUserName}
                  </Text>
                  <Text variant="bodySmall" style={styles.raterScore}>
                    Farmer Rating: {rating.fromUserRating.toFixed(1)} / 5.0 ({rating.fromUserTotalRatings})
                  </Text>
                  <View style={styles.ratingHeader}>
                    <Text variant="bodyLarge" style={styles.bodyText}>
                      {'⭐'.repeat(rating.rating)}
                    </Text>
                    <Text variant="bodySmall" style={styles.ratingDate}>
                      {new Date(rating.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  {rating.comment && (
                    <Text variant="bodySmall" style={styles.ratingComment}>
                      {rating.comment}
                    </Text>
                  )}
                  <Button
                    mode="outlined"
                    icon="star"
                    onPress={() =>
                      navigation.navigate('Rating' as never, { userId: rating.fromUserId } as never)
                    }
                    style={styles.rateBackButton}>
                    Rate Farmer
                  </Button>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}

        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.interactionHeader}>
              <Text variant="titleLarge" style={styles.cardTitle}>
                Farmer Interactions
              </Text>
              <Button mode="contained" icon="handshake" onPress={handleMarkInteraction}>
                Mark Interaction
              </Button>
            </View>

            {farmerInteractions.length === 0 ? (
              <Text variant="bodySmall" style={styles.ratingNote}>
                No interactions marked yet.
              </Text>
            ) : (
              farmerInteractions.slice(0, 3).map(item => (
                <View key={item.farmerId} style={styles.ratingItem}>
                  <Text variant="bodyMedium" style={styles.raterName}>
                    {item.farmerName}
                  </Text>
                  <Text variant="bodySmall" style={styles.raterScore}>
                    Farmer Rating: {item.farmerRating.toFixed(1)} / 5.0 ({item.farmerTotalRatings})
                  </Text>
                  <Text variant="bodySmall" style={styles.ratingDate}>
                    Interaction: {new Date(item.createdAt).toLocaleDateString()}
                  </Text>
                  <Button
                    mode="outlined"
                    icon="star"
                    onPress={() =>
                      navigation.navigate('Rating' as never, { userId: item.farmerId } as never)
                    }
                    style={styles.rateBackButton}>
                    Rate Farmer
                  </Button>
                </View>
              ))
            )}
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 15,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#000',
  },
  statsGrid: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    alignItems: 'center',
    marginHorizontal: 7,
  },
  statNumber: {
    color: '#4CAF50',
    fontWeight: 'bold',
    marginTop: 10,
  },
  card: {
    backgroundColor: 'white',
    marginBottom: 15,
    elevation: 2,
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#000',
  },
  productStats: {
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    flex: 1,
    color: '#000',
  },
  bodyText: {
    color: '#000',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  rating: {
    fontWeight: 'bold',
    color: '#000',
  },
  ratingNote: {
    color: '#000',
    marginTop: 5,
  },
  ratingItem: {
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  ratingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  raterName: {
    color: '#000',
    fontWeight: '600',
    marginBottom: 3,
  },
  raterScore: {
    color: '#000',
    marginBottom: 8,
  },
  ratingDate: {
    color: '#000',
  },
  ratingComment: {
    color: '#000',
    marginTop: 5,
    lineHeight: 18,
  },
  rateBackButton: {
    marginTop: 10,
  },
  interactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
});

export default DealerDashboardScreen;

