import { OPENAI_CONFIG, getOpenAIApiKey } from '../config/openai';

type TopPredictionInput = {
    className: string;
    confidence: number;
};

type RecommendationInput = {
    predictedDisease: string;
    confidence: number;
    topPredictions: TopPredictionInput[];
};

type PotatoLeafValidationInput = {
    imageBase64: string;
    mimeType?: string;
};

type PotatoLeafValidationResult = {
    isPotatoLeaf: boolean;
    reason: string;
};

type OpenAIMessage = {
    role: 'system' | 'user';
    content: string;
};

const fetchWithTimeout = async (url: string, options: RequestInit, timeoutMs: number) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal,
        });

        return response;
    } finally {
        clearTimeout(timeoutId);
    }
};

const stripMarkdown = (text: string): string => {
    return text
        .replace(/\*\*(.*?)\*\*/g, '$1') // **bold** → bold
        .replace(/\*(.*?)\*/g, '$1') // *italic* → italic
        .replace(/__(.*?)__/g, '$1') // __bold__ → bold
        .replace(/_(.*?)_/g, '$1') // _italic_ → italic
        .replace(/~~(.*?)~~/g, '$1') // ~~strikethrough~~ → strikethrough
        .replace(/`(.*?)`/g, '$1') // `code` → code
        .trim();
};

export const openAIRecommendationService = {
    validatePotatoLeafImage: async ({
        imageBase64,
        mimeType = 'image/jpeg',
    }: PotatoLeafValidationInput): Promise<PotatoLeafValidationResult> => {
        const apiKey = getOpenAIApiKey();

        if (!apiKey) {
            throw new Error('OPENAI_API_KEY is not configured');
        }

        const response = await fetchWithTimeout(
            `${OPENAI_CONFIG.baseUrl}/chat/completions`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${apiKey}`,
                },
                body: JSON.stringify({
                    model: OPENAI_CONFIG.model,
                    temperature: 0,
                    response_format: { type: 'json_object' },
                    messages: [
                        {
                            role: 'system',
                            content:
                                'You are validating agricultural images. Determine if the image is a potato leaf. Return strict JSON with keys: isPotatoLeaf (boolean), reason (string under 25 words).',
                        },
                        {
                            role: 'user',
                            content: [
                                {
                                    type: 'text',
                                    text: 'Check if this is a potato leaf image. If not potato leaf, explain briefly what it seems to be.',
                                },
                                {
                                    type: 'image_url',
                                    image_url: {
                                        url: `data:${mimeType};base64,${imageBase64}`,
                                    },
                                },
                            ],
                        },
                    ],
                }),
            },
            OPENAI_CONFIG.timeoutMs,
        );

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`OpenAI image validation failed (${response.status}): ${errorBody}`);
        }

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content?.trim();

        if (!content) {
            throw new Error('OpenAI image validation returned no content');
        }

        try {
            const parsed = JSON.parse(content);
            return {
                isPotatoLeaf: Boolean(parsed?.isPotatoLeaf),
                reason: String(parsed?.reason || '').trim(),
            };
        } catch {
            const lowered = content.toLowerCase();
            const isPotatoLeaf = lowered.includes('true');
            return {
                isPotatoLeaf,
                reason: content,
            };
        }
    },

    generateDiseaseRecommendation: async ({
        predictedDisease,
        confidence,
        topPredictions,
    }: RecommendationInput): Promise<string> => {
        const apiKey = getOpenAIApiKey();

        if (!apiKey) {
            throw new Error('OPENAI_API_KEY is not configured');
        }

        const messages: OpenAIMessage[] = [
            {
                role: 'system',
                content:
                    'You are an agricultural assistant for potato farmers. Provide practical disease-management guidance in concise, plain text ONLY (no markdown, no asterisks, no special formatting). Use short paragraphs and include immediate next actions.',
            },
            {
                role: 'user',
                content: `Model prediction for a potato leaf:\n- Predicted class: ${predictedDisease}\n- Confidence: ${confidence}%\n- Top classes: ${topPredictions
                    .map(item => `${item.className} (${item.confidence}%)`)
                    .join(', ')}\n\nProvide:\n1) likely diagnosis\n2) immediate field actions\n3) treatment options\n4) prevention for next 7 days\n\nKeep response under 120 words. OUTPUT PLAIN TEXT ONLY, NO MARKDOWN.`,
            },
        ];

        const response = await fetchWithTimeout(
            `${OPENAI_CONFIG.baseUrl}/chat/completions`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${apiKey}`,
                },
                body: JSON.stringify({
                    model: OPENAI_CONFIG.model,
                    temperature: 0.2,
                    messages,
                }),
            },
            OPENAI_CONFIG.timeoutMs,
        );

        if (!response.ok) {
            const errorBody = await response.text();
            throw new Error(`OpenAI request failed (${response.status}): ${errorBody}`);
        }

        const data = await response.json();
        const content = data?.choices?.[0]?.message?.content?.trim();

        if (!content) {
            throw new Error('OpenAI response did not include recommendation text');
        }

        // Strip any markdown formatting to ensure plain text
        const plainText = stripMarkdown(content);
        return plainText;
    },
};
