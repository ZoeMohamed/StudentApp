import React, { useEffect, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { AuthService } from '@/services/authService';
import { useRouter, useRootNavigationState } from 'expo-router';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [pendingRedirect, setPendingRedirect] = useState(false);
  const colorScheme = useColorScheme();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();
  const isNavigationReady = rootNavigationState?.key != null;

  useEffect(() => {
    if (!isNavigationReady) {
      return;
    }
    const userData = AuthService.getUserDataFromStorage();
    if (userData.isLoggedIn && AuthService.getCurrentUser()) {
      router.replace('/dashboard');
    }
  }, [isNavigationReady, router]);

  useEffect(() => {
    if (pendingRedirect && isNavigationReady) {
      router.replace('/dashboard');
      setPendingRedirect(false);
    }
  }, [pendingRedirect, isNavigationReady, router]);

  const handleAuth = async () => {
    if (!email || !password) {
      setErrorMessage('Harap lengkapi email dan kata sandi.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password minimal 6 karakter.');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    try {
      if (isRegister) {
        await AuthService.register(email, password);
      } else {
        await AuthService.login(email, password);
      }
      setPendingRedirect(true);
    } catch (error: any) {
      let message = 'Terjadi kesalahan. Coba lagi.';
      if (error.code === 'auth/email-already-in-use') {
        message = 'Email sudah digunakan.';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Format email tidak valid.';
      } else if (error.code === 'auth/user-not-found') {
        message = 'Akun tidak ditemukan.';
      } else if (error.code === 'auth/wrong-password') {
        message = 'Password salah.';
      } else if (error.message) {
        message = error.message;
      }
      setErrorMessage(message);
    } finally {
      setIsLoading(false);
    }
  };

  const placeholderColor = colorScheme === 'dark' ? '#9ca3af' : '#6b7280';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <ThemedView style={styles.formCard}>
          <ThemedText type="title" style={styles.formTitle}>
            {isRegister ? 'Buat Akun' : 'Masuk Akun'}
          </ThemedText>
          <ThemedText style={styles.formSubtitle}>
            {isRegister
              ? 'Daftar untuk mulai menyimpan data mahasiswa Anda.'
              : 'Masukkan kredensial Anda untuk mengakses dashboard.'}
          </ThemedText>

          <View style={[styles.inputGroup, colorScheme === 'dark' && styles.inputGroupDark]}>
            <Ionicons name="mail-outline" color={placeholderColor} size={20} />
            <TextInput
              style={styles.input}
              placeholder="Alamat email"
              placeholderTextColor={placeholderColor}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          <View style={[styles.inputGroup, colorScheme === 'dark' && styles.inputGroupDark]}>
            <Ionicons name="lock-closed-outline" color={placeholderColor} size={20} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={placeholderColor}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password"
            />
          </View>

          {errorMessage ? (
            <View style={styles.errorBadge}>
              <Ionicons name="warning-outline" size={18} color="#fff" />
              <ThemedText style={styles.errorText}>{errorMessage}</ThemedText>
            </View>
          ) : null}

          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleAuth}
            disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <ThemedText style={styles.buttonText}>
                {isRegister ? 'Daftar' : 'Masuk'}
              </ThemedText>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => {
              setIsRegister(!isRegister);
              setErrorMessage('');
            }}>
            <ThemedText style={styles.switchText}>
              {isRegister ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar'}
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050B18',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  formCard: {
    width: '100%',
    borderRadius: 24,
    padding: 24,
    backgroundColor: '#111827ee',
    borderWidth: 1,
    borderColor: '#1f2937',
    gap: 16,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 18 },
  },
  formTitle: {
    fontSize: 28,
    textAlign: 'center',
  },
  formSubtitle: {
    textAlign: 'center',
    color: '#94a3b8',
    lineHeight: 20,
  },
  inputGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    paddingHorizontal: 14,
    backgroundColor: '#f9fafb',
    height: 54,
    gap: 10,
  },
  inputGroupDark: {
    borderColor: '#374151',
    backgroundColor: '#1f2937',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#f5f5f5',
  },
  button: {
    backgroundColor: '#2563EB',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#2563EB',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 12 },
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
  errorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  errorText: {
    color: '#fff',
    fontSize: 14,
    flex: 1,
  },
  switchButton: {
    alignItems: 'center',
    marginTop: 4,
  },
  switchText: {
    color: '#60a5fa',
    fontSize: 15,
    fontWeight: '600',
  },
});
