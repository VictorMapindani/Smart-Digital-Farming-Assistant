# AgriSphere Mobile Application

A comprehensive React Native mobile application for Zimbabwean smallholder potato farmers, integrating AI-based disease detection, geolocation-based dealer recommendations, and automated crop stage advisories.

## Features

### For Farmers
- **AI Disease Detection**: Capture or upload potato leaf images to detect diseases using TensorFlow Lite
- **Field Management**: Add and manage multiple potato fields with location tracking
- **Crop Advisories**: Receive stage-specific farming guidance based on variety and planting date
- **Nearby Dealers**: Find agro-dealers within a 50km radius using GPS
- **Scan History**: View all disease detection scans with results and advice
- **Dashboard**: Track field statistics, scan history, and crop health status
- **Ratings**: Rate dealers after transactions

### For Dealers
- **Warehouse Management**: Add and manage multiple warehouse locations
- **Product Management**: Create and manage product listings with pricing
- **Dashboard**: View warehouse and product statistics
- **Ratings**: View and receive ratings from farmers

## Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download from [nodejs.org](https://nodejs.org/)

2. **React Native CLI**
   ```bash
   npm install -g react-native-cli
   ```

3. **Android Studio** (for Android development)
   - Download from [developer.android.com](https://developer.android.com/studio)
   - Install Android SDK, Android SDK Platform, and Android Virtual Device

4. **Xcode** (for iOS development - macOS only)
   - Download from the Mac App Store

5. **Firebase Account**
   - Create a project at [firebase.google.com](https://firebase.google.com)

6. **Java Development Kit (JDK)**
   - JDK 11 or higher

## Installation Steps

### 1. Clone and Install Dependencies

```bash
# Navigate to the project directory
cd Victor

# Install Node.js dependencies
npm install

# For iOS (macOS only)
cd ios && pod install && cd ..
```

### 2. Firebase Setup

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add Project"
   - Follow the setup wizard

2. **Enable Firebase Services**
   - **Authentication**: Go to Authentication > Sign-in method > Enable Email/Password
   - **Firestore Database**: Go to Firestore Database > Create database > Start in test mode
   - **Storage**: Go to Storage > Get started > Start in test mode
   - **Cloud Messaging**: Go to Cloud Messaging (for future push notifications)

3. **Add Android App to Firebase**
   - In Firebase Console, click "Add app" > Android
   - Package name: `com.agrisphere`
   - Download `google-services.json`
   - Place it in `android/app/google-services.json`

4. **Add iOS App to Firebase** (macOS only)
   - In Firebase Console, click "Add app" > iOS
   - Bundle ID: `com.agrisphere`
   - Download `GoogleService-Info.plist`
   - Place it in `ios/GoogleService-Info.plist`

5. **Update Firebase Configuration**
   - Open `src/config/firebase.ts`
   - Replace the placeholder values with your Firebase project credentials:
     ```typescript
     const firebaseConfig = {
       apiKey: 'YOUR_API_KEY',
       authDomain: 'YOUR_PROJECT_ID.firebaseapp.com',
       projectId: 'YOUR_PROJECT_ID',
       storageBucket: 'YOUR_PROJECT_ID.appspot.com',
       messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
       appId: 'YOUR_APP_ID',
     };
     ```
   - You can find these values in Firebase Console > Project Settings > General

### 3. Android Setup

1. **Update Android Configuration**
   - The `android/app/build.gradle` file is already configured
   - Ensure `google-services.json` is in `android/app/`

2. **Update AndroidManifest.xml**
   - Permissions are already configured in `android/app/src/main/AndroidManifest.xml`

### 4. iOS Setup (macOS only)

1. **Install CocoaPods dependencies**
   ```bash
   cd ios
   pod install
   cd ..
   ```

2. **Update Info.plist**
   - Add location and camera permissions descriptions:
     ```xml
     <key>NSLocationWhenInUseUsageDescription</key>
     <string>AgriSphere needs your location to find nearby dealers</string>
     <key>NSCameraUsageDescription</key>
     <string>AgriSphere needs camera access to capture leaf images for disease detection</string>
     <key>NSPhotoLibraryUsageDescription</key>
     <string>AgriSphere needs photo library access to select images for disease detection</string>
     ```

### 5. TensorFlow Lite Model Setup

The app includes a placeholder for TensorFlow Lite model integration. To use the actual model:

1. **Convert TFLite to TensorFlow.js Format**
   - Your model file `agrisphere_model.tflite` needs to be converted
   - Use TensorFlow.js converter: `tensorflowjs_converter --input_format=tf_lite --output_format=tfjs_graph_model agrisphere_model.tflite model_output/`
   - Place the converted files in `assets/models/`

2. **Update Disease Detection Service**
   - Modify `src/services/diseaseDetectionService.ts` to load the converted model
   - Update image preprocessing to match your model's input requirements

### 6. Run the Application

**For Android:**
```bash
# Start Metro bundler
npm start

# In a new terminal, run Android app
npm run android
```

**For iOS (macOS only):**
```bash
# Start Metro bundler
npm start

# In a new terminal, run iOS app
npm run ios
```

## Project Structure

```
AgriSphere/
├── src/
│   ├── config/          # Firebase configuration
│   ├── context/         # React Context (Auth)
│   ├── navigation/      # Navigation setup
│   ├── screens/         # All screen components
│   │   ├── auth/        # Login, Register
│   │   ├── farmer/      # Farmer-specific screens
│   │   ├── dealer/      # Dealer-specific screens
│   │   └── common/      # Shared screens
│   ├── services/        # Business logic services
│   └── types/           # TypeScript type definitions
├── android/             # Android native code
├── ios/                 # iOS native code (macOS only)
├── package.json         # Dependencies
└── README.md           # This file
```

## Key Services

- **authService**: User authentication (register, login, logout)
- **fieldService**: Field management for farmers
- **diseaseDetectionService**: AI disease detection using TensorFlow Lite
- **dealerService**: Warehouse and product management
- **locationService**: GPS location and distance calculations
- **scanService**: Disease scan history management
- **advisoryService**: Crop stage-based advisory generation
- **ratingService**: User rating system

## Firestore Database Structure

### Collections:
- `users`: User profiles (farmers and dealers)
- `fields`: Farmer fields with location and planting info
- `warehouses`: Dealer warehouse locations
- `products`: Dealer product listings
- `scans`: Disease detection scan history
- `advisories`: Crop stage advisories
- `ratings`: User ratings and reviews

## Troubleshooting

### Common Issues:

1. **Metro bundler won't start**
   - Clear cache: `npm start -- --reset-cache`
   - Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

2. **Android build fails**
   - Clean build: `cd android && ./gradlew clean && cd ..`
   - Check Java version: `java -version` (should be 11+)

3. **iOS build fails**
   - Clean pods: `cd ios && pod deintegrate && pod install && cd ..`
   - Clean Xcode build folder: Product > Clean Build Folder

4. **Firebase connection issues**
   - Verify `google-services.json` / `GoogleService-Info.plist` are in correct locations
   - Check Firebase configuration in `src/config/firebase.ts`
   - Ensure Firebase services are enabled in Firebase Console

5. **Location permission denied**
   - Check AndroidManifest.xml permissions
   - For iOS, verify Info.plist has location permission descriptions

6. **Image picker not working**
   - Verify camera/photo library permissions are granted
   - Check `react-native-image-picker` is properly linked

## Development Notes

- The app uses React Native Paper for UI components
- Navigation is handled by React Navigation
- State management uses React Context API
- Offline support: Firestore automatically handles offline persistence
- The disease detection currently uses mock predictions - integrate your actual TensorFlow Lite model

## Next Steps

1. **Complete TensorFlow Lite Integration**
   - Convert your model to TensorFlow.js format
   - Implement proper image preprocessing
   - Test with real images

2. **Add Push Notifications**
   - Configure Firebase Cloud Messaging
   - Implement notification handlers
   - Add notification scheduling for crop advisories

3. **Enhance Offline Support**
   - Implement local caching for critical data
   - Add sync indicators
   - Handle offline image capture

4. **Testing**
   - Add unit tests for services
   - Add integration tests for critical flows
   - Test on physical devices

5. **Production Build**
   - Generate signing keys for Android
   - Configure app icons and splash screens
   - Set up CI/CD pipeline

## Support

For issues or questions, please refer to:
- [React Native Documentation](https://reactnative.dev/)
- [Firebase Documentation](https://firebase.google.com/docs)
- [React Navigation Documentation](https://reactnavigation.org/)

## License

This project is proprietary software for AgriSphere.

