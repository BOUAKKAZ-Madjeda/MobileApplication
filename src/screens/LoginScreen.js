import React, { useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import Screen from '../components/Screen';
import PasswordInput from '../components/PasswordInput';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/errors';
import { globalStyles, COLORS } from '../styles';
import SpinningHourglass from '../components/SpinningHourglass';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen({ navigation }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    try {
      setLoading(true);
      // بعد النجاح، AuthContext يحدّث user والـApp.js يبدل الشاشات أوتوماتيك
      await login(email.trim(), password);
    } catch (err) {
      console.error('Login error:', err);
      Alert.alert('Login Error', getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <Screen edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 10 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={globalStyles.card}>
            <Text style={[globalStyles.sectionTitle, { textAlign: 'center', marginBottom: 20 }]}>
             Car<Text style={globalStyles.logoSpan}>Tify</Text> Login
            </Text>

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

            <PasswordInput value={password} onChangeText={setPassword} />

            <TouchableOpacity
              style={[
                globalStyles.primaryButton,
                { height: 50, justifyContent: 'center' },
                loading && { opacity: 0.6 },
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[globalStyles.primaryButtonText, { fontSize: 16, textAlign: 'center' }]}>
                  Sign In
                </Text>
              )}
            </TouchableOpacity>

            {loading && (
  <View
    style={{
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginTop: 12,
    }}
  >
    <SpinningHourglass />
    <Text style={{ color: COLORS.textMuted, fontSize: 12, flexShrink: 1 }}>
      First request may take up to a minute while the server wakes up
    </Text>
  </View>
)}

            <TouchableOpacity
              style={{ marginTop: 18, alignItems: 'center' }}
              onPress={() => navigation.navigate('Register')}
            >
              <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>
                Don't have an account?{' '}
                <Text style={{ color: COLORS.textAccent, textDecorationLine: 'underline' }}>Sign Up</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
