import {Platform} from 'react-native';
// TensorFlow.js imports - uncomment when ready to integrate actual model
// import * as tf from '@tensorflow/tfjs';
// import '@tensorflow/tfjs-react-native';
// import RNFS from 'react-native-fs';

// Disease categories based on the model
export const DISEASE_CATEGORIES = [
  'Healthy',
  'Early Blight',
  'Late Blight',
  'Bacterial Spot',
  'Virus',
];

// Management advice for each disease
export const DISEASE_ADVICE: {[key: string]: string} = {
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

// Model will be loaded here when TensorFlow.js is integrated
// let model: tf.LayersModel | null = null;

export const diseaseDetectionService = {
  // Initialize TensorFlow and load model
  initialize: async (): Promise<void> => {
    try {
      // TODO: Initialize TensorFlow.js when ready to integrate actual model
      // await tf.ready();
      // Load the model from converted TensorFlow.js format
      // const modelPath = `${RNFS.MainBundlePath}/agrisphere_model/model.json`;
      // model = await tf.loadLayersModel(bundleResourceIO(modelPath));
      
      console.log('Disease detection service initialized (using mock predictions)');
    } catch (error) {
      console.error('Failed to initialize disease detection:', error);
      // Don't throw - allow app to continue with mock predictions
    }
  },

  // Preprocess image for model input
  preprocessImage: async (imageUri: string): Promise<any> => {
    try {
      // TODO: Implement proper image preprocessing when TensorFlow.js is integrated
      // Expected input size (adjust based on your model)
      // const IMAGE_SIZE = 224;
      // Load and preprocess image using TensorFlow.js
      // const tensor = tf.zeros([1, IMAGE_SIZE, IMAGE_SIZE, 3]);
      // return tensor;
      
      // For now, return placeholder
      return null;
    } catch (error) {
      console.error('Image preprocessing failed:', error);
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
      // TODO: When TensorFlow.js is integrated, uncomment and use actual model:
      // const preprocessed = await diseaseDetectionService.preprocessImage(imageUri);
      // const prediction = model!.predict(preprocessed) as tf.Tensor;
      // const probabilities = await prediction.data();
      // preprocessed.dispose();
      
      // Mock prediction for demonstration (replace with actual model inference)
      const mockProbabilities = [
        0.1, // Healthy
        0.3, // Early Blight
        0.4, // Late Blight
        0.15, // Bacterial Spot
        0.05, // Virus
      ];

      // Find the disease with highest probability
      let maxIndex = 0;
      let maxProb = mockProbabilities[0];
      for (let i = 1; i < mockProbabilities.length; i++) {
        if (mockProbabilities[i] > maxProb) {
          maxProb = mockProbabilities[i];
          maxIndex = i;
        }
      }

      const diseaseName = DISEASE_CATEGORIES[maxIndex];
      const confidence = maxProb;
      const advice = DISEASE_ADVICE[diseaseName] || 'Please consult with an agricultural expert.';

      // TODO: Clean up tensors when using actual model
      // preprocessed.dispose();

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
};

