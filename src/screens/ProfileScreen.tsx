import React from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { colors } from '../constants/theme';
import { typography, spacing, radius } from '../constants/theme';

const MENU_ITEMS = [
  { icon: 'person-outline' as const, label: 'Akun Saya', desc: 'Kelola informasi profil' },
  { icon: 'notifications-outline' as const, label: 'Notifikasi', desc: 'Atur preferensi notifikasi' },
  { icon: 'shield-checkmark-outline' as const, label: 'Privasi & Keamanan', desc: 'Pengaturan keamanan akun' },
  { icon: 'help-circle-outline' as const, label: 'Pusat Bantuan', desc: 'FAQ dan bantuan' },
  { icon: 'information-circle-outline' as const, label: 'Tentang Void', desc: 'Versi 1.0.0' },
];

export function ProfileScreen() {
  const { state, logout } = useAuth();
  const { user } = state;

  const handleLogout = () => {
    Alert.alert('Yakin mau logout?', 'Data kamu tetap aman kok!', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => logout() },
    ]);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.headerSection}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={36} color={colors.primary} />
          </View>
        </View>
        <Text style={styles.name}>{user?.firstName} {user?.lastName}</Text>
        <Text style={styles.email}>{user?.email || user?.username}</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="heart" size={22} color={colors.accent} />
          <Text style={styles.statValue}>-</Text>
          <Text style={styles.statLabel}>Disukai</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="cart" size={22} color={colors.primary} />
          <Text style={styles.statValue}>-</Text>
          <Text style={styles.statLabel}>Pesanan</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="star" size={22} color={colors.warning} />
          <Text style={styles.statValue}>-</Text>
          <Text style={styles.statLabel}>Poin</Text>
        </View>
      </View>

      <View style={styles.menuSection}>
        {MENU_ITEMS.map((item, idx) => (
          <TouchableOpacity key={idx} style={styles.menuItem}>
            <View style={styles.menuIcon}>
              <Ionicons name={item.icon} size={22} color={colors.textSecondary} />
            </View>
            <View style={styles.menuInfo}>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <Text style={styles.menuDesc}>{item.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.logoutSection}>
        <Button title="Logout" onPress={handleLogout} variant="secondary" style={styles.logoutButton} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  headerSection: {
    alignItems: 'center', paddingTop: 12, paddingBottom: spacing.xl,
    paddingHorizontal: spacing.xl,
  },
  avatarContainer: { marginBottom: spacing.md },
  avatar: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: colors.surface, justifyContent: 'center',
    alignItems: 'center', borderWidth: 2, borderColor: colors.primary,
  },
  name: { ...typography.h2, color: colors.text },
  email: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  statsRow: {
    flexDirection: 'row', justifyContent: 'space-between',
    paddingHorizontal: spacing.xl, marginBottom: spacing.xxl,
  },
  statCard: {
    flex: 1, backgroundColor: colors.surface, borderRadius: radius.md,
    padding: spacing.lg, alignItems: 'center', marginHorizontal: spacing.xs,
    borderWidth: 1, borderColor: colors.border,
  },
  statValue: { ...typography.h2, color: colors.text, marginTop: spacing.xs },
  statLabel: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  menuSection: { paddingHorizontal: spacing.xl, marginBottom: spacing.xxl },
  menuItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.surface, padding: spacing.lg,
    borderRadius: radius.md, marginBottom: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  menuIcon: {
    width: 40, height: 40, borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt, justifyContent: 'center', alignItems: 'center',
  },
  menuInfo: { flex: 1, marginLeft: spacing.md },
  menuLabel: { ...typography.bodyBold, color: colors.text },
  menuDesc: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  logoutSection: { paddingHorizontal: spacing.xl, marginBottom: spacing.xxxl },
  logoutButton: { borderColor: colors.accent },
});
