import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, Button, FAB, Chip } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { fieldService } from '../../services/fieldService';
import { advisoryService } from '../../services/advisoryService';
import { Field, CropStage } from '../../types';
import { format } from 'date-fns';
import Icon from 'react-native-vector-icons/MaterialIcons';

const FieldsScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadFields();
    }, [])
  );

  const loadFields = async () => {
    if (!user) return;

    try {
      const fieldsData = await fieldService.getFieldsByFarmer(user.id);
      setFields(fieldsData);
    } catch (error) {
      console.error('Failed to load fields:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadFields();
  };

  const getCurrentStage = (field: Field): CropStage => {
    return advisoryService.getCurrentStage(field);
  };

  const renderField = ({ item }: { item: Field }) => {
    const stage = getCurrentStage(item);
    const stageName = stage.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());

    return (
      <Card
        style={styles.card}
        onPress={() =>
          navigation.navigate(
            'Advisories' as never,
            { fieldId: item.id, fieldName: item.name } as never,
          )
        }>
        <Card.Content>
          <View style={styles.fieldHeader}>
            <Text variant="titleLarge" style={styles.titleText}>{item.name}</Text>
            <Chip icon="sprout" mode="outlined" compact>
              {item.variety}
            </Chip>
          </View>
          <View style={styles.fieldInfo}>
            <View style={styles.infoRow}>
              <Icon name="calendar-today" size={16} color="#708090" style={{ marginRight: 8 }} />
              <Text variant="bodyMedium" style={styles.infoText}>
                Planted: {format(item.plantingDate, 'MMM dd, yyyy')}
              </Text>
            </View>
            {item.location.address && (
              <View style={styles.infoRow}>
                <Icon name="location-on" size={16} color="#708090" style={{ marginRight: 8 }} />
                <Text variant="bodyMedium" style={styles.infoText} numberOfLines={1}>
                  {item.location.address}
                </Text>
              </View>
            )}
            <View style={styles.infoRow}>
              <Icon name="timeline" size={16} color="#4CAF50" style={{ marginRight: 8 }} />
              <Text variant="bodyMedium" style={[styles.infoText, styles.stageText]}>
                Current Stage: {stageName}
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={fields}
        renderItem={renderField}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="agriculture" size={64} color="#708090" />
            <Text variant="titleMedium" style={styles.emptyText}>
              No fields yet
            </Text>
            <Text variant="bodyMedium" style={styles.emptySubtext}>
              Add your first field to get started
            </Text>
          </View>
        }
      />
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('AddField' as never)}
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
  fieldHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  fieldInfo: {
  },
  titleText: {
    color: '#000',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoText: {
    color: '#000',
  },
  stageText: {
    color: '#4CAF50',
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
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#4CAF50',
  },
});

export default FieldsScreen;

