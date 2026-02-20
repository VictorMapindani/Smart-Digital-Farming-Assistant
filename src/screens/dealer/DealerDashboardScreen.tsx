import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { dealerService } from '../../services/dealerService';
import { ratingService } from '../../services/ratingService';
import { Warehouse, Product, Rating } from '../../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

const DealerDashboardScreen = () => {
  const { user } = useAuth();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      const [warehousesData, productsData, ratingsData] = await Promise.all([
        dealerService.getWarehousesByDealer(user.id),
        dealerService.getProductsByDealer(user.id),
        ratingService.getRatingsForUser(user.id),
      ]);

      setWarehouses(warehousesData);
      setProducts(productsData);
      setRatings(ratingsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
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
                <Icon name="cancel" size={24} color="#f44336" />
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
                <Icon name="star" size={32} color="#FFC107" style={{ marginRight: 10 }} />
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
                </View>
              ))}
            </Card.Content>
          </Card>
        )}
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
  ratingDate: {
    color: '#000',
  },
  ratingComment: {
    color: '#000',
    marginTop: 5,
    lineHeight: 18,
  },
});

export default DealerDashboardScreen;

