import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Text, TextInput } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { fieldService } from '../../services/fieldService';
import { requestService } from '../../services/requestService';
import { Field } from '../../types';

const REQUEST_RADII = [20, 50, 100, 150, 200, 300];

const FarmerRequestScreen = () => {
    const navigation = useNavigation();
    const { user } = useAuth();

    const [productName, setProductName] = useState('');
    const [category, setCategory] = useState('');
    const [quantity, setQuantity] = useState('');
    const [budget, setBudget] = useState('');
    const [radiusKm, setRadiusKm] = useState(50);

    const [fields, setFields] = useState<Field[]>([]);
    const [selectedFieldId, setSelectedFieldId] = useState('');
    const [loadingFields, setLoadingFields] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const loadFields = async () => {
            if (!user) return;

            try {
                const data = await fieldService.getFieldsByFarmer(user.id);
                setFields(data);
                if (data.length > 0) {
                    setSelectedFieldId(data[0].id);
                }
            } catch (error: any) {
                Alert.alert('Error', error.message || 'Failed to load fields');
            } finally {
                setLoadingFields(false);
            }
        };

        loadFields();
    }, [user]);

    const selectedField = useMemo(
        () => fields.find(field => field.id === selectedFieldId),
        [fields, selectedFieldId],
    );

    const handleSubmit = async () => {
        if (!user) return;

        const quantityValue = Number(quantity);
        const budgetValue = Number(budget);

        if (!productName.trim() || !category.trim() || !quantity.trim() || !selectedField) {
            Alert.alert('Validation', 'Product name, category, quantity, and field are required.');
            return;
        }

        if (!Number.isFinite(quantityValue) || quantityValue <= 0) {
            Alert.alert('Validation', 'Quantity must be greater than 0.');
            return;
        }

        if (budget.trim() && (!Number.isFinite(budgetValue) || budgetValue <= 0)) {
            Alert.alert('Validation', 'Budget must be greater than 0 when provided.');
            return;
        }

        setSubmitting(true);

        try {
            const request = await requestService.createRequest({
                farmer_id: user.id,
                product_name: productName.trim(),
                category: category.trim(),
                quantity: quantityValue,
                budget: budget.trim() ? budgetValue : undefined,
                radius_km: radiusKm,
                location: {
                    lat: selectedField.location.latitude,
                    lng: selectedField.location.longitude,
                },
            });

            Alert.alert('Request Broadcasted', 'Nearby dealers can now submit offers.', [
                {
                    text: 'View Offers',
                    onPress: () =>
                        (navigation as any).navigate('FarmerOffers', { requestId: request.id }),
                },
            ]);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to create request');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text variant="headlineSmall" style={styles.title}>Request Offers</Text>
                <Text variant="bodyMedium" style={styles.subtitle}>
                    Broadcast your requirement and receive offers from nearby dealers in real time.
                </Text>

                {loadingFields ? (
                    <Card style={styles.noticeCard}>
                        <Card.Content>
                            <Text>Loading your fields...</Text>
                        </Card.Content>
                    </Card>
                ) : fields.length === 0 ? (
                    <Card style={styles.noticeCard}>
                        <Card.Content>
                            <Text variant="titleMedium" style={styles.noticeTitle}>No Fields Found</Text>
                            <Text variant="bodyMedium">
                                Add a field first so we can use its location for your request.
                            </Text>
                            <Button
                                mode="contained"
                                style={styles.noticeButton}
                                onPress={() => navigation.navigate('AddField' as never)}>
                                Add Field
                            </Button>
                        </Card.Content>
                    </Card>
                ) : (
                    <>
                        <TextInput
                            label="Product Name *"
                            value={productName}
                            onChangeText={setProductName}
                            mode="outlined"
                            style={styles.input}
                        />

                        <TextInput
                            label="Category *"
                            value={category}
                            onChangeText={setCategory}
                            mode="outlined"
                            style={styles.input}
                        />

                        <TextInput
                            label="Quantity *"
                            value={quantity}
                            onChangeText={setQuantity}
                            mode="outlined"
                            keyboardType="numeric"
                            style={styles.input}
                        />

                        <TextInput
                            label="Budget (optional)"
                            value={budget}
                            onChangeText={setBudget}
                            mode="outlined"
                            keyboardType="numeric"
                            style={styles.input}
                        />

                        <Text style={styles.label}>Use Field Location *</Text>
                        <View style={styles.pickerContainer}>
                            <Picker
                                selectedValue={selectedFieldId}
                                onValueChange={value => setSelectedFieldId(value)}>
                                {fields.map(field => (
                                    <Picker.Item key={field.id} label={field.name} value={field.id} />
                                ))}
                            </Picker>
                        </View>

                        <Text style={styles.label}>Dealer Radius (km)</Text>
                        <View style={styles.radiusRow}>
                            {REQUEST_RADII.map(radius => (
                                <Chip
                                    key={radius}
                                    selected={radiusKm === radius}
                                    onPress={() => setRadiusKm(radius)}
                                    style={[styles.radiusChip, radiusKm === radius && styles.radiusChipActive]}>
                                    {radius}
                                </Chip>
                            ))}
                        </View>

                        <Button
                            mode="contained"
                            style={styles.submitButton}
                            loading={submitting}
                            disabled={submitting}
                            onPress={handleSubmit}>
                            Broadcast Request
                        </Button>
                    </>
                )}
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
        fontWeight: '700',
        marginBottom: 4,
        color: '#000',
    },
    subtitle: {
        marginBottom: 16,
        color: '#333',
    },
    input: {
        marginBottom: 12,
        backgroundColor: 'white',
    },
    label: {
        marginBottom: 6,
        color: '#000',
        fontWeight: '600',
    },
    pickerContainer: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 6,
        backgroundColor: 'white',
        marginBottom: 14,
    },
    radiusRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 16,
    },
    radiusChip: {
        marginRight: 8,
        marginBottom: 8,
        backgroundColor: '#f1f1f1',
    },
    radiusChipActive: {
        backgroundColor: '#C8E6C9',
    },
    submitButton: {
        backgroundColor: '#4CAF50',
        marginTop: 4,
    },
    noticeCard: {
        backgroundColor: 'white',
    },
    noticeTitle: {
        marginBottom: 8,
        color: '#000',
        fontWeight: '600',
    },
    noticeButton: {
        marginTop: 12,
        backgroundColor: '#4CAF50',
    },
});

export default FarmerRequestScreen;
