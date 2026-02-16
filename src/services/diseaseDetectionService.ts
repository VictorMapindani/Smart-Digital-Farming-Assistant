import { loadTensorflowModel } from 'react-native-fast-tflite';
import type { TensorflowModel } from 'react-native-fast-tflite';
import RNFS from 'react-native-fs';
import { decode as atob } from 'base-64';

// Disease categories based on the model
export const DISEASE_CATEGORIES = [
    'Healthy',
    'Early Blight',
    'Late Blight',
    'Bacterial Spot',
    'Virus',
];

// Management advice for each disease
export const DISEASE_ADVICE: { [key: string]: string } = {
    Healthy: 'Your plant looks healthy! Continue with regular monitoring and good agricultural practices.',
    'Early Blight':
        'Apply fungicides containing chlorothalonil or mancozeb. Remove infected leaves and improve air circulation. Water at the base of plants to avoid wetting foliage.',
    'Late Blight':
        'This is a serious disease. Apply fungicides immediately (copper-based or systemic fungicides). Remove and destroy infected plants. Avoid overhead irrigation.',
    'Bacterial Spot':
        'Apply copper-based bactericides. Remove infected plant parts. Practice crop rotation and avoid working in fields when plants are wet.',
    Virus:
        'Remove and destroy infected plants immediately. Control insect vectors (aphids, thrips). Use virus-free seed and practice strict sanitation.',
};

// Model instance
let model: TensorflowModel | null = null;

export const diseaseDetectionService = {
    // Initialize and load TFLite model
    initialize: async (): Promise<void> => {
        try {
            if (model) {
                console.log('Model already initialized');
                return;
            }

            // Load the TFLite model from assets
            model = await loadTensorflowModel(
                require('../assets/agrisphere_model.tflite')
            );

            console.log('Disease detection model loaded successfully');
            console.log('Model inputs:', model.inputs);
            console.log('Model outputs:', model.outputs);
        } catch (error) {
            console.error('Failed to initialize disease detection model:', error);
            throw error;
        }
    },

    // Detect disease from image
    detectDisease: async (imageUri: string): Promise<{
        diseaseName: string;
        confidence: number;
        advice: string;
    }> => {
        try {
            if (!model) {
                await diseaseDetectionService.initialize();
            }

            if (!model) {
                throw new Error('Model not initialized');
            }

            // Get the file path - handle both file:// URIs and regular paths
            let filePath = imageUri;
            if (imageUri.startsWith('file://')) {
                filePath = imageUri.substring(7);
            }

            // Read image file as base64
            const imageBase64 = await RNFS.readFile(filePath, 'base64');

            // Convert base64 to Uint8Array
            const binaryString = atob(imageBase64);
            const uint8Array = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                uint8Array[i] = binaryString.charCodeAt(i) & 0xff;
            }

            // Run inference on the image data
            const outputs = model.runSync([uint8Array]);

            // Get output probabilities
            const probabilities = outputs[0] as Float32Array;

            if (!probabilities || probabilities.length === 0) {
                throw new Error('Model output is empty');
            }

            // Find the disease with highest probability
            let maxIndex = 0;
            let maxProb = probabilities[0];
            for (let i = 1; i < probabilities.length; i++) {
                if (probabilities[i] > maxProb) {
                    maxProb = probabilities[i];
                    maxIndex = i;
                }
            }

            const diseaseName = DISEASE_CATEGORIES[maxIndex] || 'Unknown';
            const confidence = Math.max(0, Math.min(1, maxProb)); // Clamp to 0-1
            const advice = DISEASE_ADVICE[diseaseName] || 'Please consult with an agricultural expert.';

            console.log('Disease detected:', diseaseName, 'Confidence:', confidence);

            return {
                diseaseName,
                confidence: Math.round(confidence * 100),
                advice,
            };
        } catch (error: any) {
            console.error('Disease detection failed:', error);
            throw new Error(error.message || 'Failed to detect disease');
        }
    },

    // Release model resources
    dispose: () => {
        if (model) {
            try {
                model.release?.();
            } catch (e) {
                console.warn('Error releasing model:', e);
            }
            model = null;
            console.log('Model resources released');
        }
    },
};
