import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Text, TextInput } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { dealerService } from '../../services/dealerService';
import { offerService } from '../../services/offerService';
import { requestService } from '../../services/requestService';
import { ProductRequest, Warehouse } from '../../types';

const DealerOfferScreen = () => {
    const navigation = useNavigation();
    const route = useRoute<any>();
    const requestId: string | undefined = route?.params?.requestId;
    const { user } = useAuth();

    const [request, setRequest] = useState<ProductRequest | null>(null);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [warehouseId, setWarehouseId] = useState('');

    const [price, setPrice] = useState('');
    const [availableQuantity, setAvailableQuantity] = useState('');
    const [message, setMessage] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            if (!requestId || !user) return;

            try {
                const [requestData, warehouseData] = await Promise.all([
                    requestService.getRequestById(requestId),
                    dealerService.getWarehousesByDealer(user.id),
                ]);

                setRequest(requestData);
                setWarehouses(warehouseData);

                if (warehouseData.length > 0) {
                    setWarehouseId(warehouseData[0].id);
                }
            } catch (error: any) {
                Alert.alert('Error', error.message || 'Failed to load offer form');
            }
        };

        loadData();
    }, [requestId, user]);

    const handleSubmitOffer = async () => {
        if (!user || !requestId) return;

        const priceValue = Number(price);
        const quantityValue = Number(availableQuantity);

        if (!warehouseId || !price.trim() || !availableQuantity.trim()) {
            Alert.alert('Validation', 'Warehouse, price, and available quantity are required.');
            return;
        }

        if (!Number.isFinite(priceValue) || priceValue <= 0) {
            Alert.alert('Validation', 'Price must be greater than 0.');
            return;
        }

        if (!Number.isFinite(quantityValue) || quantityValue <= 0) {
            Alert.alert('Validation', 'Available quantity must be greater than 0.');
            return;
        }

        setSubmitting(true);

        try {
            await offerService.submitOffer({
                request_id: requestId,
                dealer_id: user.id,
                price: priceValue,
                available_quantity: quantityValue,
                warehouse_id: warehouseId,
                message: message.trim() || undefined,
            });

            Alert.alert('Success', 'Offer submitted successfully.', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to submit offer');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text variant="headlineSmall" style={styles.title}>Send Offer</Text>

                <Card style={styles.requestCard}>
                    <Card.Content>
                        <Text variant="titleMedium" style={styles.requestTitle}>
                            {request?.product_name || 'Loading request...'}
                        </Text>
                        <Text style={styles.requestMeta}>Category: {request?.category || '-'}</Text>
                        <Text style={styles.requestMeta}>Requested Quantity: {request?.quantity || '-'}</Text>
                        <Text style={styles.requestMeta}>
                            Budget: {request?.budget ? `$${request.budget}` : 'Not specified'}
                        </Text>
                    </Card.Content>
                </Card>

                <Text style={styles.label}>Fulfillment Warehouse *</Text>
                {warehouses.length === 0 ? (
                    <Card style={styles.warningCard}>
                        <Card.Content>
                            <Text style={styles.warningText}>
                                You need at least one warehouse before you can submit offers.
                            </Text>
                            <Button
                                mode="outlined"
                                onPress={() => (navigation as any).navigate('AddWarehouse')}>
                                Add Warehouse
                            </Button>
                        </Card.Content>
                    </Card>
                ) : (
                    <View style={styles.pickerContainer}>
                        <Picker selectedValue={warehouseId} onValueChange={value => setWarehouseId(value)}>
                            {warehouses.map(warehouse => (
                                <Picker.Item key={warehouse.id} label={warehouse.name} value={warehouse.id} />
                            ))}
                        </Picker>
                    </View>
                )}

                <TextInput
                    mode="outlined"
                    label="Offer Price *"
                    keyboardType="numeric"
                    value={price}
                    onChangeText={setPrice}
                    style={styles.input}
                />

                <TextInput
                    mode="outlined"
                    label="Available Quantity *"
                    keyboardType="numeric"
                    value={availableQuantity}
                    onChangeText={setAvailableQuantity}
                    style={styles.input}
                />

                <TextInput
                    mode="outlined"
                    label="Message (optional)"
                    value={message}
                    onChangeText={setMessage}
                    multiline
                    numberOfLines={3}
                    style={styles.input}
                />

                <Button
                    mode="contained"
                    style={styles.submitButton}
                    loading={submitting}
                    disabled={submitting || warehouses.length === 0}
                    onPress={handleSubmitOffer}>
                    Submit Offer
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
        padding: 16,
    },
    title: {
        color: '#000',
        fontWeight: '700',
        marginBottom: 12,
    },
    requestCard: {
        marginBottom: 14,
        backgroundColor: 'white',
    },
    requestTitle: {
        color: '#000',
        fontWeight: '600',
        marginBottom: 6,
    },
    requestMeta: {
        color: '#333',
        marginTop: 3,
    },
    label: {
        color: '#000',
        marginBottom: 6,
        fontWeight: '600',
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        backgroundColor: 'white',
        marginBottom: 14,
    },
    warningCard: {
        backgroundColor: 'white',
        marginBottom: 14,
    },
    warningText: {
        marginBottom: 8,
        color: '#333',
    },
    input: {
        marginBottom: 12,
        backgroundColor: 'white',
    },
    submitButton: {
        marginTop: 4,
        backgroundColor: '#4CAF50',
    },
});

export default DealerOfferScreen;
