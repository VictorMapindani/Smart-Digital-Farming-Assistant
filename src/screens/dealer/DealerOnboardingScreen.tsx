import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';
import { locationService } from '../../services/locationService';
import { getClosestDistrict } from '../../constants/districtCoords';
import { authService } from '../../services/authService';

const DealerOnboardingScreen = () => {
    const { user, refreshUser } = useAuth();
    const [businessName, setBusinessName] = useState('');
    const [description, setDescription] = useState('');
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
            const district = getClosestDistrict(location.latitude, location.longitude);
            const addressText = `${district} (Lat: ${location.latitude.toFixed(4)}, Lon: ${location.longitude.toFixed(4)})`;
            setAddress(addressText);
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to get location');
        } finally {
            setGettingLocation(false);
        }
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
            const hasPermission = await locationService.requestPermissions();
            if (!hasPermission) {
                console.warn('Location permission denied, using fallback location');
            }

            const location = await locationService.getCurrentLocation();

            const district = getClosestDistrict(location.latitude, location.longitude);
            await authService.updateDealerProfile(user.id, {
                businessName,
                description,
                location: {
                    latitude: location.latitude,
                    longitude: location.longitude,
                    address: address || undefined,
                    district,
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

                <TextInput
                    label="Address (optional)"
                    value={address}
                    onChangeText={setAddress}
                    mode="outlined"
                    multiline
                    numberOfLines={2}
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
                    Use Current Location
                </Button>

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
    subtitle: {
        color: '#000',
        marginBottom: 20,
    },
    input: {
        marginBottom: 15,
        backgroundColor: 'white',
    },
    locationButton: {
        marginTop: 5,
        marginBottom: 20,
    },
    saveButton: {
        marginTop: 10,
        backgroundColor: '#4CAF50',
        paddingVertical: 5,
    },
});

export default DealerOnboardingScreen;
