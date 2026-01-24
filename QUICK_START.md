# Quick Start Guide - AgriSphere

## Prerequisites Checklist
- [ ] Node.js v18+ installed
- [ ] Android SDK tools (for Android) - **OR** Android Studio (only if using emulator)
- [ ] Physical Android phone with USB debugging enabled (recommended) **OR** Android Studio with emulator
- [ ] Firebase account created
- [ ] Java JDK 11+ installed

**Note:** You don't need Android Studio if testing on a physical device! Just install the Android SDK command-line tools. See [SETUP_GUIDE.md](SETUP_GUIDE.md) for details.

## 5-Minute Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Firebase Setup (5 minutes)
1. Create project at [firebase.google.com](https://firebase.google.com)
2. Enable: Authentication (Email/Password), Firestore, Storage
3. Add Android app → Download `google-services.json` → Place in `android/app/`
4. Add iOS app (if needed) → Download `GoogleService-Info.plist` → Place in `ios/`
5. Update `src/config/firebase.ts` with your Firebase config values

### 3. Run the App
```bash
# Terminal 1: Start Metro
npm start

# Terminal 2: Run Android
npm run android

# OR Terminal 2: Run iOS (macOS only)
npm run ios
```

## First Time Setup Issues?

### Metro won't start?
```bash
npm start -- --reset-cache
```

### Android build fails?
```bash
cd android && ./gradlew clean && cd ..
npm run android
```

### Can't connect to Firebase?
- Check `google-services.json` is in `android/app/`
- Verify Firebase config in `src/config/firebase.ts`
- Ensure internet connection

### Phone not detected?
- Enable USB debugging: Settings > Developer Options > USB Debugging
- Verify: `adb devices` should show your device
- Try different USB cable/port
- On Windows: Install phone manufacturer's USB drivers

## What's Next?

1. **Test the App**: Register as both farmer and dealer
2. **Add Fields**: Create test fields with different planting dates
3. **Test Disease Detection**: Use the camera to capture leaf images
4. **Find Dealers**: Test location-based dealer search
5. **Integrate Model**: Convert your TFLite model to TensorFlow.js format

## Key Files to Know

- `src/config/firebase.ts` - Firebase configuration
- `src/services/` - All business logic
- `src/screens/` - All UI screens
- `package.json` - Dependencies

## Need More Help?

See [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions.

