import React, { useState } from 'react';
import { ZIMBABWE_DISTRICTS } from '../../constants/districts';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { TextInput, Button, Text, Snackbar, SegmentedButtons } from 'react-native-paper';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { UserType } from '../../types';

const RegisterScreen = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [userType, setUserType] = useState<UserType>('farmer');
  const [district, setDistrict] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigation = useNavigation();

  const handleRegister = async () => {
    if (!name || !email || !password || !confirmPassword || !district) {
      setError('Please fill in all required fields, including district');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await register(email, password, name, userType, phone || undefined, district);
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text variant="displaySmall" style={styles.title}>
            Create Account
          </Text>

          <SegmentedButtons
            value={userType}
            onValueChange={value => setUserType(value as UserType)}
            buttons={[
              { value: 'farmer', label: 'Farmer' },
              { value: 'dealer', label: 'Dealer' },
            ]}
            style={styles.segmentedButtons}
          />


          <TextInput
            label="Full Name"
            value={name}
            onChangeText={setName}
            mode="outlined"
            textColor="#000"
            style={styles.input}
          />

          {/* Zimbabwe District Dropdown */}
          <Text style={{ marginTop: 10, marginBottom: 4 }}>District (Zimbabwe)</Text>
          <View style={{ borderWidth: 1, borderColor: '#ccc', borderRadius: 4, marginBottom: 12 }}>
            <ScrollView style={{ maxHeight: 150 }}>
              {ZIMBABWE_DISTRICTS.map((d) => (
                <Button
                  key={d}
                  mode={district === d ? 'contained' : 'text'}
                  onPress={() => setDistrict(d)}
                  style={{ justifyContent: 'flex-start', backgroundColor: district === d ? '#e0e0e0' : undefined }}
                  labelStyle={{ color: '#000', textAlign: 'left' }}
                  contentStyle={{ justifyContent: 'flex-start' }}
                >
                  {d}
                </Button>
              ))}
            </ScrollView>
          </View>
          {district ? (
            <Text style={{ color: 'green', marginBottom: 8 }}>Selected: {district}</Text>
          ) : null}

          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            textColor="#000"
            style={styles.input}
          />

          <TextInput
            label="Phone (Optional)"
            value={phone}
            onChangeText={setPhone}
            mode="outlined"
            keyboardType="phone-pad"
            textColor="#000"
            style={styles.input}
          />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry
            textColor="#000"
            style={styles.input}
          />

          <TextInput
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            mode="outlined"
            secureTextEntry
            textColor="#000"
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={handleRegister}
            loading={loading}
            disabled={loading}
            style={styles.button}>
            Register
          </Button>

          <Button
            mode="text"
            onPress={() => navigation.goBack()}
            style={styles.linkButton}>
            Already have an account? Login
          </Button>
        </View>
      </ScrollView>

      <Snackbar
        visible={!!error}
        onDismiss={() => setError('')}
        duration={3000}>
        {error}
      </Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  content: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  title: {
    textAlign: 'center',
    color: '#4CAF50',
    marginBottom: 20,
    fontWeight: 'bold',
  },
  segmentedButtons: {
    marginBottom: 20,
  },
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 10,
    paddingVertical: 5,
    backgroundColor: '#4CAF50',
  },
  linkButton: {
    marginTop: 15,
  },
});

export default RegisterScreen;

