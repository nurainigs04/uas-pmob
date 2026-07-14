import React, { useCallback } from 'react';
import { View, Text, FlatList, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CartStackParamList } from '../types';
import { useCart, CartItem as CartItemType } from '../context/CartContext';
import { Button } from '../components/Button';
import { EmptyState } from '../components/EmptyState';
import { colors } from '../constants/theme';
import { typography, spacing, radius } from '../constants/theme';

function formatPrice(usdPrice: number): string {
  return Math.round(usdPrice * 15000).toLocaleString('id-ID');
}

export function CartScreen() {
  const { items, totalItems, totalPrice, updateQuantity, removeItem, clearCart } = useCart();
  const navigation = useNavigation<NativeStackNavigationProp<CartStackParamList>>();

  const handleCheckout = useCallback(() => {
    navigation.navigate('Checkout');
  }, [navigation]);

  const handleClearCart = useCallback(() => {
    Alert.alert('Kosongkan Keranjang?', 'Semua barang akan dihapus.', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus Semua', style: 'destructive', onPress: () => clearCart() },
    ]);
  }, [clearCart]);

  const renderItem = useCallback(
    ({ item }: { item: CartItemType }) => {
      const { product, quantity } = item;
      const priceAfterDiscount = product.price * (1 - product.discountPercentage / 100);

      return (
        <View style={styles.cartItem}>
          <Image source={{ uri: product.thumbnail }} style={styles.itemImage} />
          <View style={styles.itemInfo}>
            <Text style={styles.itemTitle} numberOfLines={2}>{product.title}</Text>
            <Text style={styles.itemPrice}>Rp{formatPrice(priceAfterDiscount)}</Text>
            <View style={styles.quantityRow}>
              <TouchableOpacity style={styles.qtyButton} onPress={() => updateQuantity(product.id, quantity - 1)}>
                <Ionicons name="remove" size={18} color={colors.text} />
              </TouchableOpacity>
              <Text style={styles.qtyText}>{quantity}</Text>
              <TouchableOpacity style={styles.qtyButton} onPress={() => updateQuantity(product.id, quantity + 1)}>
                <Ionicons name="add" size={18} color={colors.text} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => removeItem(product.id)}>
                <Ionicons name="trash-outline" size={18} color={colors.accent} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      );
    },
    [updateQuantity, removeItem]
  );

  const keyExtractor = useCallback((item: CartItemType) => item.product.id.toString(), []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text style={styles.title}>Keranjang</Text>
        <Text style={styles.subtitle}>
          {totalItems > 0 ? `${totalItems} barang` : 'Belum ada barang'}
        </Text>
      </View>
      {items.length > 0 && (
        <TouchableOpacity onPress={handleClearCart}>
          <Text style={styles.clearText}>Hapus Semua</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderFooter = () => {
    if (items.length === 0) return null;
    const totalIDR = totalPrice * 15000;
    const shipping = totalIDR > 200000 ? 0 : 15000;
    const grandTotalIDR = totalIDR + shipping;
    return (
      <View style={styles.footer}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Subtotal</Text>
          <Text style={styles.summaryValue}>Rp{Math.round(totalIDR).toLocaleString('id-ID')}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Ongkos Kirim</Text>
          <Text style={styles.summaryValue}>
            {shipping === 0 ? 'GRATIS' : `Rp${shipping.toLocaleString('id-ID')}`}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>Rp{Math.round(grandTotalIDR).toLocaleString('id-ID')}</Text>
        </View>
        <Button title="Checkout Sekarang" onPress={handleCheckout} variant="primary" style={styles.checkoutButton} />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <EmptyState icon="cart-outline" title="Keranjang kosong" message="Yuk cari barang keren di halaman Home dan tambahin ke keranjang!" />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={items.length === 0 ? styles.emptyContainer : styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 12, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg,
  },
  title: { ...typography.h2, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  clearText: { ...typography.bodyBold, color: colors.accent },
  listContent: { paddingBottom: spacing.xxxl },
  emptyContainer: { flexGrow: 1 },
  cartItem: {
    flexDirection: 'row', backgroundColor: colors.surface,
    marginHorizontal: spacing.lg, marginTop: spacing.md,
    borderRadius: radius.md, padding: spacing.md,
    borderWidth: 1, borderColor: colors.border,
  },
  itemImage: { width: 80, height: 80, borderRadius: radius.sm, backgroundColor: colors.surfaceAlt },
  itemInfo: { flex: 1, marginLeft: spacing.md, justifyContent: 'space-between' },
  itemTitle: { ...typography.bodyBold, color: colors.text, fontSize: 14 },
  itemPrice: { ...typography.bodyBold, color: colors.primary, marginTop: spacing.xs },
  quantityRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  qtyButton: {
    width: 32, height: 32, borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt, justifyContent: 'center',
    alignItems: 'center', borderWidth: 1, borderColor: colors.border,
  },
  qtyText: { ...typography.bodyBold, color: colors.text, marginHorizontal: spacing.md, minWidth: 20, textAlign: 'center' },
  deleteButton: { marginLeft: 'auto', width: 32, height: 32, justifyContent: 'center', alignItems: 'center' },
  footer: {
    backgroundColor: colors.surface, marginHorizontal: spacing.lg,
    marginTop: spacing.md, borderRadius: radius.md, padding: spacing.lg,
    borderWidth: 1, borderColor: colors.border,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm },
  summaryLabel: { ...typography.body, color: colors.textSecondary },
  summaryValue: { ...typography.body, color: colors.text, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: spacing.sm },
  totalLabel: { ...typography.h3, color: colors.text },
  totalValue: { ...typography.h3, color: colors.primary },
  checkoutButton: { marginTop: spacing.lg },
});
