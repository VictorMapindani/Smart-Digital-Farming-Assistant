import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl, Alert, ScrollView } from 'react-native';
import { Card, Text, Button, Chip, ActivityIndicator, Searchbar, SegmentedButtons } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { dealerService } from '../../services/dealerService';
import { locationService } from '../../services/locationService';
import { dealService } from '../../services/dealService';
import { useAuth } from '../../context/AuthContext';
import { Warehouse, Product } from '../../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface NearbyWarehouse extends Warehouse {
  distance: number;
  dealerName: string;
  dealerRating: number;
  dealerTotalRatings: number;
  products?: Product[];
}

const NearbyDealersScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [warehouses, setWarehouses] = useState<NearbyWarehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [interactionDealerIds, setInteractionDealerIds] = useState<Set<string>>(new Set());
  const [searchRadius, setSearchRadius] = useState(50); // Default 50km
  const [searchQuery, setSearchQuery] = useState('');
  const [marketMode, setMarketMode] = useState('find');

  useFocusEffect(
    useCallback(() => {
      loadNearbyDealers();
    }, [])
  );

  const loadNearbyDealers = async () => {
    setLoading(true);
    setLocationError('');

    try {
      // Use farmer's saved location from profile if available, otherwise try GPS
      let location;
      if (user?.location) {
        // Use farmer's saved district location (from registration)
        location = {
          latitude: user.location.latitude,
          longitude: user.location.longitude,
        };
      } else {
        // Request location permission and try to get GPS location
        const hasPermission = await locationService.requestPermissions();
        if (!hasPermission) {
          console.warn('Location permission denied, using stored location or default');
        }
        location = await locationService.getCurrentLocation();
      }

      // Find nearby dealers
      const nearbyWarehouses = await dealerService.findNearbyDealers(
        location.latitude,
        location.longitude,
        searchRadius,
      );

      // Load products for each warehouse
      const warehousesWithProducts = await Promise.all(
        nearbyWarehouses.map(async warehouse => {
          try {
            const products = await dealerService.getProductsByWarehouse(
              warehouse.id,
            );
            return { ...warehouse, products };
          } catch (error) {
            return { ...warehouse, products: [] };
          }
        }),
      );

      setWarehouses(warehousesWithProducts);
      await loadInteractionMarkers();
    } catch (error: any) {
      setLocationError(error.message || 'Failed to load nearby dealers');
      Alert.alert('Error', error.message || 'Failed to load nearby dealers');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadNearbyDealers();
  };

  const loadInteractionMarkers = async () => {
    if (!user) {
      setInteractionDealerIds(new Set());
      return;
    }

    try {
      const interactions = await dealService.getCompletedDealerInteractionsForFarmer(user.id);
      setInteractionDealerIds(new Set(interactions.map(item => item.dealerId)));
    } catch {
      setInteractionDealerIds(new Set());
    }
  };

  const handleMarkInteraction = async (item: NearbyWarehouse) => {
    if (!user) {
      return;
    }

    try {
      await dealService.markCompletedInteraction(user.id, item.dealerId, item.id);
      setInteractionDealerIds(prev => {
        const next = new Set(prev);
        next.add(item.dealerId);
        return next;
      });
      Alert.alert('Success', 'Interaction marked. You can now rate this dealer from Scan History.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to mark interaction');
    }
  };

  const filteredWarehouses = warehouses.reduce<NearbyWarehouse[]>((acc, warehouse) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      acc.push(warehouse);
      return acc;
    }

    const matchesWarehouseOrDealer =
      warehouse.name.toLowerCase().includes(query) ||
      warehouse.dealerName.toLowerCase().includes(query) ||
      warehouse.location.address?.toLowerCase().includes(query);

    if (matchesWarehouseOrDealer) {
      acc.push(warehouse);
      return acc;
    }

    const filteredProducts = (warehouse.products || []).filter(product => {
      return (
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.unit.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query)
      );
    });

    if (filteredProducts.length > 0) {
      acc.push({
        ...warehouse,
        products: filteredProducts,
      });
    }

    return acc;
  }, []);

  const renderWarehouse = ({ item }: { item: NearbyWarehouse }) => {
    return (
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.warehouseHeader}>
            <View style={styles.warehouseInfo}>
              <Text variant="titleLarge" style={styles.titleText}>{item.name}</Text>
              <Text variant="bodyMedium" style={styles.dealerName}>
                {item.dealerName}
              </Text>
              <Text variant="bodySmall" style={styles.ratingText}>
                Dealer Rating: {item.dealerRating.toFixed(1)} / 5.0 ({item.dealerTotalRatings} ratings)
              </Text>
            </View>
            <Chip icon="map-marker" mode="outlined">
              {item.distance.toFixed(1)} km
            </Chip>
          </View>

          {item.location.address && (
            <View style={styles.addressRow}>
              <Icon name="place" size={16} color="#708090" style={{ marginRight: 5 }} />
              <Text variant="bodySmall" style={styles.address}>
                {item.location.address}
              </Text>
            </View>
          )}

          {item.phone && (
            <View style={styles.phoneRow}>
              <Icon name="phone" size={16} color="#708090" style={{ marginRight: 5 }} />
              <Text variant="bodySmall" style={styles.bodyText}>{item.phone}</Text>
            </View>
          )}

          {item.products && item.products.length > 0 && (
            <View style={styles.productsSection}>
              <Text variant="titleSmall" style={styles.productsTitle}>
                Available Products ({item.products.length})
              </Text>
              {item.products.slice(0, 3).map(product => (
                <View key={product.id} style={styles.productRow}>
                  <Text variant="bodyMedium" style={styles.bodyText}>{product.name}</Text>
                  <Text variant="bodyMedium" style={styles.productPrice}>
                    ${product.price}/{product.unit}
                  </Text>
                </View>
              ))}
              {item.products.length > 3 && (
                <Text variant="bodySmall" style={styles.moreProducts}>
                  +{item.products.length - 3} more products
                </Text>
              )}
            </View>
          )}

          <Button
            mode="contained"
            icon="star"
            onPress={() =>
              navigation.navigate('Rating' as never, { userId: item.dealerId } as never)
            }
            disabled={!interactionDealerIds.has(item.dealerId)}
            style={styles.rateButton}>
            {interactionDealerIds.has(item.dealerId) ? 'Rate Dealer' : 'Rate After Interaction'}
          </Button>

          <Button
            mode={interactionDealerIds.has(item.dealerId) ? 'outlined' : 'contained-tonal'}
            icon={interactionDealerIds.has(item.dealerId) ? 'check-circle' : 'handshake'}
            onPress={() => handleMarkInteraction(item)}
            disabled={interactionDealerIds.has(item.dealerId)}
            style={styles.interactionButton}>
            {interactionDealerIds.has(item.dealerId) ? 'Interaction Marked' : 'Mark Deal/Interaction'}
          </Button>
        </Card.Content>
      </Card>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text variant="bodyMedium" style={styles.loadingText}>
          Finding nearby dealers...
        </Text>
      </View>
    );
  }

  if (locationError) {
    return (
      <View style={styles.centerContainer}>
        <Icon name="error-outline" size={64} color="#708090" />
        <Text variant="titleMedium" style={styles.errorText}>
          {locationError}
        </Text>
        <Button
          mode="contained"
          onPress={loadNearbyDealers}
          style={styles.retryButton}>
          Retry
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.radiusFilterContainer}>
        <SegmentedButtons
          value={marketMode}
          onValueChange={value => {
            setMarketMode(value);
            if (value === 'request') {
              navigation.navigate('FarmerRequest' as never);
              setMarketMode('find');
            }
          }}
          buttons={[
            { value: 'find', label: 'Find Dealers' },
            { value: 'request', label: 'Request Offers' },
          ]}
          style={styles.modeToggle}
        />

        <View style={styles.radiusHeader}>
          <Icon name="location-searching" size={20} color="#4CAF50" />
          <Text variant="bodyMedium" style={styles.radiusLabel}>
            Search Radius: {searchRadius} km
          </Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.radiusChipsContainer}
        >
          {[10, 50, 100, 150, 200, 250, 300].map(radius => (
            <Chip
              key={radius}
              selected={searchRadius === radius}
              mode={searchRadius === radius ? 'flat' : 'outlined'}
              onPress={() => {
                setSearchRadius(radius);
                loadNearbyDealers();
              }}
              style={[
                styles.radiusChip,
                searchRadius === radius && styles.radiusChipSelected,
              ]}
              textStyle={styles.radiusChipText}
            >
              {radius} km
            </Chip>
          ))}
        </ScrollView>

        <Searchbar
          placeholder="Search products (e.g. fertilizer, seed, fungicide)"
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchBar}
        />
      </View>
      <FlatList
        data={filteredWarehouses}
        renderItem={renderWarehouse}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="store" size={64} color="#708090" />
            <Text variant="titleMedium" style={styles.emptyText}>
              {searchQuery.trim() ? 'No matching dealers or products found' : 'No dealers found nearby'}
            </Text>
            <Text variant="bodyMedium" style={styles.emptySubtext}>
              {searchQuery.trim()
                ? 'Try a different product, dealer, or warehouse name'
                : 'Try expanding your search radius or check back later'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  radiusFilterContainer: {
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingTop: 15,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modeToggle: {
    marginBottom: 10,
  },
  radiusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  radiusLabel: {
    color: '#000',
    marginLeft: 8,
    fontWeight: '600',
  },
  radiusChipsContainer: {
    flexDirection: 'row',
  },
  radiusChip: {
    marginRight: 8,
    backgroundColor: '#f5f5f5',
  },
  radiusChipSelected: {
    backgroundColor: '#4CAF50',
  },
  radiusChipText: {
    fontSize: 12,
  },
  searchBar: {
    marginTop: 12,
    backgroundColor: 'white',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 15,
    color: '#000',
  },
  errorText: {
    marginTop: 15,
    textAlign: 'center',
    color: '#000',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#4CAF50',
  },
  listContent: {
    padding: 15,
  },
  card: {
    marginBottom: 15,
    backgroundColor: 'white',
    elevation: 2,
  },
  warehouseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  warehouseInfo: {
    flex: 1,
  },
  dealerName: {
    color: '#000',
    marginTop: 5,
  },
  ratingText: {
    color: '#000',
    marginTop: 4,
  },
  titleText: {
    color: '#000',
  },
  bodyText: {
    color: '#000',
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  address: {
    color: '#000',
    flex: 1,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  productsSection: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  productsTitle: {
    fontWeight: '600',
    marginBottom: 10,
    color: '#000',
  },
  productRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  productPrice: {
    color: '#4CAF50',
    fontWeight: '600',
  },
  moreProducts: {
    color: '#000',
    marginTop: 5,
    fontStyle: 'italic',
  },
  rateButton: {
    marginTop: 15,
    backgroundColor: '#4CAF50',
  },
  interactionButton: {
    marginTop: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 20,
    color: '#000',
  },
  emptySubtext: {
    marginTop: 5,
    color: '#000',
    textAlign: 'center',
  },
});

export default NearbyDealersScreen;

