import React, { useState } from 'react';
import { StyleSheet, View, FlatList } from 'react-native';
import { Card, Chip, SegmentedButtons, Text, Button } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { useDealerNearbyRequests } from '../../hooks/useRequests';
import { DealerNearbyRequest } from '../../types';

const DealerRequestsScreen = () => {
    const navigation = useNavigation();
    const { user } = useAuth();
    const [radiusKm, setRadiusKm] = useState('50');

    const radiusValue = Number(radiusKm) || 50;
    const { requests, loading, error } = useDealerNearbyRequests(user?.id, radiusValue);

    return (
        <View style={styles.container}>
            <View style={styles.filterContainer}>
                <Text variant="titleMedium" style={styles.filterTitle}>Nearby Requests</Text>
                <SegmentedButtons
                    value={radiusKm}
                    onValueChange={setRadiusKm}
                    buttons={[
                        { value: '20', label: '20km' },
                        { value: '50', label: '50km' },
                        { value: '100', label: '100km' },
                        { value: '200', label: '200km' },
                        { value: '300', label: '300km' },
                    ]}
                    style={styles.segmented}
                />
            </View>

            <FlatList
                data={requests}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text variant="titleMedium" style={styles.emptyText}>
                            {loading ? 'Loading requests...' : 'No open requests in your radius'}
                        </Text>
                        {error ? <Text style={styles.errorText}>{error}</Text> : null}
                    </View>
                }
                renderItem={({ item }: { item: DealerNearbyRequest }) => (
                    <Card style={styles.card}>
                        <Card.Content>
                            <View style={styles.headerRow}>
                                <Text variant="titleMedium" style={styles.productName}>{item.product_name}</Text>
                                <Chip>{item.distanceKm.toFixed(1)} km</Chip>
                            </View>

                            <Text style={styles.meta}>Category: {item.category}</Text>
                            <Text style={styles.meta}>Quantity: {item.quantity}</Text>
                            <Text style={styles.meta}>Budget: {item.budget ? `$${item.budget}` : 'Not specified'}</Text>
                            <Text style={styles.meta}>Farmer: {item.farmerName}</Text>

                            <Button
                                mode="contained"
                                style={styles.respondButton}
                                onPress={() => (navigation as any).navigate('DealerOffer', { requestId: item.id })}>
                                Send Offer
                            </Button>
                        </Card.Content>
                    </Card>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    filterContainer: {
        padding: 12,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    filterTitle: {
        color: '#000',
        fontWeight: '700',
        marginBottom: 8,
    },
    segmented: {
        marginBottom: 2,
    },
    listContent: {
        padding: 12,
    },
    card: {
        marginBottom: 10,
        backgroundColor: 'white',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    productName: {
        color: '#000',
        fontWeight: '600',
    },
    meta: {
        color: '#333',
        marginTop: 4,
    },
    respondButton: {
        marginTop: 12,
        backgroundColor: '#4CAF50',
    },
    emptyContainer: {
        marginTop: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#000',
    },
    errorText: {
        marginTop: 8,
        color: '#B00020',
    },
});

export default DealerRequestsScreen;
