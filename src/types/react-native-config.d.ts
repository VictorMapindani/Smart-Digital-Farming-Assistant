declare module 'react-native-config' {
    const Config: {
        OPENAI_API_KEY?: string;
        [key: string]: string | undefined;
    };
    export default Config;
}
