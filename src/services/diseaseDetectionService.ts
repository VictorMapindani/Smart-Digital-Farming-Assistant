import { loadTensorflowModel } from 'react-native-fast-tflite';
import type { TensorflowModel } from 'react-native-fast-tflite';
import ImageResizer from 'react-native-image-resizer';
import RNFS from 'react-native-fs';
import { decode as atob } from 'base-64';
import jpeg from 'jpeg-js';
import { openAIRecommendationService } from './openAIRecommendationService';

// Disease categories based on the model
export const DISEASE_CATEGORIES = [
    'Early Blight',
    'Late Blight',
    'Healthy',
];

// Management advice for each disease
export const DISEASE_ADVICE: { [key: string]: string } = {
    Healthy:
        'Plant appears healthy. Continue routine scouting, balanced fertilization, and good irrigation practices.',
    'Early Blight':
        'Apply recommended fungicides promptly, remove affected leaves, improve airflow, and avoid overhead irrigation.',
    'Late Blight':
        'Urgent management needed: apply suitable fungicide immediately, isolate severely infected plants, and improve field sanitation.',
};

type TopPrediction = {
    className: string;
    confidence: number;
};

const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

const mapClassName = (index: number, outputSize: number): string => {
    if (index < DISEASE_CATEGORIES.length) {
        return DISEASE_CATEGORIES[index];
    }

    return `Class ${index + 1}/${outputSize}`;
};

const parseModelInputShape = (activeModel: TensorflowModel): { width: number; height: number } => {
    const input = activeModel.inputs?.[0];
    const shape = input?.shape ?? [];

    if (shape.length >= 4) {
        const dim2 = Number(shape[1]);
        const dim3 = Number(shape[2]);

        if (Number.isFinite(dim2) && Number.isFinite(dim3) && dim2 > 0 && dim3 > 0) {
            return { width: dim3, height: dim2 };
        }
    }

    return { width: 224, height: 224 };
};

const getOutputArray = (rawOutput: unknown): Float32Array => {
    if (rawOutput instanceof Float32Array) {
        return rawOutput;
    }

    if (rawOutput instanceof Uint8Array) {
        const probabilities = new Float32Array(rawOutput.length);
        for (let i = 0; i < rawOutput.length; i++) {
            probabilities[i] = rawOutput[i] / 255;
        }
        return probabilities;
    }

    if (Array.isArray(rawOutput)) {
        return new Float32Array(rawOutput as number[]);
    }

    throw new Error('Unsupported model output format');
};

const buildInputTensor = (
    imageData: Uint8Array,
    width: number,
    height: number,
    expectsFloatInput: boolean,
): Float32Array | Uint8Array => {
    const pixelCount = width * height;

    if (expectsFloatInput) {
        const tensor = new Float32Array(pixelCount * 3);
        let tensorOffset = 0;

        for (let i = 0; i < pixelCount; i++) {
            const rgbaOffset = i * 4;
            tensor[tensorOffset++] = imageData[rgbaOffset] / 255;
            tensor[tensorOffset++] = imageData[rgbaOffset + 1] / 255;
            tensor[tensorOffset++] = imageData[rgbaOffset + 2] / 255;
        }

        return tensor;
    }

    const tensor = new Uint8Array(pixelCount * 3);
    let tensorOffset = 0;

    for (let i = 0; i < pixelCount; i++) {
        const rgbaOffset = i * 4;
        tensor[tensorOffset++] = imageData[rgbaOffset];
        tensor[tensorOffset++] = imageData[rgbaOffset + 1];
        tensor[tensorOffset++] = imageData[rgbaOffset + 2];
    }

    return tensor;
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

            // Load the TFLite model converted from the trained potato_model.h5
            model = await loadTensorflowModel(
                require('../assets/potato_model.tflite')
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
            // Get the file path - handle both file:// URIs and regular paths
            let filePath = imageUri;
            if (imageUri.startsWith('file://')) {
                filePath = imageUri.substring(7);
            }

            const originalImageBase64 = await RNFS.readFile(filePath, 'base64');

            try {
                const leafValidation = await openAIRecommendationService.validatePotatoLeafImage({
                    imageBase64: originalImageBase64,
                    mimeType: 'image/jpeg',
                });

                if (!leafValidation.isPotatoLeaf) {
                    const reason = leafValidation.reason
                        ? ` ${leafValidation.reason}`
                        : '';
                    throw new Error(
                        `This image is not a potato leaf. Please upload a clear potato leaf image before running detection.${reason}`,
                    );
                }
            } catch (validationError: any) {
                const message = String(validationError?.message || '');
                const isConfigIssue =
                    message.includes('OPENAI_API_KEY is not configured') ||
                    message.toLowerCase().includes('react-native-config') ||
                    message.toLowerCase().includes('nativemodule.rncnetinfo');

                if (!isConfigIssue) {
                    throw validationError;
                }

                console.warn('OpenAI leaf validation unavailable, continuing with model inference only.');
            }

            if (!model) {
                await diseaseDetectionService.initialize();
            }

            if (!model) {
                throw new Error('Model not initialized');
            }

            const { width, height } = parseModelInputShape(model);

            // Resize before decoding so tensor shape matches model input
            const resizedImage = await ImageResizer.createResizedImage(
                filePath,
                width,
                height,
                'JPEG',
                100,
                0,
                undefined,
                false,
                { mode: 'stretch', onlyScaleDown: false }
            );

            const resizedPath = resizedImage.uri.startsWith('file://')
                ? resizedImage.uri.substring(7)
                : resizedImage.uri;

            // Read resized image file as base64
            const imageBase64 = await RNFS.readFile(resizedPath, 'base64');

            // Convert base64 to Uint8Array
            const binaryString = atob(imageBase64);
            const jpegBytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                jpegBytes[i] = binaryString.charCodeAt(i) & 0xff;
            }

            // Decode JPEG to RGBA pixel data
            const decoded = jpeg.decode(jpegBytes, { useTArray: true });
            if (!decoded || !decoded.data) {
                throw new Error('Failed to decode image for model input');
            }

            const inputInfo = model.inputs?.[0];
            const inputDtype = String(inputInfo?.dataType || '').toLowerCase();
            const expectsFloatInput = inputDtype.includes('float');

            const inputTensor = buildInputTensor(
                decoded.data,
                width,
                height,
                expectsFloatInput,
            );

            // Run inference on the image data
            const outputs = model.runSync([inputTensor]);

            // Get output probabilities
            const probabilities = getOutputArray(outputs[0]);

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

            const diseaseName = mapClassName(maxIndex, probabilities.length);
            const confidence = clamp(maxProb, 0, 1);

            const sortedPredictions: TopPrediction[] = Array.from(probabilities)
                .map((probability, index) => ({
                    className: mapClassName(index, probabilities.length),
                    confidence: clamp(probability, 0, 1),
                }))
                .sort((a, b) => b.confidence - a.confidence)
                .slice(0, 3);

            let advice = DISEASE_ADVICE[diseaseName] || 'Please consult with an agricultural expert.';
            try {
                advice = await openAIRecommendationService.generateDiseaseRecommendation({
                    predictedDisease: diseaseName,
                    confidence: Math.round(confidence * 100),
                    topPredictions: sortedPredictions.map(item => ({
                        className: item.className,
                        confidence: Math.round(item.confidence * 100),
                    })),
                });
            } catch (recommendationError) {
                console.warn('OpenAI recommendation fallback used:', recommendationError);
            }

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
