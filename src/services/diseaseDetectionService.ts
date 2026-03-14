import RNFS from 'react-native-fs';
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

type PredictionApiResponse = {
    class?: string;
    confidence?: number | string;
};

const MODEL_PREDICTION_ENDPOINT = 'https://sauro-model.onrender.com/predict';

const clamp = (value: number, min: number, max: number) =>
    Math.min(max, Math.max(min, value));

const normalizeConfidencePercent = (rawConfidence: number | string | undefined): number => {
    const numeric = Number(rawConfidence);
    if (!Number.isFinite(numeric)) {
        return 0;
    }

    const normalized = numeric <= 1 ? numeric * 100 : numeric;
    return Math.round(clamp(normalized, 0, 100));
};

const getMimeTypeFromUri = (uri: string): string => {
    const fileName = uri.split('?')[0].toLowerCase();

    if (fileName.endsWith('.png')) return 'image/png';
    if (fileName.endsWith('.webp')) return 'image/webp';
    if (fileName.endsWith('.heic')) return 'image/heic';
    if (fileName.endsWith('.heif')) return 'image/heif';

    return 'image/jpeg';
};

const getFileNameFromUri = (uri: string): string => {
    const cleanedUri = uri.split('?')[0];
    const segments = cleanedUri.split('/');
    const candidate = segments[segments.length - 1];

    return candidate && candidate.length > 0
        ? candidate
        : `leaf_${Date.now()}.jpg`;
};

const getUploadUri = (imageUri: string): string => {
    if (imageUri.startsWith('file://') || imageUri.startsWith('content://')) {
        return imageUri;
    }

    return `file://${imageUri}`;
};

const readImageBase64IfAvailable = async (imageUri: string): Promise<string | null> => {
    if (imageUri.startsWith('content://')) {
        return null;
    }

    const filePath = imageUri.startsWith('file://')
        ? imageUri.substring(7)
        : imageUri;

    return RNFS.readFile(filePath, 'base64');
};

const parsePredictionError = async (response: Response): Promise<string> => {
    try {
        const errorData = await response.json();
        const details = errorData?.detail;

        if (Array.isArray(details) && details.length > 0) {
            const detailMessage = details
                .map((item: any) => String(item?.msg || '').trim())
                .filter((item: string) => item.length > 0)
                .join(', ');

            if (detailMessage) {
                return `Prediction API error: ${detailMessage}`;
            }
        }

        if (typeof details === 'string' && details.trim().length > 0) {
            return `Prediction API error: ${details.trim()}`;
        }

        return `Prediction request failed (${response.status})`;
    } catch {
        return `Prediction request failed (${response.status})`;
    }
};

export const diseaseDetectionService = {
    // Remote model does not require local initialization.
    initialize: async (): Promise<void> => {
        console.log('Disease detection configured for remote endpoint:', MODEL_PREDICTION_ENDPOINT);
    },

    // Detect disease from image
    detectDisease: async (imageUri: string): Promise<{
        diseaseName: string;
        confidence: number;
        advice: string;
    }> => {
        try {
            const maybeBase64 = await readImageBase64IfAvailable(imageUri);
            if (maybeBase64) {
                try {
                    const leafValidation = await openAIRecommendationService.validatePotatoLeafImage({
                        imageBase64: maybeBase64,
                        mimeType: getMimeTypeFromUri(imageUri),
                    });

                    if (!leafValidation.isPotatoLeaf) {
                        throw new Error('This is not a potato image. Upload a clear potato image.');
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
            }

            const formData = new FormData();
            formData.append('file', {
                uri: getUploadUri(imageUri),
                name: getFileNameFromUri(imageUri),
                type: getMimeTypeFromUri(imageUri),
            } as any);

            const response = await fetch(MODEL_PREDICTION_ENDPOINT, {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                },
                body: formData,
            });

            if (!response.ok) {
                throw new Error(await parsePredictionError(response));
            }

            const prediction = await response.json() as PredictionApiResponse;
            const diseaseName = String(prediction.class || '').trim();
            if (!diseaseName) {
                throw new Error('Prediction API returned an invalid class value');
            }

            const confidencePercent = normalizeConfidencePercent(prediction.confidence);
            const sortedPredictions: TopPrediction[] = [
                {
                    className: diseaseName,
                    confidence: confidencePercent,
                },
            ];

            let advice = DISEASE_ADVICE[diseaseName] || 'Please consult with an agricultural expert.';
            try {
                advice = await openAIRecommendationService.generateDiseaseRecommendation({
                    predictedDisease: diseaseName,
                    confidence: confidencePercent,
                    topPredictions: sortedPredictions.map(item => ({
                        className: item.className,
                        confidence: item.confidence,
                    })),
                });
            } catch (recommendationError) {
                console.warn('OpenAI recommendation fallback used:', recommendationError);
            }

            console.log('Disease detected:', diseaseName, 'Confidence:', confidencePercent);

            return {
                diseaseName,
                confidence: confidencePercent,
                advice,
            };
        } catch (error: any) {
            console.error('Disease detection failed:', error);
            throw new Error(error.message || 'Failed to detect disease');
        }
    },

    // Kept for compatibility with existing app cleanup flow.
    dispose: () => {
        console.log('Disease detection service disposed');
    },
};
