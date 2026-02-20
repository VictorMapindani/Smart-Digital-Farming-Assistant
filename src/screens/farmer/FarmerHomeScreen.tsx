import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Card, Text, Button, FAB, Chip } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { fieldService } from '../../services/fieldService';
import { advisoryService } from '../../services/advisoryService';
import { scanService } from '../../services/scanService';
import { Field, CropAdvisory } from '../../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

const FarmerHomeScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [fields, setFields] = useState<Field[]>([]);
  const [advisories, setAdvisories] = useState<CropAdvisory[]>([]);
  const [stats, setStats] = useState({
    totalScans: 0,
    healthyCount: 0,
    diseaseCount: 0,
  });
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
      const [fieldsData, scanStats] = await Promise.all([
        fieldService.getFieldsByFarmer(user.id),
        scanService.getScanStatistics(user.id),
      ]);

      setFields(fieldsData);
      setStats(scanStats);

      // Get advisories for all fields
      const allAdvisories: CropAdvisory[] = [];
      for (const field of fieldsData) {
        const fieldAdvisories = await advisoryService.getAdvisoriesByField(
          field.id,
        );
        allAdvisories.push(...fieldAdvisories);
      }
      setAdvisories(
        allAdvisories
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, 5),
      );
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
            Manage your potato fields and monitor crop health
          </Text>
        </View>

        {/* Quick Stats */}
        <View style={styles.statsContainer}>
          <Card style={styles.statCard}>
            <Card.Content>
              <Text variant="titleLarge" style={styles.statNumber}>
                {fields.length}
              </Text>
              <Text variant="bodySmall">Fields</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content>
              <Text variant="titleLarge" style={styles.statNumber}>
                {stats.totalScans}
              </Text>
              <Text variant="bodySmall">Total Scans</Text>
            </Card.Content>
          </Card>
          <Card style={styles.statCard}>
            <Card.Content>
              <Text variant="titleLarge" style={styles.statNumber}>
                {stats.diseaseCount}
              </Text>
              <Text variant="bodySmall">Issues Found</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Recent Advisories */}
        {advisories.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text variant="titleLarge">Recent Advisories</Text>
              <Button
                mode="text"
                onPress={() => navigation.navigate('Advisories' as never)}>
                View All
              </Button>
            </View>
            {advisories.slice(0, 3).map(advisory => (
              <Card
                key={advisory.id}
                style={styles.card}
                onPress={() => navigation.navigate('Advisories' as never)}>
                <Card.Content>
                  <View style={styles.advisoryHeader}>
                    <Text variant="titleMedium">{advisory.title}</Text>
                    <Chip icon="info" mode="outlined" compact>
                      {advisory.stage.replace('_', ' ')}
                    </Chip>
                  </View>
                  <Text variant="bodySmall" numberOfLines={2}>
                    {advisory.message}
                  </Text>
                </Card.Content>
              </Card>
            ))}
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text variant="titleLarge" style={styles.sectionTitle}>
            Quick Actions
          </Text>
          <View style={styles.actionsGrid}>
            <Button
              mode="contained"
              icon="camera"
              onPress={() => navigation.navigate('Detect' as never)}
              style={styles.actionButton}>
              Detect Disease
            </Button>
            <Button
              mode="outlined"
              icon="history"
              onPress={() => navigation.navigate('ScanHistory' as never)}
              style={styles.actionButton}>
              View Scan History
            </Button>
            <Button
              mode="outlined"
              icon="store"
              onPress={() => navigation.navigate('Dealers' as never)}
              style={styles.actionButton}>
              Find Dealers
            </Button>
            <Button
              mode="outlined"
              icon="dashboard"
              onPress={() => navigation.navigate('Dashboard' as never)}
              style={styles.actionButton}>
              Dashboard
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
    marginHorizontal: 5,
  },
  statNumber: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  section: {
    padding: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    marginBottom: 15,
    fontWeight: 'bold',
  },
  card: {
    marginBottom: 10,
    backgroundColor: 'white',
  },
  advisoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  actionsGrid: {
  },
  actionButton: {
    marginBottom: 5,
  },
});

export default FarmerHomeScreen;

