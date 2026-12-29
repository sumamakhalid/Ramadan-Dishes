declare module 'react-native-config' {
  export interface NativeConfig {
    API_BASE_URL?: string;
    API_BASE_URL_ANDROID?: string;
    GOOGLE_WEB_CLIENT_ID?: string;
    GOOGLE_IOS_CLIENT_ID?: string;
    RATE_APP_URL?: string;
  }

  export const Config: NativeConfig;
  export default Config;
}
