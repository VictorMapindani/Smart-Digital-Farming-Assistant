import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Text, ProgressBar } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { scanService } from '../../services/scanService';
import { fieldService } from '../../services/fieldService';
import Icon from 'react-native-vector-icons/MaterialIcons';

const FarmerDashboardScreen = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalScans: 0,
    healthyCount: 0,
    diseaseCount: 0,
    mostCommonDisease: 'None',
  });
  const [fieldCount, setFieldCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadDashboardData();
    }, [])
  );

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      const [scanStats, fields] = await Promise.all([
        scanService.getScanStatistics(user.id),
        fieldService.getFieldsByFarmer(user.id),
      ]);

      setStats(scanStats);
      setFieldCount(fields.length);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const healthyPercentage =
    stats.totalScans > 0
      ? (stats.healthyCount / stats.totalScans) * 100
      : 0;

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
              <Icon name="agriculture" size={32} color="#4CAF50" />
              <Text variant="headlineMedium" style={styles.statNumber}>
                {fieldCount}
              </Text>
              <Text variant="bodyMedium" style={styles.bodyText}>Fields</Text>
            </Card.Content>
          </Card>

          <Card style={styles.statCard}>
            <Card.Content>
              <Icon name="camera-alt" size={32} color="#2196F3" />
              <Text variant="headlineMedium" style={styles.statNumber}>
                {stats.totalScans}
              </Text>
              <Text variant="bodyMedium" style={styles.bodyText}>Total Scans</Text>
            </Card.Content>
          </Card>
        </View>

        {/* Health Status */}
        <Card style={styles.card}>
          <Card.Content>
            <Text variant="titleLarge" style={styles.cardTitle}>
              Crop Health Status
            </Text>
            <View style={styles.healthStats}>
              <View style={styles.healthRow}>
                <Text variant="bodyLarge" style={styles.bodyText}>Healthy Plants</Text>
                <Text variant="bodyLarge" style={styles.healthyText}>
                  {stats.healthyCount} ({healthyPercentage.toFixed(1)}%)
                </Text>
              </View>
              <ProgressBar
                progress={healthyPercentage / 100}
                color="#4CAF50"
                style={styles.progressBar}
              />
              <View style={styles.healthRow}>
                <Text variant="bodyLarge" style={styles.bodyText}>Diseases Detected</Text>
                <Text variant="bodyLarge" style={styles.diseaseText}>
                  {stats.diseaseCount}
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Most Common Disease */}
        {stats.mostCommonDisease !== 'None' && (
          <Card style={styles.card}>
            <Card.Content>
              <Text variant="titleLarge" style={styles.cardTitle}>
                Most Common Issue
              </Text>
              <Text variant="headlineSmall" style={styles.diseaseName}>
                {stats.mostCommonDisease}
              </Text>
              <Text variant="bodyMedium" style={styles.diseaseNote}>
                This is the most frequently detected disease in your scans. Consider
                implementing preventive measures.
              </Text>
            </Card.Content>
          </Card>
        )}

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
                Based on {user.totalRatings || 0} ratings from dealers
              </Text>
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
  healthStats: {
  },
  healthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  healthyText: {
    color: '#000',
    fontWeight: '600',
  },
  diseaseText: {
    color: '#000',
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginVertical: 10,
  },
  diseaseName: {
    color: '#000',
    fontWeight: 'bold',
    marginVertical: 10,
  },
  diseaseNote: {
    color: '#000',
    lineHeight: 20,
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
  bodyText: {
    color: '#000',
  },
  ratingNote: {
    color: '#000',
    marginTop: 5,
  },
});

export default FarmerDashboardScreen;

