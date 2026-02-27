import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { dealerService } from '../../services/dealerService';
import { locationService } from '../../services/locationService';
import { getClosestDistrict } from '../../constants/districtCoords';
import { Warehouse } from '../../types';

const AddWarehouseScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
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
    if (!name || !address) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!user) return;

    setLoading(true);
    try {
      const hasPermission = await locationService.requestPermissions();
      if (!hasPermission) {
        console.warn('Location permission denied, using default location');
      }

      const location = await locationService.getCurrentLocation();

      const warehouseData: Omit<Warehouse, 'id' | 'createdAt'> = {
        dealerId: user.id,
        name,
        location: {
          latitude: location.latitude,
          longitude: location.longitude,
          address,
        },
        phone: phone || undefined,
      };

      await dealerService.createWarehouse(warehouseData);
      Alert.alert('Success', 'Warehouse added successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add warehouse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <TextInput
          label="Warehouse Name *"
          value={name}
          onChangeText={setName}
          mode="outlined"
          textColor="#000"
          style={styles.input}
        />

        <TextInput
          label="Address *"
          value={address}
          onChangeText={setAddress}
          mode="outlined"
          multiline
          numberOfLines={3}
          textColor="#000"
          style={styles.input}
        />

        <TextInput
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          mode="outlined"
          keyboardType="phone-pad"
          textColor="#000"
          style={styles.input}
        />

        <Button
          mode="outlined"
          icon="map-marker"
          onPress={handleGetLocation}
          loading={gettingLocation}
          textColor="#000"
          style={styles.locationButton}>
          Get Current Location
        </Button>

        <Button
          mode="contained"
          onPress={handleSave}
          loading={loading}
          disabled={loading}
          style={styles.saveButton}>
          Save Warehouse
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

export default AddWarehouseScreen;

