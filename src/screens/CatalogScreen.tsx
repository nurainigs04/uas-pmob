import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  RefreshControl,
  useWindowDimensions,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Product } from '../types';
import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { colors } from '../constants/theme';
import { typography, spacing, radius } from '../constants/theme';

// Use the HomeStackParamList for Catalog since it's inside HomeStack
type Props = NativeStackScreenProps<{ Catalog: undefined } & Record<string, any>, 'Catalog'>;

export function CatalogScreen({ navigation }: Props) {
  const { width } = useWindowDimensions();
  const numColumns = width > 600 ? 3 : 2;

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const {
    products,
    loading,
    error,
    hasMore,
    refreshing,
    categories,
    categoriesLoading,
    loadMore,
    refresh,
  } = useProducts(searchQuery, selectedCategory);

  const handleProductPress = useCallback(
    (product: Product) => {
      navigation.navigate('Detail', { product });
    },
    [navigation]
  );

  const renderProduct = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard product={item} onPress={() => handleProductPress(item)} />
    ),
    [handleProductPress]
  );

  const keyExtractor = useCallback((item: Product) => item.id.toString(), []);

  const categoryList = useMemo(() => {
    return categories.map((c) => ({ slug: c.slug, name: c.name }));
  }, [categories]);

  const headerComponent = (
    <View>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Catalog</Text>
        <Text style={styles.headerSubtitle}>
          {products.length > 0
            ? `${products.length} produk tersedia`
            : 'Jelajahi produk inspiratif'}
        </Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari produk..."
            placeholderTextColor={colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {!categoriesLoading && categoryList.length > 0 && (
        <View style={styles.categoriesSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesList}
          >
            <TouchableOpacity
              style={[styles.categoryChip, selectedCategory === '' && styles.categoryChipActive]}
              onPress={() => setSelectedCategory('')}
            >
              <Text style={[styles.categoryLabel, selectedCategory === '' && styles.categoryLabelActive]}>
                Semua
              </Text>
            </TouchableOpacity>
            {categoryList.map((cat) => (
              <TouchableOpacity
                key={cat.slug}
                style={[styles.categoryChip, selectedCategory === cat.slug && styles.categoryChipActive]}
                onPress={() => setSelectedCategory(cat.slug)}
              >
                <Text style={[styles.categoryLabel, selectedCategory === cat.slug && styles.categoryLabelActive]}>
                  {cat.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );

  const renderFooter = () => {
    if (!loading || products.length === 0) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
        <Text style={styles.footerText}>Memuat lebih banyak...</Text>
      </View>
    );
  };

  if (error && products.length === 0) {
    return (
      <View style={styles.container}>
        <FlatList
          data={[]}
          renderItem={renderProduct}
          ListHeaderComponent={headerComponent}
          ListEmptyComponent={
            <EmptyState icon="cloud-offline-outline" title="Gagal memuat data" message={error} actionLabel="Coba Lagi" onAction={refresh} />
          }
          contentContainerStyle={styles.emptyList}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={loading && products.length === 0 ? [] : products}
        renderItem={renderProduct}
        keyExtractor={keyExtractor}
        numColumns={numColumns}
        columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
        ListHeaderComponent={headerComponent}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <EmptyState icon="search-outline" title="Produk tidak ditemukan" message="Coba kata kunci lain atau pilih kategori berbeda" />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.3}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
            progressBackgroundColor={colors.surface}
          />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  emptyList: { flexGrow: 1 },
  listContent: { paddingBottom: spacing.xxxl },
  header: {
    paddingTop: 12, paddingHorizontal: spacing.xl, paddingBottom: spacing.md,
  },
  headerTitle: { ...typography.h1, color: colors.text, letterSpacing: 3 },
  headerSubtitle: { ...typography.body, color: colors.textMuted, marginTop: spacing.xs },
  searchContainer: { paddingHorizontal: spacing.lg, marginBottom: spacing.sm },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface,
    borderRadius: radius.md, paddingHorizontal: spacing.md, height: 46,
    borderWidth: 1, borderColor: colors.border,
  },
  searchInput: { flex: 1, ...typography.body, color: colors.text, marginLeft: spacing.sm, height: '100%' },
  categoriesSection: { marginBottom: spacing.sm },
  categoriesList: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  categoryChip: {
    paddingHorizontal: spacing.lg, paddingVertical: spacing.sm,
    borderRadius: radius.xl, backgroundColor: colors.surface,
    borderWidth: 1, borderColor: colors.border, marginRight: spacing.sm,
  },
  categoryChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  categoryLabel: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  categoryLabelActive: { color: colors.white },
  row: { paddingHorizontal: spacing.sm },
  footerLoader: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: spacing.xl },
  footerText: { ...typography.caption, color: colors.textMuted, marginLeft: spacing.sm },
});
