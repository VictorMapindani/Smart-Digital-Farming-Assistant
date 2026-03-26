import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Text, Button, FAB } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { dealerService } from '../../services/dealerService';
import { Warehouse } from '../../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

const DealerHomeScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    if (!user) return;

    try {
      const warehousesData = await dealerService.getWarehousesByDealer(user.id);
      setWarehouses(warehousesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <View style={styles.header}>
          <Text variant="headlineMedium" style={styles.greeting}>
            Welcome, {user?.name}!
          </Text>
          <Text variant="bodyMedium" style={styles.subtitle}>
            Manage your warehouses and products
          </Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content>
              <Text variant="titleLarge" style={styles.statNumber}>
                {warehouses.length}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>Warehouses</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content>
              <Icon name="star" size={32} color="#708090" />
              <Text variant="titleLarge" style={styles.statNumber}>
                {user?.rating?.toFixed(1) || '0.0'}
              </Text>
              <Text variant="bodySmall" style={styles.statLabel}>Rating</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Quick Actions
          </Text>
          <View style={styles.actionsGrid}>
            <Button
              mode="contained"
              icon="warehouse"
              onPress={() => navigation.navigate('Warehouses' as never)}
              style={styles.actionButton}>
              Manage Warehouses
            </Button>
            <Button
              mode="outlined"
              icon="package-variant"
              onPress={() => navigation.navigate('Products' as never)}
              textColor="#000"
              style={styles.actionButton}>
              Manage Products
            </Button>
            <Button
              mode="outlined"
              icon="bullhorn"
              onPress={() => navigation.navigate('Requests' as never)}
              textColor="#000"
              style={styles.actionButton}>
              View Nearby Requests
            </Button>
            <Button
              mode="outlined"
              icon="dashboard"
              onPress={() => navigation.navigate('Dashboard' as never)}
              textColor="#000"
              style={styles.actionButton}>
              View Dashboard
            </Button>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: '#4CAF50',
  },
  greeting: {
    color: 'white',
    fontWeight: 'bold',
  },
  subtitle: {
    color: 'white',
    opacity: 0.9,
    marginTop: 5,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'white',
    alignItems: 'center',
    marginHorizontal: 5,
  },
  statNumber: {
    color: '#4CAF50',
    fontWeight: 'bold',
    marginTop: 10,
  },
  statLabel: {
    color: '#000',
  },
  section: {
    padding: 15,
  },
  sectionTitle: {
    marginBottom: 15,
    fontWeight: 'bold',
    color: '#000',
  },
  actionsGrid: {
  },
  actionButton: {
    marginBottom: 5,
  },
});

export default DealerHomeScreen;

