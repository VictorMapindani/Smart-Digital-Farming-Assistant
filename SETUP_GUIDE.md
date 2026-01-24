# Complete Setup Guide for AgriSphere

This guide will walk you through setting up the AgriSphere mobile application from scratch.

## Step-by-Step Setup

### Step 1: Install Required Software

#### 1.1 Install Node.js
- Download Node.js v18 or higher from [nodejs.org](https://nodejs.org/)
- Run the installer and follow the prompts
- Verify installation:
  ```bash
  node --version
  npm --version
  ```

#### 1.2 Install React Native CLI
```bash
npm install -g react-native-cli
```

#### 1.3 Install Android Development Tools

**Option A: Using Physical Android Phone (Recommended - No Android Studio needed)**

You can test on your physical Android phone without installing Android Studio. You only need the Android SDK command-line tools:

1. Download **Android SDK Command-Line Tools**:
   - Go to [developer.android.com/studio#command-tools](https://developer.android.com/studio#command-tools)
   - Download "Command line tools only" for your OS
   - Extract to a folder (e.g., `C:\Android\sdk` on Windows or `~/Android/sdk` on macOS/Linux)

2. Install required SDK components:
   ```bash
   # Navigate to the tools/bin folder
   cd path/to/sdk/cmdline-tools/latest/bin
   
   # Install SDK Platform 33 and Build Tools
   sdkmanager "platform-tools" "platforms;android-33" "build-tools;33.0.0"
   ```

3. Set environment variables:
   - **Windows**: Add to System Environment Variables
     - `ANDROID_HOME` = `C:\Android\sdk` (or your SDK path)
     - Add to PATH: `%ANDROID_HOME%\platform-tools`
   - **macOS/Linux**: Add to `~/.bash_profile` or `~/.zshrc`
     ```bash
     export ANDROID_HOME=$HOME/Android/sdk
     export PATH=$PATH:$ANDROID_HOME/platform-tools
     ```

4. Enable USB Debugging on your phone:
   - Go to **Settings** > **About Phone**
   - Tap **Build Number** 7 times to enable Developer Options
   - Go back to **Settings** > **Developer Options**
   - Enable **USB Debugging**
   - Connect phone to computer via USB
   - When prompted, allow USB debugging on your phone

5. Verify connection:
   ```bash
   adb devices
   # You should see your device listed
   ```

**Option B: Using Android Studio (For Emulator/AVD)**

If you want to use an Android emulator instead of a physical device:

1. Download from [developer.android.com/studio](https://developer.android.com/studio)
2. Install Android Studio
3. Open Android Studio > Configure > SDK Manager
4. Install:
   - Android SDK Platform 33
   - Android SDK Build-Tools
   - Android Virtual Device (AVD)
5. Set environment variables (same as Option A)

#### 1.4 Install Xcode (macOS only, for iOS)
- Download from Mac App Store
- Install Xcode Command Line Tools:
  ```bash
  xcode-select --install
  ```

#### 1.5 Install Java Development Kit (JDK)
- Download JDK 11 or higher from [adoptium.net](https://adoptium.net/)
- Install and set `JAVA_HOME` environment variable

### Step 2: Project Setup

#### 2.1 Install Dependencies
```bash
# Navigate to project directory
cd Victor

# Install npm packages
npm install

# For iOS (macOS only)
cd ios
pod install
cd ..
```

#### 2.2 Verify Installation
```bash
# Check React Native
npx react-native --version

# Check Android setup
adb version
```

### Step 3: Firebase Configuration

#### 3.1 Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: "AgriSphere"
4. Disable Google Analytics (optional)
5. Click "Create Project"

#### 3.2 Enable Authentication
1. In Firebase Console, go to **Authentication**
2. Click "Get Started"
3. Go to **Sign-in method** tab
4. Enable **Email/Password**
5. Click "Save"

#### 3.3 Create Firestore Database
1. Go to **Firestore Database**
2. Click "Create database"
3. Select "Start in test mode" (for development)
4. Choose a location (closest to your users)
5. Click "Enable"

#### 3.4 Enable Storage
1. Go to **Storage**
2. Click "Get started"
3. Select "Start in test mode"
4. Choose same location as Firestore
5. Click "Done"

#### 3.5 Add Android App
1. In Firebase Console, click the Android icon
2. Package name: `com.agrisphere`
3. App nickname: "AgriSphere Android" (optional)
4. Click "Register app"
5. Download `google-services.json`
6. Place file in: `android/app/google-services.json`

#### 3.6 Add iOS App (macOS only)
1. In Firebase Console, click the iOS icon
2. Bundle ID: `com.agrisphere`
3. App nickname: "AgriSphere iOS" (optional)
4. Click "Register app"
5. Download `GoogleService-Info.plist`
6. Open Xcode, drag file into `ios/AgriSphere/` folder
7. Check "Copy items if needed"

#### 3.7 Update Firebase Config
1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll to "Your apps" section
3. Copy the config values
4. Open `src/config/firebase.ts`
5. Replace placeholder values:
   ```typescript
   const firebaseConfig = {
     apiKey: 'AIza...', // From Firebase Console
     authDomain: 'your-project.firebaseapp.com',
     projectId: 'your-project-id',
     storageBucket: 'your-project.appspot.com',
     messagingSenderId: '123456789',
     appId: '1:123456789:android:abc123',
   };
   ```

### Step 4: Android Configuration

#### 4.1 Update build.gradle
The `android/app/build.gradle` file should already be configured. Verify:
- `minSdkVersion` is 21 or higher
- `targetSdkVersion` is 33 or higher

#### 4.2 Add Google Services Plugin
1. Open `android/build.gradle`
2. Add to `dependencies`:
   ```gradle
   classpath 'com.google.gms:google-services:4.4.0'
   ```
3. Open `android/app/build.gradle`
4. Add at the top:
   ```gradle
   apply plugin: 'com.google.gms.google-services'
   ```

#### 4.3 Verify Permissions
Check `android/app/src/main/AndroidManifest.xml` has:
- Internet permission
- Location permissions
- Camera permission
- Storage permissions

### Step 5: iOS Configuration (macOS only)

#### 5.1 Install Pods
```bash
cd ios
pod install
cd ..
```

#### 5.2 Update Info.plist
1. Open `ios/AgriSphere/Info.plist` in Xcode
2. Add these keys:
   ```xml
   <key>NSLocationWhenInUseUsageDescription</key>
   <string>AgriSphere needs your location to find nearby dealers</string>
   <key>NSCameraUsageDescription</key>
   <string>AgriSphere needs camera access to capture leaf images</string>
   <key>NSPhotoLibraryUsageDescription</key>
   <string>AgriSphere needs photo library access to select images</string>
   ```

### Step 6: Run the Application

#### 6.1 Start Metro Bundler
```bash
npm start
```
Keep this terminal open.

#### 6.2 Run on Android

**Using Physical Device (No Android Studio needed):**
1. Connect your Android phone to your computer via USB
2. Ensure USB debugging is enabled (see Step 1.3)
3. Verify device is connected:
   ```bash
   adb devices
   # Should show your device
   ```
4. In a new terminal:
   ```bash
   npm run android
   ```
5. The app will build and install on your phone automatically

**Using Android Emulator:**
1. Open Android Studio
2. Start an Android Virtual Device (AVD) from AVD Manager
3. Wait for emulator to fully boot
4. In a new terminal:
   ```bash
   npm run android
   ```

#### 6.3 Run on iOS (macOS only)
1. Open Xcode
2. Open `ios/AgriSphere.xcworkspace` (not .xcodeproj)
3. Select a simulator or device
4. In terminal:
   ```bash
   npm run ios
   ```

### Step 7: Test the Application

1. **Create Test Accounts**
   - Register as a Farmer
   - Register as a Dealer

2. **Test Farmer Features**
   - Add a field
   - Capture/upload an image for disease detection
   - View nearby dealers
   - Check crop advisories

3. **Test Dealer Features**
   - Add a warehouse
   - Add products
   - View dashboard

### Troubleshooting

#### Metro Bundler Issues
```bash
# Clear cache and restart
npm start -- --reset-cache
```

#### Android Build Issues
```bash
# Clean build
cd android
./gradlew clean
cd ..
npm run android
```

#### Physical Device Not Detected
- Ensure USB debugging is enabled on your phone
- Try different USB cable or USB port
- On Windows: Install phone manufacturer's USB drivers (Samsung, Xiaomi, etc.)
- Verify connection: `adb devices` should show your device
- If device shows as "unauthorized", check your phone and tap "Allow" when prompted
- Try: `adb kill-server && adb start-server`

#### iOS Build Issues
```bash
# Clean pods
cd ios
pod deintegrate
pod install
cd ..
```

#### Firebase Connection Issues
- Verify `google-services.json` / `GoogleService-Info.plist` are in correct locations
- Check Firebase config values in `src/config/firebase.ts`
- Ensure internet connection is active
- Check Firebase Console for service status

#### Permission Issues
- Android: Check AndroidManifest.xml
- iOS: Check Info.plist for permission descriptions
- Grant permissions when prompted on device

### Next Steps

1. **Integrate TensorFlow Lite Model**
   - Convert `agrisphere_model.tflite` to TensorFlow.js format
   - Update `src/services/diseaseDetectionService.ts`

2. **Configure Push Notifications**
   - Set up Firebase Cloud Messaging
   - Implement notification handlers

3. **Production Build**
   - Generate signing keys
   - Configure app icons
   - Build release APK/IPA

## Need Help?

- Check the main [README.md](README.md) for more details
- React Native Docs: https://reactnative.dev/docs/getting-started
- Firebase Docs: https://firebase.google.com/docs

