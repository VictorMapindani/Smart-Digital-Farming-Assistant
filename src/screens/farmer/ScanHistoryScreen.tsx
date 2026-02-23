import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Image, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import { Card, Text, Chip, FAB, Button } from 'react-native-paper';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { scanService } from '../../services/scanService';
import { offlineSyncService } from '../../services/offlineSyncService';
import { dealService } from '../../services/dealService';
import { DiseaseScan } from '../../types';
import { format } from 'date-fns';
import Icon from 'react-native-vector-icons/MaterialIcons';

type FarmerInteraction = {
  dealerId: string;
  dealerName: string;
  createdAt: Date;
};

const ScanHistoryScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [scans, setScans] = useState<DiseaseScan[]>([]);
  const [interactions, setInteractions] = useState<FarmerInteraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [syncingPending, setSyncingPending] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadScans();
    }, [])
  );

  const loadScans = async () => {
    if (!user) return;

    try {
      const [scansData, pendingCount, interactionsData] = await Promise.all([
        scanService.getScansByFarmer(user.id),
        offlineSyncService.getPendingScanCount(),
        dealService.getCompletedDealerInteractionsForFarmer(user.id),
      ]);

      setScans(scansData);
      setPendingSyncCount(pendingCount);
      setInteractions(interactionsData);
    } catch (error) {
      console.error('Failed to load scans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRateDealerFromHistory = () => {
    if (interactions.length === 0) {
      Alert.alert('No Interaction Marked', 'Mark a completed deal/interaction with a dealer first.');
      return;
    }

    if (interactions.length === 1) {
      navigation.navigate('Rating' as never, { userId: interactions[0].dealerId } as never);
      return;
    }

    const buttons = interactions.slice(0, 5).map(item => ({
      text: item.dealerName,
      onPress: () => navigation.navigate('Rating' as never, { userId: item.dealerId } as never),
    }));

    Alert.alert('Choose Dealer', 'Select a dealer to rate:', [
      ...buttons,
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const renderScan = ({ item }: { item: DiseaseScan }) => {
    const isHealthy = item.diseaseName === 'Healthy';

    return (
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.scanHeader}>
            <Text variant="titleMedium" style={styles.titleText}>{item.diseaseName}</Text>
            <Chip
              icon={isHealthy ? 'check-circle' : 'warning'}
              mode={isHealthy ? 'flat' : 'outlined'}
              textStyle={styles.chipText}
              style={isHealthy ? styles.healthyChip : styles.diseaseChip}>
              {item.confidence}%
            </Chip>
          </View>
          {item.imageUri && (
            <Image source={{ uri: item.imageUri }} style={styles.scanImage} />
          )}
          <Text variant="bodySmall" style={styles.date}>
            {format(item.createdAt, 'MMM dd, yyyy HH:mm')}
          </Text>
          <Text variant="bodyMedium" style={styles.advice}>
            {item.advice}
          </Text>
          {interactions.length > 0 ? (
            <Button
              mode="outlined"
              icon="star"
              onPress={handleRateDealerFromHistory}
              style={styles.rateDealerButton}>
              Rate Dealer
            </Button>
          ) : (
            <Text variant="bodySmall" style={styles.interactionHint}>
              Mark a completed dealer interaction first to rate from history.
            </Text>
          )}
        </Card.Content>
      </Card>
    );
  };

  const handleManualSync = async () => {
    if (syncingPending) {
      return;
    }

    setSyncingPending(true);
    try {
      await offlineSyncService.syncPendingScans();
      await loadScans();
    } catch (error) {
      console.error('Failed manual sync:', error);
    } finally {
      setSyncingPending(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#708090" />
        <Text variant="bodyMedium" style={styles.loadingText}>
          Loading scan history...
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={scans}
        renderItem={renderScan}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          pendingSyncCount > 0 ? (
            <TouchableOpacity
              style={styles.pendingBanner}
              onPress={handleManualSync}
              activeOpacity={0.8}
              disabled={syncingPending}>
              {syncingPending ? (
                <ActivityIndicator size="small" color="#708090" />
              ) : (
                <Icon name="sync" size={18} color="#708090" />
              )}
              <Text variant="bodyMedium" style={styles.pendingText}>
                {syncingPending
                  ? 'Syncing pending scans...'
                  : `${pendingSyncCount} scan${pendingSyncCount === 1 ? '' : 's'} waiting to sync • tap to sync now`}
              </Text>
            </TouchableOpacity>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="camera-alt" size={64} color="#708090" />
            <Text variant="titleMedium" style={styles.emptyText}>
              No scans yet
            </Text>
            <Text variant="bodyMedium" style={styles.emptySubtext}>
              Start detecting diseases to see your scan history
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 15,
    color: '#000',
  },
  listContent: {
    padding: 15,
  },
  pendingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: '#E3E8EC',
  },
  pendingText: {
    color: '#000',
  },
  card: {
    marginBottom: 15,
    backgroundColor: 'white',
    elevation: 2,
  },
  scanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    color: '#000',
  },
  healthyChip: {
    backgroundColor: '#4CAF50',
  },
  diseaseChip: {
    backgroundColor: '#708090',
  },
  chipText: {
    color: '#000',
  },
  titleText: {
    color: '#000',
  },
  scanImage: {
    width: '100%',
    height: 200,
    resizeMode: 'contain',
    marginVertical: 10,
    borderRadius: 5,
  },
  date: {
    color: '#000',
    marginBottom: 10,
  },
  advice: {
    lineHeight: 20,
    color: '#000',
  },
  rateDealerButton: {
    marginTop: 12,
  },
  interactionHint: {
    marginTop: 10,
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
});

export default ScanHistoryScreen;

