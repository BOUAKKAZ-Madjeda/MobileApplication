import React, { useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import API from '../api/axios';
import Screen from '../components/Screen';
import PasswordInput from '../components/PasswordInput';
import { getErrorMessage } from '../utils/errors';
import { globalStyles, COLORS } from '../styles';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [commercialRegister, setCommercialRegister] = useState('');
  const [loading, setLoading] = useState(false);

  const roleButton = (value, label) => (
    <TouchableOpacity
      style={[
        {
          flex: 1,
          padding: 12,
          borderWidth: 1.5,
          borderColor: COLORS.border,
          borderRadius: 8,
          alignItems: 'center',
          backgroundColor: COLORS.inputBackground,
        },
        role === value && { backgroundColor: '#8b5cf61f', borderColor: COLORS.primary },
      ]}
      onPress={() => setRole(value)}
    >
      <Text
        style={[
          { fontSize: 13, color: COLORS.textMuted, fontWeight: 'bold' },
          role === value && { color: COLORS.textAccent },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      Alert.alert('Error', 'Please fill in all mandatory fields');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    if (role === 'seller' && !commercialRegister.trim()) {
      Alert.alert('Notice', 'Commercial register number is required for seller accounts');
      return;
    }

    try {
      setLoading(true);
      await API.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        commercialRegister: role === 'seller' ? commercialRegister.trim() : undefined,
      });

      Alert.alert('Success', 'Account created successfully! You can now sign in');
      navigation.goBack();
    } catch (err) {
      console.error('Register error:', err);
      Alert.alert('Registration Error', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={globalStyles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={globalStyles.card}>
            <Text style={[globalStyles.sectionTitle, { textAlign: 'center', marginBottom: 20 }]}>
              DZ<Text style={globalStyles.logoSpan}>Tech</Text> Register
            </Text>

            <TextInput
              style={globalStyles.input}
              placeholder="Full Name"
              placeholderTextColor={COLORS.textMuted}
              value={name}
              onChangeText={setName}
            />

            <TextInput
              style={globalStyles.input}
              placeholder="Email Address"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
            />

            <PasswordInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password (min 6 characters)"
            />

            <Text style={{ fontSize: 13, fontWeight: 'bold', color: COLORS.textMuted, marginBottom: 8 }}>
              Account Type:
            </Text>

            <View style={{ flexDirection: 'row', marginBottom: 15, gap: 10 }}>
              {roleButton('customer', ' Customer')}
              {roleButton('seller', ' Seller')}
            </View>

            {role === 'seller' && (
              <TextInput
                style={globalStyles.input}
                placeholder="Commercial Register (e.g., 16A1234567)"
                placeholderTextColor={COLORS.textMuted}
                value={commercialRegister}
                onChangeText={setCommercialRegister}
                autoCapitalize="characters"
              />
            )}

            <TouchableOpacity
              style={[
                globalStyles.primaryButton,
                { height: 50, justifyContent: 'center', marginTop: 10 },
                loading && { opacity: 0.6 },
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[globalStyles.primaryButtonText, { fontSize: 16, textAlign: 'center' }]}>
                  Create Account
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={{ marginTop: 18, alignItems: 'center' }}
              onPress={() => navigation.goBack()}
            >
              <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>
                Already have an account?{' '}
                <Text style={{ color: COLORS.textAccent, textDecorationLine: 'underline' }}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
