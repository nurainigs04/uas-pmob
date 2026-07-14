import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ImageStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Product } from '../types';
import { useWishlist } from '../context/WishlistContext';
import { colors } from '../constants/theme';
import { typography, radius, spacing } from '../constants/theme';

interface ProductCardProps {
  product: Product;
  onPress: () => void;
}

export function ProductCard({ product, onPress }: ProductCardProps) {
  const { isWishlisted, toggleItem } = useWishlist();
  const liked = isWishlisted(product.id);
  const priceAfterDiscount = product.price * (1 - product.discountPercentage / 100);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: product.thumbnail }} style={styles.image as ImageStyle} resizeMode="cover" />
        <TouchableOpacity
          style={styles.heartButton}
          onPress={() => toggleItem(product)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={22} color={liked ? colors.accent : colors.white} />
        </TouchableOpacity>
        {product.discountPercentage > 15 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>
              -{Math.round(product.discountPercentage)}%
            </Text>
          </View>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        {product.brand && (
          <Text style={styles.brand}>{product.brand}</Text>
        )}
        <View style={styles.priceRow}>
          <Text style={styles.price}>Rp{formatPrice(priceAfterDiscount)}</Text>
          {product.discountPercentage > 0 && (
            <Text style={styles.originalPrice}>
              Rp{formatPrice(product.price)}
            </Text>
          )}
        </View>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={14} color={colors.warning} />
          <Text style={styles.rating}>{product.rating.toFixed(1)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function formatPrice(usdPrice: number): string {
  return Math.round(usdPrice * 15000).toLocaleString('id-ID');
}

const styles = StyleSheet.create({
  card: {
    width: '47%',
    marginHorizontal: '1.5%',
    marginBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  imageContainer: {
    position: 'relative',
    height: 170,
    backgroundColor: colors.surfaceAlt,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  heartButton: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: radius.full,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  discountBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  discountText: {
    ...typography.small,
    color: colors.white,
    fontWeight: '700',
  },
  content: {
    padding: spacing.md,
  },
  title: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
    minHeight: 36,
  },
  brand: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    flexWrap: 'wrap',
  },
  price: {
    ...typography.bodyBold,
    color: colors.primary,
    fontSize: 14,
  },
  originalPrice: {
    ...typography.small,
    color: colors.textMuted,
    textDecorationLine: 'line-through',
    marginLeft: spacing.sm,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  rating: {
    ...typography.small,
    color: colors.textSecondary,
    marginLeft: 4,
  },
});
