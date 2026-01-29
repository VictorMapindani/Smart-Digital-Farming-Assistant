import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { fieldService } from '../../services/fieldService';
import { locationService } from '../../services/locationService';
import { Field } from '../../types';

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

  const handleGetLocation = async () => {
    setGettingLocation(true);
    try {
      const hasPermission = await locationService.requestPermissions();
      if (!hasPermission) {
        console.warn('Location permission denied');
      }

      const location = await locationService.getCurrentLocation();
      // Auto-fill address with coordinates
      const addressText = `Lat: ${location.latitude.toFixed(4)}, Lon: ${location.longitude.toFixed(4)}`;
      setAddress(addressText);
      Alert.alert('Location Retrieved', `Location coordinates auto-filled in address field`);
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
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <TextInput
          label="Field Name *"
          value={name}
          onChangeText={setName}
          mode="outlined"
          style={styles.input}
        />

        <TextInput
          label="Potato Variety *"
          value={variety}
          onChangeText={setVariety}
          mode="outlined"
          placeholder="e.g., Burbank, Russet, Red Pontiac"
          style={styles.input}
        />

        <TextInput
          label="Planting Date *"
          value={plantingDate}
          onChangeText={setPlantingDate}
          mode="outlined"
          placeholder="YYYY-MM-DD"
          style={styles.input}
        />

        <TextInput
          label="Area (hectares)"
          value={area}
          onChangeText={setArea}
          mode="outlined"
          keyboardType="decimal-pad"
          style={styles.input}
        />

        <TextInput
          label="Address"
          value={address}
          onChangeText={setAddress}
          mode="outlined"
          multiline
          numberOfLines={2}
          style={styles.input}
        />

        <Button
          mode="outlined"
          icon="location-on"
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
  locationButton: {
    marginTop: 10,
    marginBottom: 20,
  },
  saveButton: {
    marginTop: 10,
    paddingVertical: 5,
    backgroundColor: '#4CAF50',
  },
});

export default AddFieldScreen;

