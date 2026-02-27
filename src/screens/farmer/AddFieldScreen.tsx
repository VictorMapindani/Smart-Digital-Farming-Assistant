import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, Modal, Portal, List, Divider } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { fieldService } from '../../services/fieldService';
import { locationService } from '../../services/locationService';
import { getClosestDistrict } from '../../constants/districtCoords';
import { Field } from '../../types';
import { POTATO_VARIETIES } from '../../constants/potatoVarieties';

const AddFieldScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [variety, setVariety] = useState('');
  const [plantingDate, setPlantingDate] = useState('');
  const [area, setArea] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [varietyModalVisible, setVarietyModalVisible] = useState(false);

  const handleGetLocation = async () => {
    setGettingLocation(true);
    try {
      const hasPermission = await locationService.requestPermissions();
      if (!hasPermission) {
        console.warn('Location permission denied');
      }

      const location = await locationService.getCurrentLocation();
      const district = getClosestDistrict(location.latitude, location.longitude);
      const addressText = `${district} (Lat: ${location.latitude.toFixed(4)}, Lon: ${location.longitude.toFixed(4)})`;
      setAddress(addressText);
      Alert.alert('Location Retrieved', `District: ${district} auto-filled in address field`);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setGettingLocation(false);
    }
  };

  const handleSave = async () => {
    if (!name || !variety || !plantingDate) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!user) return;

    setLoading(true);
    try {
      // Get location (will use default if permission denied)
      const hasPermission = await locationService.requestPermissions();
      if (!hasPermission) {
        console.warn('Location permission denied, using default location');
      }

      const location = await locationService.getCurrentLocation();

      const fieldData: Omit<Field, 'id' | 'createdAt'> = {
        farmerId: user.id,
        name,
        variety,
        plantingDate: new Date(plantingDate),
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          address: address || undefined,
        },
        area: area ? parseFloat(area) : undefined,
      };

      await fieldService.createField(fieldData);
      Alert.alert('Success', 'Field added successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add field');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          <TextInput
            label="Field Name *"
            value={name}
            onChangeText={setName}
            mode="outlined"
            textColor="#000"
            style={styles.input}
          />

          <Text variant="bodyMedium" style={styles.varietyLabel}>
            Potato Variety *
          </Text>
          <Button
            mode="outlined"
            icon="chevron-down"
            onPress={() => setVarietyModalVisible(true)}
            style={styles.varietyButton}
            labelStyle={styles.varietyButtonText}>
            {variety || 'Select a variety'}
          </Button>

          <TextInput
            label="Planting Date *"
            value={plantingDate}
            onChangeText={setPlantingDate}
            mode="outlined"
            placeholder="YYYY-MM-DD"
            textColor="#000"
            style={styles.input}
          />

          <TextInput
            label="Area (hectares)"
            value={area}
            onChangeText={setArea}
            mode="outlined"
            keyboardType="decimal-pad"
            textColor="#000"
            style={styles.input}
          />

          <TextInput
            label="Address"
            value={address}
            onChangeText={setAddress}
            mode="outlined"
            multiline
            numberOfLines={2}
            textColor="#000"
            style={styles.input}
          />

          <Button
            mode="outlined"
            icon="map-marker"
            onPress={handleGetLocation}
            loading={gettingLocation}
            style={styles.locationButton}>
            Get Current Location
          </Button>

          <Button
            mode="contained"
            onPress={handleSave}
            loading={loading}
            disabled={loading}
            style={styles.saveButton}>
            Save Field
          </Button>
        </View>
      </ScrollView>

      <Portal>
        <Modal
          visible={varietyModalVisible}
          onDismiss={() => setVarietyModalVisible(false)}
          contentContainerStyle={styles.modalContent}>
          <Text variant="headlineSmall" style={styles.modalTitle}>
            Select Potato Variety
          </Text>
          <List.Section>
            {POTATO_VARIETIES.map((v, index) => (
              <View key={v}>
                <List.Item
                  title={v}
                  titleStyle={styles.dropdownItemText}
                  onPress={() => {
                    setVariety(v);
                    setVarietyModalVisible(false);
                  }}
                  left={props => (
                    variety === v ? (
                      <Text variant="labelLarge" style={{ color: '#4CAF50' }}>✓</Text>
                    ) : null
                  )}
                />
                {index < POTATO_VARIETIES.length - 1 && <Divider />}
              </View>
            ))}
          </List.Section>
        </Modal>
      </Portal>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  input: {
    marginBottom: 15,
    backgroundColor: 'white',
  },
  varietyLabel: {
    color: '#000',
    marginBottom: 6,
  },
  varietyButton: {
    marginBottom: 15,
    borderColor: '#bdbdbd',
    backgroundColor: 'white',
  },
  varietyButtonText: {
    color: '#000',
  },
  locationButton: {
    marginTop: 10,
    marginBottom: 20,
  },
  saveButton: {
    marginTop: 10,
    paddingVertical: 5,
    backgroundColor: '#4CAF50',
  },
  modalContent: {
    backgroundColor: 'white',
    margin: 20,
    borderRadius: 8,
    maxHeight: '70%',
    paddingHorizontal: 0,
  },
  modalTitle: {
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 10,
    color: '#000',
  },
  dropdownItemText: {
    color: '#000',
  },
});

export default AddFieldScreen;

