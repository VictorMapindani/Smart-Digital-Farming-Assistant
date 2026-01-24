import {initializeApp, getApps, FirebaseApp} from '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import messaging from '@react-native-firebase/messaging';

const firebaseConfig = {
  apiKey: 'AIzaSyAqX1WMpbjejoVY2bfl_JU93XzqENPZ7dw',
  authDomain: 'agrisphere-6272b.firebaseapp.com',
  projectId: 'agrisphere-6272b',
  storageBucket: 'agrisphere-6272b.appspot.com',
  messagingSenderId: '764250116804',
  appId: '1:764250116804:android:017d2fbfbd799f0db2ef91',
};

// Initialize Firebase if not already initialized
let app: FirebaseApp;
if (getApps().length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

export {app, auth, firestore, storage, messaging};
export default app;

