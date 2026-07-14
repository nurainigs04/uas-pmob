import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { colors } from '../constants/theme';
import { typography, spacing, radius } from '../constants/theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const validate = (): boolean => {
    if (!name.trim()) { setError('Nama lengkap wajib diisi'); return false; }
    if (!email.trim()) { setError('Email wajib diisi'); return false; }
    if (!email.includes('@')) { setError('Format email tidak valid'); return false; }
    if (!username.trim()) { setError('Username wajib diisi'); return false; }
    if (username.length < 3) { setError('Username minimal 3 karakter'); return false; }
    if (!password) { setError('Password wajib diisi'); return false; }
    if (password.length < 6) { setError('Password minimal 6 karakter'); return false; }
    if (password !== confirmPassword) { setError('Konfirmasi password tidak cocok'); return false; }
    return true;
  };

  const handleRegister = async () => {
    setError('');

    if (!validate()) return;

    setLoading(true);
    const err = await register(name.trim(), email.trim(), username.trim(), password);
    setLoading(false);

    if (err) {
      setError(err);
    } else {
      navigation.navigate('Login');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Ionicons name="layers-outline" size={28} color={colors.primaryLight} />
          </View>
          <Text style={styles.title}>Gabung Void</Text>
          <Text style={styles.subtitle}>
            Buat akun untuk mulai menjelajah ribuan produk inspiratif
          </Text>
        </View>

        <View style={styles.card}>
          <Input
            label="Nama Lengkap"
            icon="person-outline"
            placeholder="Masukkan nama kamu"
            autoCapitalize="words"
            value={name}
            onChangeText={(val) => { setName(val); setError(''); }}
          />

          <Input
            label="Email"
            icon="mail-outline"
            placeholder="Masukkan email kamu"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(val) => { setEmail(val); setError(''); }}
          />

          <Input
            label="Username"
            icon="at-outline"
            placeholder="Buat username unik"
            autoCapitalize="none"
            autoCorrect={false}
            value={username}
            onChangeText={(val) => { setUsername(val); setError(''); }}
          />

          <Input
            label="Password"
            icon="lock-closed-outline"
            placeholder="Buat password (min 6 karakter)"
            isPassword
            value={password}
            onChangeText={(val) => { setPassword(val); setError(''); }}
          />

          <Input
            label="Konfirmasi Password"
            icon="lock-closed-outline"
            placeholder="Ulangi password"
            isPassword
            value={confirmPassword}
            onChangeText={(val) => { setConfirmPassword(val); setError(''); }}
            onSubmitEditing={handleRegister}
          />

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <Button
            title="Daftar"
            onPress={handleRegister}
            loading={loading}
            disabled={loading}
            style={styles.submitButton}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Sudah punya akun? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Masuk</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: spacing.xxl,
    paddingVertical: spacing.xxl,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logoContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    letterSpacing: 2,
  },
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.errorLight,
    padding: spacing.md,
    borderRadius: radius.sm,
    marginBottom: spacing.md,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginLeft: spacing.sm,
    flex: 1,
  },
  submitButton: {
    marginTop: spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  footerLink: {
    ...typography.bodyBold,
    color: colors.primary,
  },
});
