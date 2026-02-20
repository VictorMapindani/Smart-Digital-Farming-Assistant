import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, FAB } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { dealerService } from '../../services/dealerService';
import { Warehouse } from '../../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

const WarehousesScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadWarehouses();
    }, [])
  );

  const loadWarehouses = async () => {
    if (!user) return;

    try {
      const warehousesData = await dealerService.getWarehousesByDealer(user.id);
      setWarehouses(warehousesData);
    } catch (error) {
      console.error('Failed to load warehouses:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadWarehouses();
  };

  const renderWarehouse = ({ item }: { item: Warehouse }) => {
    return (
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.warehouseHeader}>
            <Text variant="titleLarge" style={styles.warehouseName}>{item.name}</Text>
          </View>
          {item.location.address && (
            <View style={styles.infoRow}>
              <Icon name="location-on" size={16} color="#708090" style={{ marginRight: 8 }} />
              <Text variant="bodyMedium" style={styles.infoText} numberOfLines={2}>
                {item.location.address}
              </Text>
            </View>
          )}
          {item.phone && (
            <View style={styles.infoRow}>
              <Icon name="phone" size={16} color="#708090" style={{ marginRight: 8 }} />
              <Text variant="bodyMedium" style={styles.phoneText}>{item.phone}</Text>
            </View>
          )}
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={warehouses}
        renderItem={renderWarehouse}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="warehouse" size={64} color="#708090" />
            <Text variant="titleMedium" style={styles.emptyText}>
              No warehouses yet
            </Text>
            <Text variant="bodyMedium" style={styles.emptySubtext}>
              Add your first warehouse to get started
            </Text>
          </View>
        }
      />
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('AddWarehouse' as never)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
    marginBottom: 10,
  },
  warehouseName: {
    color: '#000',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  infoText: {
    color: '#000',
    flex: 1,
  },
  phoneText: {
    color: '#000',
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
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#4CAF50',
  },
});

export default WarehousesScreen;

