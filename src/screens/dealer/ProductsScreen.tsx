import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Card, Text, FAB, Chip, Searchbar } from 'react-native-paper';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { dealerService } from '../../services/dealerService';
import { Product } from '../../types';
import Icon from 'react-native-vector-icons/MaterialIcons';

const ProductsScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadProducts();
    }, [])
  );

  const loadProducts = async () => {
    if (!user) return;

    try {
      const productsData = await dealerService.getProductsByDealer(user.id);
      setProducts(productsData);
    } catch (error) {
      console.error('Failed to load products:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const filteredProducts = products.filter(product => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;

    return (
      product.name.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query) ||
      product.description?.toLowerCase().includes(query)
    );
  });

  const renderProduct = ({ item }: { item: Product }) => {
    return (
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.productHeader}>
            <Text variant="titleLarge" style={styles.productName}>{item.name}</Text>
            <Chip
              icon={item.inStock ? 'check-circle' : 'cancel'}
              mode={item.inStock ? 'flat' : 'outlined'}
              textStyle={styles.chipText}
              style={item.inStock ? styles.inStockChip : styles.outOfStockChip}>
              {item.inStock ? 'In Stock' : 'Out of Stock'}
            </Chip>
          </View>
          <Text variant="bodyMedium" style={styles.category}>
            {item.category}
          </Text>
          <Text variant="headlineSmall" style={styles.price}>
            ${item.price} / {item.unit}
          </Text>
          {item.description && (
            <Text variant="bodySmall" style={styles.description}>
              {item.description}
            </Text>
          )}
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search products"
        value={searchQuery}
        onChangeText={setSearchQuery}
        style={styles.searchBar}
      />

      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon name="inventory" size={64} color="#708090" />
            <Text variant="titleMedium" style={styles.emptyText}>
              {searchQuery.trim() ? 'No matching products' : 'No products yet'}
            </Text>
            <Text variant="bodyMedium" style={styles.emptySubtext}>
              {searchQuery.trim()
                ? 'Try a different name or category'
                : 'Add your first product to get started'}
            </Text>
          </View>
        }
      />
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('AddProduct' as never)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchBar: {
    marginHorizontal: 15,
    marginTop: 12,
    marginBottom: 4,
    backgroundColor: 'white',
  },
  listContent: {
    padding: 15,
  },
  card: {
    marginBottom: 15,
    backgroundColor: 'white',
    elevation: 2,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  productName: {
    color: '#000',
  },
  chipText: {
    color: '#000',
  },
  inStockChip: {
    backgroundColor: '#4CAF50',
  },
  outOfStockChip: {
    backgroundColor: '#708090',
  },
  category: {
    color: '#000',
    marginBottom: 5,
  },
  price: {
    color: '#4CAF50',
    fontWeight: 'bold',
    marginTop: 5,
  },
  description: {
    color: '#000',
    marginTop: 10,
    lineHeight: 18,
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

export default ProductsScreen;

