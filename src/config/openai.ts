const readApiKeyFromConfig = (): string => {
    try {
        const configModule = require('react-native-config');
        const config = configModule?.default || configModule;
        return String(config?.OPENAI_API_KEY || '').trim();
    } catch {
        return '';
    }
};

export const OPENAI_CONFIG = {
    apiKey: '',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    timeoutMs: 15000,
};

export const getOpenAIApiKey = (): string => {
    const envKey = readApiKeyFromConfig();
    if (envKey) {
        return envKey;
    }

    return OPENAI_CONFIG.apiKey.trim();
};
