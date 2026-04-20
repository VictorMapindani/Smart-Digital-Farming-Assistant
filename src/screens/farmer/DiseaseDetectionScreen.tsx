import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import { Button, Text, Card, Chip } from 'react-native-paper';
import { launchImageLibrary, launchCamera, ImagePickerResponse } from 'react-native-image-picker';
import { useAuth } from '../../context/AuthContext';
import { diseaseDetectionService } from '../../services/diseaseDetectionService';
import { scanService } from '../../services/scanService';
import { locationService } from '../../services/locationService';
import { offlineSyncService } from '../../services/offlineSyncService';
import { useNavigation } from '@react-navigation/native';

const DiseaseDetectionScreen = () => {
  const { user } = useAuth();
  const navigation = useNavigation();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [result, setResult] = useState<{
    diseaseName: string;
    confidence: number;
    advice: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);

  const handleImagePicker = () => {
    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        { text: 'Camera', onPress: () => openCamera() },
        { text: 'Gallery', onPress: () => openGallery() },
        { text: 'Cancel', style: 'cancel' },
      ],
    );
  };

  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'AgriSphere needs camera access to capture leaf images.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );

      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch {
      return false;
    }
  };

  const openCamera = async () => {
    const hasPermission = await requestCameraPermission();

    if (!hasPermission) {
      Alert.alert(
        'Permission Needed',
        'Camera permission is required to capture an image.',
      );
      return;
    }

    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        cameraType: 'back',
        saveToPhotos: false,
      },
      handleImageResponse,
    );
  };

  const openGallery = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, handleImageResponse);
  };

  const handleImageResponse = (response: ImagePickerResponse) => {
    if (response.didCancel) {
      return;
    }

    if (response.errorCode) {
      const errorMessage = response.errorMessage || response.errorCode;
      Alert.alert('Camera Error', `Could not open camera: ${errorMessage}`);
      return;
    }

    if (response.assets && response.assets[0]) {
      setImageUri(response.assets[0].uri || null);
      setResult(null);
    } else {
      Alert.alert('Camera Error', 'No image was captured. Please try again.');
    }
  };

  const handleDetect = async () => {
    if (!imageUri) {
      Alert.alert('Error', 'Please select an image first');
      return;
    }

    setDetecting(true);
    try {
      const detectionResult = await diseaseDetectionService.detectDisease(imageUri);
      setResult(detectionResult);
    } catch (error: any) {
      Alert.alert(
        'Detection Failed',
        error.message || 'Failed to detect disease',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Reupload Image',
            onPress: () => {
              setImageUri(null);
              setResult(null);
              handleImagePicker();
            },
          },
        ],
      );
    } finally {
      setDetecting(false);
    }
  };

  const handleSave = async () => {
    if (!imageUri || !result || !user) return;

    setSaving(true);
    try {
      // Get location if available
      let location;
      try {
        location = await locationService.getCurrentLocation();
      } catch (error) {
        // Location is optional
      }

      await scanService.saveScan({
        farmerId: user.id,
        imageUri,
        diseaseName: result.diseaseName,
        confidence: result.confidence,
        advice: result.advice,
        location,
      });

      Alert.alert('Success', 'Scan saved successfully', [
        {
          text: 'OK',
          onPress: () => {
            setImageUri(null);
            setResult(null);
            navigation.navigate('ScanHistory' as never);
          },
        },
      ]);
    } catch (error: any) {
      const payload = {
        farmerId: user.id,
        imageUri,
        diseaseName: result.diseaseName,
        confidence: result.confidence,
        advice: result.advice,
        location,
      };

      if (offlineSyncService.isLikelyOfflineError(error)) {
        try {
          await offlineSyncService.enqueuePendingScan(payload);
          Alert.alert(
            'Saved Offline',
            'No internet connection. Your scan has been queued and will sync automatically when you are back online.',
            [
              {
                text: 'OK',
                onPress: () => {
                  setImageUri(null);
                  setResult(null);
                },
              },
            ],
          );
          return;
        } catch (queueError: any) {
          Alert.alert('Error', queueError.message || 'Failed to queue scan offline');
          return;
        }
      }

      Alert.alert('Error', error.message || 'Failed to save scan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text variant="titleLarge" style={styles.title}>
          Disease Detection
        </Text>
        <Text variant="bodyMedium" style={styles.subtitle}>
          Capture or upload an image of a potato leaf to detect diseases
        </Text>

        {!imageUri ? (
          <Card style={styles.imageCard}>
            <Card.Content style={styles.imagePlaceholder}>
              <Text variant="bodyLarge" style={styles.placeholderText}>
                No image selected
              </Text>
              <Button
                mode="contained"
                icon="camera"
                onPress={handleImagePicker}
                style={styles.selectButton}>
                Select Image
              </Button>
            </Card.Content>
          </Card>
        ) : (
          <>
            <Card style={styles.imageCard}>
              <Image source={{ uri: imageUri }} style={styles.image} />
            </Card>

            <Button
              mode="outlined"
              icon="camera-retake"
              onPress={handleImagePicker}
              disabled={detecting || saving}
              style={styles.reselectButton}>
              Retake / Reselect Image
            </Button>

            {!result ? (
              <Button
                mode="contained"
                onPress={handleDetect}
                loading={detecting}
                disabled={detecting}
                style={styles.detectButton}>
                Detect Disease
              </Button>
            ) : (
              <Card style={styles.resultCard}>
                <Card.Content>
                  <View style={styles.resultHeader}>
                    <Text variant="titleLarge">Detection Result</Text>
                    <Chip
                      icon={result.diseaseName === 'Healthy' ? 'check-circle' : 'warning'}
                      mode={result.diseaseName === 'Healthy' ? 'flat' : 'outlined'}
                      textStyle={styles.resultChipText}
                      style={
                        result.diseaseName === 'Healthy'
                          ? styles.healthyChip
                          : styles.diseaseChip
                      }>
                      {result.diseaseName}
                    </Chip>
                  </View>
                  <Text variant="bodyMedium" style={styles.confidence}>
                    Confidence: {result.confidence}%
                  </Text>
                  <Text variant="bodyMedium" style={styles.advice}>
                    {result.advice}
                  </Text>
                  <Button
                    mode="contained"
                    onPress={handleSave}
                    loading={saving}
                    disabled={saving}
                    style={styles.saveButton}>
                    Save Scan
                  </Button>
                  <Button
                    mode="outlined"
                    icon="camera-retake"
                    onPress={handleImagePicker}
                    disabled={saving}
                    style={styles.reselectFromResultButton}>
                    Retake / Reselect Image
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={() => {
                      setImageUri(null);
                      setResult(null);
                    }}
                    style={styles.newScanButton}>
                    New Scan
                  </Button>
                </Card.Content>
              </Card>
            )}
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
    padding: 20,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 5,
  },
  subtitle: {
    color: '#000',
    marginBottom: 20,
  },
  imageCard: {
    marginBottom: 20,
    backgroundColor: 'white',
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  placeholderText: {
    color: '#000',
    marginBottom: 20,
  },
  selectButton: {
    backgroundColor: '#4CAF50',
  },
  image: {
    width: '100%',
    height: 300,
    resizeMode: 'contain',
  },
  detectButton: {
    marginBottom: 20,
    backgroundColor: '#4CAF50',
    paddingVertical: 5,
  },
  reselectButton: {
    marginBottom: 12,
  },
  resultCard: {
    backgroundColor: 'white',
    marginBottom: 20,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  healthyChip: {
    backgroundColor: '#C8E6C9',
  },
  diseaseChip: {
    backgroundColor: '#DCE4EA',
  },
  resultChipText: {
    color: '#000',
  },
  confidence: {
    marginTop: 10,
    color: '#000',
  },
  advice: {
    marginTop: 15,
    lineHeight: 22,
    color: '#000',
  },
  saveButton: {
    marginTop: 20,
    backgroundColor: '#4CAF50',
    paddingVertical: 5,
  },
  reselectFromResultButton: {
    marginTop: 10,
  },
  newScanButton: {
    marginTop: 10,
  },
});

export default DiseaseDetectionScreen;

