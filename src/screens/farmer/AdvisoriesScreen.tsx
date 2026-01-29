import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { Card, Text, Chip, Button } from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { fieldService } from '../../services/fieldService';
import { advisoryService } from '../../services/advisoryService';
import { CropAdvisory, Field } from '../../types';
import { format } from 'date-fns';
import Icon from 'react-native-vector-icons/MaterialIcons';

const AdvisoriesScreen = () => {
  const { user } = useAuth();
  const [advisories, setAdvisories] = useState<CropAdvisory[]>([]);
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      loadAdvisories();
    }, [])
  );

  const loadAdvisories = async () => {
    if (!user) return;

    try {
      const fieldsData = await fieldService.getFieldsByFarmer(user.id);
      setFields(fieldsData);

      // Get advisories for all fields
      const allAdvisories: CropAdvisory[] = [];
      for (const field of fieldsData) {
        const fieldAdvisories = await advisoryService.getAdvisoriesByField(
          field.id,
        );
        allAdvisories.push(...fieldAdvisories);
      }

      // Sort by date (newest first)
      allAdvisories.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );

      setAdvisories(allAdvisories);

      // Check and create new advisories
      await advisoryService.checkAndCreateAdvisories(fieldsData);
    } catch (error) {
      console.error('Failed to load advisories:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFieldName = (fieldId: string): string => {
    const field = fields.find(f => f.id === fieldId);
    return field?.name || 'Unknown Field';
  };

  const handleMarkAsRead = async (advisoryId: string) => {
    try {
      await advisoryService.markAsRead(advisoryId);
      setAdvisories(prev =>
        prev.map(a => (a.id === advisoryId ? { ...a, read: true } : a)),
      );
    } catch (error) {
      console.error('Failed to mark as read:', error);
    }
  };

  const renderAdvisory = ({ item }: { item: CropAdvisory }) => {
    const stageName = item.stage.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

    return (
      <Card style={[styles.card, !item.read && styles.unreadCard]}>
        <Card.Content>
          <View style={styles.advisoryHeader}>
            <View style={styles.headerLeft}>
              <Text variant="titleLarge">{item.title}</Text>
              <Text variant="bodySmall" style={styles.fieldName}>
                {getFieldName(item.fieldId)}
              </Text>
            </View>
            {!item.read && (
              <Chip icon="fiber-new" mode="flat" style={styles.newChip}>
                New
              </Chip>
            )}
          </View>

          <Chip icon="timeline" mode="outlined" style={styles.stageChip}>
            {stageName}
          </Chip>

          <Text variant="bodySmall" style={styles.date}>
            {format(item.createdAt, 'MMM dd, yyyy')} • Day {item.daysSincePlanting} after planting
          </Text>

          <Text variant="bodyMedium" style={styles.message}>
            {item.message}
          </Text>

          {!item.read && (
            <Button
              mode="text"
              onPress={() => handleMarkAsRead(item.id)}
              style={styles.markReadButton}>
              Mark as Read
            </Button>
          )}
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={advisories}
        renderItem={renderAdvisory}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="notifications-none" size={64} color="#ccc" />
            <Text variant="titleMedium" style={styles.emptyText}>
              No advisories yet
            </Text>
            <Text variant="bodyMedium" style={styles.emptySubtext}>
              Advisories will appear here as your crops progress through different stages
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
  listContent: {
    padding: 15,
  },
  card: {
    marginBottom: 15,
    backgroundColor: 'white',
    elevation: 2,
  },
  unreadCard: {
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  advisoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  headerLeft: {
    flex: 1,
  },
  fieldName: {
    color: '#666',
    marginTop: 5,
  },
  newChip: {
    backgroundColor: '#4CAF50',
  },
  stageChip: {
    marginTop: 10,
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  date: {
    color: '#666',
    marginBottom: 15,
  },
  message: {
    lineHeight: 22,
    marginBottom: 10,
  },
  markReadButton: {
    alignSelf: 'flex-start',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 20,
    color: '#666',
  },
  emptySubtext: {
    marginTop: 5,
    color: '#999',
    textAlign: 'center',
  },
});

export default AdvisoriesScreen;

