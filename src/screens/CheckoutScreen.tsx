import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useCart } from '../context/CartContext';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import Toast from 'react-native-toast-message';
import { colors } from '../constants/theme';
import { typography, spacing, radius } from '../constants/theme';

function formatPrice(usdPrice: number): string {
  return Math.round(usdPrice * 15000).toLocaleString('id-ID');
}

export function CheckoutScreen() {
  const navigation = useNavigation();
  const { items, totalPrice, clearCart } = useCart();
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalIDR = totalPrice * 15000;
  const shipping = totalIDR > 200000 ? 0 : 15000;
  const grandTotalIDR = totalIDR + shipping;

  const handleOrder = async () => {
    setError('');
    if (!address.trim()) {
      setError('Alamat wajib diisi');
      return;
    }

    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    await clearCart();
    setLoading(false);

    Toast.show({
      type: 'success',
      text1: 'Pesanan Berhasil!',
      text2: 'Barangmu lagi disiapkan, pantau terus ya!',
    });

    navigation.goBack();
  };

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="checkmark-circle" size={64} color={colors.success} />
        <Text style={styles.emptyTitle}>Pesanan Berhasil!</Text>
        <Text style={styles.emptyMessage}>Terima kasih udah belanja di Void!</Text>
        <Button title="Kembali" onPress={() => navigation.goBack()} variant="primary" style={styles.emptyButton} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>

      <Text style={styles.title}>Checkout</Text>
      <Text style={styles.subtitle}>Langkah terakhir sebelum barang jadi milikmu!</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Alamat Pengiriman</Text>
        <Text style={styles.label}>Alamat Lengkap</Text>
        <View style={[styles.addressWrapper, error && styles.addressWrapperError]}>
          <Ionicons name="location-outline" size={20} color={error ? colors.error : colors.textMuted} style={styles.addressIcon} />
          <TextInput
            style={styles.addressInput}
            placeholder="Masukkan alamat kamu"
            placeholderTextColor={colors.textMuted}
            value={address}
            onChangeText={(val) => { setAddress(val); setError(''); }}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
          />
        </View>
        <Input
          label="No. HP"
          icon="call-outline"
          placeholder="Masukkan nomor HP"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
        />
        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle" size={16} color={colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Barang Dibeli ({items.length})</Text>
        {items.map((item) => {
          const price = item.product.price * (1 - item.product.discountPercentage / 100);
          return (
            <View key={item.product.id} style={styles.orderItem}>
              <Text style={styles.orderItemName} numberOfLines={1}>{item.product.title}</Text>
              <Text style={styles.orderItemQty}>x{item.quantity}</Text>
              <Text style={styles.orderItemPrice}>Rp{formatPrice(price * item.quantity)}</Text>
            </View>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ringkasan Pembayaran</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>Rp{Math.round(totalIDR).toLocaleString('id-ID')}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Ongkos Kirim</Text>
          <Text style={styles.summaryValue}>{shipping === 0 ? 'GRATIS' : `Rp${shipping.toLocaleString('id-ID')}`}</Text>
        </View>
        {shipping === 0 && (
          <View style={styles.freeShippingBadge}>
            <Ionicons name="flash" size={14} color={colors.white} />
            <Text style={styles.freeShippingText}>GRATIS ONGKIR</Text>
          </View>
        )}
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>Rp{Math.round(grandTotalIDR).toLocaleString('id-ID')}</Text>
        </View>
      </View>

      <View style={styles.ecoInfo}>
        <Ionicons name="leaf" size={18} color={colors.secondary} />
        <Text style={styles.ecoInfoText}>Dengan beli barang bekas, kamu ikut mengurangi sampah!</Text>
      </View>

      <Button
        title={loading ? 'Memproses...' : 'Beli Sekarang'}
        onPress={handleOrder}
        loading={loading}
        disabled={loading}
        variant="primary"
        style={styles.orderButton}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: spacing.xl },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', marginTop: spacing.xxxl, marginBottom: spacing.md },
  title: { ...typography.h1, color: colors.text, marginBottom: spacing.xs },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.xxl },
  section: { marginBottom: spacing.xxl },
  sectionTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.md },
  label: { ...typography.bodyBold, color: colors.text, marginBottom: spacing.sm },
  addressWrapper: {
    flexDirection: 'row', backgroundColor: colors.surface, borderWidth: 1.5,
    borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md,
    minHeight: 88, paddingTop: spacing.md, marginBottom: spacing.lg,
  },
  addressWrapperError: { borderColor: colors.error },
  addressIcon: { marginRight: spacing.sm, marginTop: 2 },
  addressInput: { flex: 1, ...typography.body, color: colors.text, lineHeight: 22 },
  errorBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.errorLight,
    padding: spacing.md, borderRadius: radius.sm, marginBottom: spacing.md,
  },
  errorText: { ...typography.caption, color: colors.error, marginLeft: spacing.sm, flex: 1 },
  orderItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.sm,
    borderWidth: 1, borderColor: colors.border,
  },
  orderItemName: { ...typography.body, color: colors.text, flex: 1 },
  orderItemQty: { ...typography.body, color: colors.textSecondary, marginHorizontal: spacing.md },
  orderItemPrice: { ...typography.bodyBold, color: colors.primary },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  summaryLabel: { ...typography.body, color: colors.textSecondary },
  summaryValue: { ...typography.body, color: colors.text, fontWeight: '600' },
  freeShippingBadge: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start',
    backgroundColor: colors.success, paddingHorizontal: spacing.sm,
    paddingVertical: 3, borderRadius: radius.sm, marginBottom: spacing.sm,
  },
  freeShippingText: { ...typography.small, color: colors.white, fontWeight: '700', marginLeft: 4 },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  totalLabel: { ...typography.h3, color: colors.text },
  totalValue: { ...typography.h3, color: colors.primary },
  ecoInfo: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceAlt,
    padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.xxl,
  },
  ecoInfoText: { ...typography.caption, color: colors.secondary, marginLeft: spacing.sm, flex: 1, lineHeight: 18 },
  orderButton: { marginBottom: spacing.xxxl },
  emptyContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: colors.background, padding: spacing.xxxl,
  },
  emptyTitle: { ...typography.h2, color: colors.text, marginTop: spacing.lg },
  emptyMessage: { ...typography.body, color: colors.textSecondary, textAlign: 'center', marginTop: spacing.md, lineHeight: 22 },
  emptyButton: { marginTop: spacing.xxl, minWidth: 200 },
});
