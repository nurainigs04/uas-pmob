import React, { useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { WishlistStackParamList, Product } from '../types';
import { useWishlist } from '../context/WishlistContext';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { colors } from '../constants/theme';
import { typography, spacing, radius } from '../constants/theme';

export function WishlistScreen() {
  const { items, count } = useWishlist();
  const { width } = useWindowDimensions();
  const numColumns = width > 600 ? 3 : 2;
  const navigation = useNavigation<NativeStackNavigationProp<WishlistStackParamList>>();

  const handleProductPress = useCallback(
    (product: Product) => navigation.navigate('Detail', { product }),
    [navigation]
  );

  const renderProduct = useCallback(
    ({ item }: { item: Product }) => <ProductCard product={item} onPress={() => handleProductPress(item)} />,
    [handleProductPress]
  );

  const keyExtractor = useCallback((item: Product) => item.id.toString(), []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Disukai</Text>
        <Text style={styles.subtitle}>
          {count > 0 ? `${count} barang tersimpan` : 'Koleksi favorit kamu'}
        </Text>
      </View>
      <FlatList
        data={items}
        renderItem={renderProduct}
        keyExtractor={keyExtractor}
        numColumns={numColumns}
        columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
        ListEmptyComponent={
          <EmptyState icon="heart-outline" title="Belum ada yang disukai" message="Yuk cari barang keren di halaman Home!" />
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
    paddingTop: 12, paddingHorizontal: spacing.xl, paddingBottom: spacing.lg,
  },
  title: { ...typography.h2, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: spacing.xs },
  listContent: { paddingVertical: spacing.md, paddingBottom: spacing.xxxl },
  emptyContainer: { flexGrow: 1 },
  row: { paddingHorizontal: spacing.sm },
});
