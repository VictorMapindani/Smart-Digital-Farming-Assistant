import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Text, SegmentedButtons } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { dealerService } from '../../services/dealerService';
import { Product, Warehouse } from '../../types';

const AddProductScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('kg');
  const [description, setDescription] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [inStock, setInStock] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadWarehouses();
  }, []);

  const loadWarehouses = async () => {
    if (!user) return;

    try {
      const warehousesData = await dealerService.getWarehousesByDealer(user.id);
      setWarehouses(warehousesData);
      if (warehousesData.length > 0) {
        setWarehouseId(warehousesData[0].id);
      }
    } catch (error) {
      console.error('Failed to load warehouses:', error);
    }
  };

  const handleSave = async () => {
    if (!name || !category || !price) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!warehouseId) {
      Alert.alert('Error', 'Please create a warehouse first before adding products');
      return;
    }

    if (!user) return;

    setLoading(true);
    try {
      const productData: Omit<Product, 'id' | 'createdAt'> = {
        dealerId: user.id,
        warehouseId,
        name,
        category,
        price: parseFloat(price),
        unit,
        description: description || undefined,
        inStock,
      };

      await dealerService.createProduct(productData);
      Alert.alert('Success', 'Product added successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <TextInput
          label="Product Name *"
          value={name}
          onChangeText={setName}
          mode="outlined"
          textColor="#000"
          style={styles.input}
        />

        <TextInput
          label="Category *"
          value={category}
          onChangeText={setCategory}
          mode="outlined"
          placeholder="e.g., Fertilizer, Pesticide, Seeds"
          textColor="#000"
          style={styles.input}
        />

        <View style={styles.row}>
          <TextInput
            label="Price *"
            value={price}
            onChangeText={setPrice}
            mode="outlined"
            keyboardType="decimal-pad"
            textColor="#000"
            style={[styles.input, styles.priceInput, { marginRight: 10 }]}
          />
          <TextInput
            label="Unit"
            value={unit}
            onChangeText={setUnit}
            mode="outlined"
            textColor="#000"
            style={[styles.input, styles.unitInput]}
          />
        </View>

        <TextInput
          label="Description"
          value={description}
          onChangeText={setDescription}
          mode="outlined"
          multiline
          numberOfLines={3}
          textColor="#000"
          style={styles.input}
        />

        {warehouses.length > 0 ? (
          <View style={styles.warehouseSection}>
            <Text variant="bodyLarge" style={styles.label}>
              Warehouse *
            </Text>
            {warehouses.map(warehouse => (
              <Button
                key={warehouse.id}
                mode={warehouseId === warehouse.id ? 'contained' : 'outlined'}
                onPress={() => setWarehouseId(warehouse.id)}
                textColor={warehouseId === warehouse.id ? '#fff' : '#000'}
                style={styles.warehouseButton}>
                {warehouse.name}
              </Button>
            ))}
          </View>
        ) : (
          <View style={styles.noWarehouseSection}>
            <Text variant="bodyLarge" style={styles.warningText}>
              ⚠️ No warehouse found
            </Text>
            <Text variant="bodyMedium" style={styles.warningSubtext}>
              You need to create a warehouse before adding products
            </Text>
            <Button
              mode="contained"
              onPress={() => navigation.navigate('AddWarehouse' as never)}
              style={styles.addWarehouseButton}>
              Add Warehouse
            </Button>
          </View>
        )}

        <SegmentedButtons
          value={inStock ? 'inStock' : 'outOfStock'}
          onValueChange={value => setInStock(value === 'inStock')}
          buttons={[
            { value: 'inStock', label: 'In Stock' },
            { value: 'outOfStock', label: 'Out of Stock' },
          ]}
          style={styles.segmentedButtons}
        />

        <Button
          mode="contained"
          onPress={handleSave}
          loading={loading}
          disabled={loading}
          style={styles.saveButton}>
          Save Product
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
  row: {
    flexDirection: 'row',
  },
  priceInput: {
    flex: 2,
  },
  unitInput: {
    flex: 1,
  },
  warehouseSection: {
    marginBottom: 15,
  },
  noWarehouseSection: {
    marginBottom: 15,
    padding: 20,
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    alignItems: 'center',
  },
  warningText: {
    color: '#000',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  warningSubtext: {
    color: '#000',
    textAlign: 'center',
    marginBottom: 15,
  },
  addWarehouseButton: {
    backgroundColor: '#FF9800',
  },
  label: {
    marginBottom: 10,
    fontWeight: '600',
    color: '#000',
  },
  warehouseButton: {
    marginBottom: 10,
  },
  segmentedButtons: {
    marginBottom: 20,
  },
  saveButton: {
    marginTop: 10,
    paddingVertical: 5,
    backgroundColor: '#4CAF50',
  },
});

export default AddProductScreen;

