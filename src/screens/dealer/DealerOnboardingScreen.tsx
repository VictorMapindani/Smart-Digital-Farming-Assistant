import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

const DealerOnboardingScreen = () => {
    const { user, refreshUser } = useAuth();
    const [businessName, setBusinessName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const getLocationData = () => {
        // Use location from registration if available
        if (user?.location) {
            return {
                latitude: user.location.latitude,
                longitude: user.location.longitude,
                address: user.location.address,
                district: user.location.district,
            };
        }
        // Fallback - shouldn't happen as location is set during registration
        return {
            latitude: 0,
            longitude: 0,
            address: '',
            district: '',
        };
    };

    const handleComplete = async () => {
        if (!user) {
            return;
        }

        if (!businessName || !description) {
            Alert.alert('Required', 'Business name and description are required');
            return;
        }

        setLoading(true);
        try {
            const locationData = getLocationData();

            await authService.updateDealerProfile(user.id, {
                businessName,
                description,
                location: {
                    latitude: locationData.latitude,
                    longitude: locationData.longitude,
                    address: locationData.address || undefined,
                },
            });

            await refreshUser();
            Alert.alert('Success', 'Profile setup completed');
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to complete onboarding');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.content}>
                <Text variant="headlineSmall" style={styles.title}>
                    Complete Dealer Profile
                </Text>
                <Text variant="bodyMedium" style={styles.subtitle}>
                    Set your business details so farmers can discover and trust your store.
                </Text>

                <TextInput
                    label="Business Name *"
                    value={businessName}
                    onChangeText={setBusinessName}
                    mode="outlined"
                    textColor="#000"
                    style={styles.input}
                />

                <TextInput
                    label="Business Description *"
                    value={description}
                    onChangeText={setDescription}
                    mode="outlined"
                    multiline
                    numberOfLines={3}
                    textColor="#000"
                    style={styles.input}
                />

                <Text variant="bodySmall" style={styles.locationInfo}>
                    Location: {user?.location?.district || 'Not set'}
                </Text>

                <Button
                    mode="contained"
                    onPress={handleComplete}
                    loading={loading}
                    disabled={loading}
                    style={styles.saveButton}>
                    Finish Setup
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
    title: {
        color: '#000',
        fontWeight: 'bold',
        marginBottom: 8,
    },
    locationInfo: {
        color: '#666',
        marginBottom: 15,
        fontStyle: 'italic',
    },
    subtitle: {
        color: '#000',
        marginBottom: 20,
    },
    input: {
        marginBottom: 15,
        backgroundColor: 'white',
    },
    saveButton: {
        marginTop: 10,
        backgroundColor: '#4CAF50',
        paddingVertical: 5,
    },
});

export default DealerOnboardingScreen;
