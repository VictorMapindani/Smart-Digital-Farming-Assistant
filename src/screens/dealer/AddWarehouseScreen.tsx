import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { dealerService } from '../../services/dealerService';
import { locationService } from '../../services/locationService';
import { getClosestDistrict, ZIMBABWE_DISTRICT_COORDS } from '../../constants/districtCoords';
import { Warehouse } from '../../types';

const AddWarehouseScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('');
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
      const nearestDistrict = getClosestDistrict(location.latitude, location.longitude);
      setDistrict(nearestDistrict);
      Alert.alert('Location Retrieved', `District: ${nearestDistrict} selected`);
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setGettingLocation(false);
    }
  };

  const handleSave = async () => {
    if (!name || !district) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!user) return;

    setLoading(true);
    try {
      const districtCoord = ZIMBABWE_DISTRICT_COORDS.find(d => d.name === district);

      if (!districtCoord) {
        Alert.alert('Error', 'Invalid district selected');
        return;
      }

      const warehouseData: Omit<Warehouse, 'id' | 'createdAt'> = {
        dealerId: user.id,
        name,
        location: {
          latitude: districtCoord.latitude,
          longitude: districtCoord.longitude,
          address: district,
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

        <Text style={styles.districtLabel}>District *</Text>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={district}
            onValueChange={setDistrict}
            style={styles.picker}
          >
            <Picker.Item label="Select a district..." value="" />
            {ZIMBABWE_DISTRICT_COORDS.map(d => (
              <Picker.Item key={d.name} label={d.name} value={d.name} />
            ))}
          </Picker>
        </View>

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
  districtLabel: {
    marginBottom: 6,
    color: '#000',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
    backgroundColor: '#fff',
    marginBottom: 15,
  },
  picker: {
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
});

export default AddWarehouseScreen;

