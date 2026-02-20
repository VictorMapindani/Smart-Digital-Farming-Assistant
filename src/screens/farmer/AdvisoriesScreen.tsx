import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, Alert } from 'react-native';
import { Card, Text, Chip, Button } from 'react-native-paper';
import { useFocusEffect, useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { fieldService } from '../../services/fieldService';
import { advisoryService } from '../../services/advisoryService';
import { CropAdvisory, Field } from '../../types';
import { format } from 'date-fns';
import Icon from 'react-native-vector-icons/MaterialIcons';

const AdvisoriesScreen = () => {
  const route = useRoute();
  const selectedFieldId = (route.params as any)?.fieldId as string | undefined;
  const selectedFieldNameFromParams = (route.params as any)?.fieldName as string | undefined;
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

      const filteredAdvisories = selectedFieldId
        ? allAdvisories.filter(a => a.fieldId === selectedFieldId)
        : allAdvisories;

      setAdvisories(filteredAdvisories);

      // Check and create new advisories
      const newAdvisories = await advisoryService.checkAndCreateAdvisories(fieldsData);

      // Notify user if new advisories were generated
      if (newAdvisories.length > 0 && !selectedFieldId) {
        const fieldName = fieldsData.find(f => f.id === newAdvisories[0].fieldId)?.name || 'Your field';
        const stageName = newAdvisories[0].stage.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

        Alert.alert(
          '🌱 New Advisory',
          `Your ${fieldName} has entered the ${stageName} stage. Check your advisories for recommendations.`,
          [{ text: 'OK' }]
        );
      }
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

  const selectedFieldName = selectedFieldId
    ? selectedFieldNameFromParams || getFieldName(selectedFieldId)
    : undefined;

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
              <Text variant="titleLarge" style={styles.titleText}>{item.title}</Text>
              <Text variant="bodySmall" style={styles.fieldName}>
                {getFieldName(item.fieldId)}
              </Text>
            </View>
            {!item.read && (
              <Chip icon="new-box" mode="flat" style={styles.newChip}>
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
        ListHeaderComponent={
          selectedFieldId ? (
            <View style={styles.selectedFieldHeader}>
              <Text variant="titleMedium" style={styles.selectedFieldTitle}>
                Recommendations for: {selectedFieldName}
              </Text>
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="notifications-none" size={64} color="#708090" />
            <Text variant="titleMedium" style={styles.emptyText}>
              No advisories yet
            </Text>
            <Text variant="bodyMedium" style={styles.emptySubtext}>
              {selectedFieldId
                ? 'No recommendations found for this field yet'
                : 'Advisories will appear here as your crops progress through different stages'}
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
    color: '#000',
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
    color: '#000',
    marginBottom: 15,
  },
  message: {
    lineHeight: 22,
    marginBottom: 10,
    color: '#000',
  },
  titleText: {
    color: '#000',
  },
  markReadButton: {
    alignSelf: 'flex-start',
  },
  selectedFieldHeader: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  selectedFieldTitle: {
    color: '#000',
    fontWeight: '600',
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

export default AdvisoriesScreen;

