import React, { useMemo, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, View, FlatList } from 'react-native';
import { Button, Card, Chip, Text } from 'react-native-paper';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useOffers } from '../../hooks/useOffers';
import { useProductRequest } from '../../hooks/useRequests';
import { requestService } from '../../services/requestService';
import { FarmerOfferView } from '../../types';

const FarmerOffersScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const requestId: string | undefined = route?.params?.requestId;

    const [selectingOfferId, setSelectingOfferId] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const { request, loading: requestLoading } = useProductRequest(requestId);

    const requestLocation = useMemo(() => {
        if (!request) return undefined;
        return {
            lat: request.location.lat,
            lng: request.location.lng,
        };
    }, [request]);

    const { offers, loading: offersLoading } = useOffers(requestId, requestLocation);

    const onRefresh = async () => {
        setRefreshing(true);
        setRefreshing(false);
    };

    const handleSelectOffer = async (offerId: string) => {
        if (!request || request.status !== 'open') {
            Alert.alert('Unavailable', 'This request is no longer open.');
            return;
        }

        setSelectingOfferId(offerId);

        try {
            await requestService.closeRequestWithOffer(request.id, offerId);
            Alert.alert('Offer Selected', 'Your request is now closed. The dealer can proceed with fulfillment.');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to select offer');
        } finally {
            setSelectingOfferId(null);
        }
    };

    if (requestLoading || !request) {
        return (
            <View style={styles.centerContainer}>
                <Text>Loading request...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Card style={styles.requestSummaryCard}>
                <Card.Content>
                    <Text variant="titleMedium" style={styles.requestTitle}>{request.product_name}</Text>
                    <Text variant="bodyMedium" style={styles.requestMeta}>
                        Quantity: {request.quantity} | Category: {request.category}
                    </Text>
                    <Text variant="bodyMedium" style={styles.requestMeta}>
                        Budget: {request.budget ? `$${request.budget}` : 'Not specified'}
                    </Text>
                    <Chip mode={request.status === 'open' ? 'flat' : 'outlined'} style={styles.statusChip}>
                        {request.status.toUpperCase()}
                    </Chip>
                </Card.Content>
            </Card>

            <FlatList
                data={offers}
                keyExtractor={item => item.id}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                contentContainerStyle={styles.listContent}
                ListHeaderComponent={
                    <Text variant="titleMedium" style={styles.sectionTitle}>
                        Live Offers ({offers.length})
                    </Text>
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text variant="titleMedium" style={styles.emptyTitle}>
                            {offersLoading ? 'Listening for offers...' : 'No offers yet'}
                        </Text>
                        <Text variant="bodyMedium" style={styles.emptyText}>
                            Dealers in your radius will appear here in real time.
                        </Text>
                        <Button
                            mode="outlined"
                            style={styles.emptyButton}
                            onPress={() => (navigation as any).navigate('FarmerTabs')}>
                            View Nearby Dealers
                        </Button>
                    </View>
                }
                renderItem={({ item }: { item: FarmerOfferView }) => (
                    <Card style={styles.offerCard}>
                        <Card.Content>
                            <View style={styles.offerHeader}>
                                <Text variant="titleMedium" style={styles.offerDealer}>{item.dealerName}</Text>
                                <Text variant="titleLarge" style={styles.offerPrice}>${item.price}</Text>
                            </View>

                            <Text style={styles.offerMeta}>
                                Quantity Available: {item.available_quantity}
                            </Text>
                            <Text style={styles.offerMeta}>
                                Dealer Rating: {item.dealerRating.toFixed(1)} ({item.dealerTotalRatings} ratings)
                            </Text>
                            <Text style={styles.offerMeta}>
                                Warehouse: {item.warehouseName} ({item.warehouseDistanceKm.toFixed(1)} km)
                            </Text>
                            <Text style={styles.offerMeta}>ETA: {item.eta}</Text>

                            {item.message ? <Text style={styles.message}>"{item.message}"</Text> : null}

                            <Button
                                mode="contained"
                                style={styles.selectButton}
                                disabled={request.status !== 'open' || selectingOfferId === item.id}
                                loading={selectingOfferId === item.id}
                                onPress={() => handleSelectOffer(item.id)}>
                                Select Offer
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
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    requestSummaryCard: {
        margin: 12,
        backgroundColor: 'white',
    },
    requestTitle: {
        color: '#000',
        fontWeight: '700',
    },
    requestMeta: {
        color: '#333',
        marginTop: 2,
    },
    statusChip: {
        marginTop: 10,
        alignSelf: 'flex-start',
    },
    listContent: {
        padding: 12,
        paddingTop: 0,
    },
    sectionTitle: {
        marginBottom: 10,
        color: '#000',
        fontWeight: '600',
    },
    offerCard: {
        marginBottom: 10,
        backgroundColor: 'white',
    },
    offerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    offerDealer: {
        color: '#000',
        fontWeight: '600',
    },
    offerPrice: {
        color: '#4CAF50',
        fontWeight: '700',
    },
    offerMeta: {
        marginTop: 6,
        color: '#333',
    },
    message: {
        marginTop: 10,
        color: '#555',
        fontStyle: 'italic',
    },
    selectButton: {
        marginTop: 12,
        backgroundColor: '#4CAF50',
    },
    emptyContainer: {
        marginTop: 24,
        alignItems: 'center',
    },
    emptyTitle: {
        color: '#000',
        marginBottom: 6,
    },
    emptyText: {
        color: '#555',
        textAlign: 'center',
    },
    emptyButton: {
        marginTop: 12,
    },
});

export default FarmerOffersScreen;
