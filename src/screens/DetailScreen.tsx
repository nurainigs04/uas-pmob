import React, { useState } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator, ImageStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Button } from '../components/Button';
import Toast from 'react-native-toast-message';
import { colors } from '../constants/theme';
import { typography, spacing, radius } from '../constants/theme';

type DetailRouteParams = {
  Detail: { product: { id: number; title: string; description: string; category: string; price: number; discountPercentage: number; rating: number; stock: number; tags: string[]; brand?: string; thumbnail: string; images: string[]; availabilityStatus: string; shippingInformation: string; reviews: { rating: number; comment: string; date: string; reviewerName: string; reviewerEmail: string }[] } };
};

const { width } = Dimensions.get('window');

function formatPrice(usdPrice: number): string {
  return Math.round(usdPrice * 15000).toLocaleString('id-ID');
}

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={styles.starRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons key={star} name={star <= Math.round(rating) ? 'star' : 'star-outline'} size={16} color={colors.warning} style={{ marginRight: 2 }} />
      ))}
    </View>
  );
}

export function DetailScreen() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<DetailRouteParams, 'Detail'>>();
  const { product } = route.params;
  const { isWishlisted, toggleItem } = useWishlist();
  const { addItem, items } = useCart();

  const liked = isWishlisted(product.id);
  const inCart = items.some((item) => item.product.id === product.id);
  const [selectedImage, setSelectedImage] = useState(0);
  const [imageLoading, setImageLoading] = useState(true);

  const priceAfterDiscount = product.price * (1 - product.discountPercentage / 100);
  const allImages = product.images.length > 0 ? product.images : [product.thumbnail];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detail</Text>
        <TouchableOpacity style={styles.heartButton} onPress={() => toggleItem(product)}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={26} color={liked ? colors.accent : colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.imageSection}>
          <View style={styles.mainImageContainer}>
            {imageLoading && (
              <View style={styles.imageLoader}>
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            )}
            <Image
              source={{ uri: allImages[selectedImage] }}
              style={styles.mainImage as ImageStyle}
              resizeMode="contain"
              onLoadEnd={() => setImageLoading(false)}
            />
          </View>

          {allImages.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.thumbnails} contentContainerStyle={styles.thumbnailsContent}>
              {allImages.map((img: string, idx: number) => (
                <TouchableOpacity
                  key={idx}
                  style={[styles.thumbnail, idx === selectedImage && styles.thumbnailActive]}
                  onPress={() => { setSelectedImage(idx); setImageLoading(true); }}
                >
                  <Image source={{ uri: img }} style={styles.thumbnailImage as ImageStyle} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.detailsSection}>
          <Text style={styles.category}>{product.category}</Text>
          <Text style={styles.title}>{product.title}</Text>
          {product.brand && <Text style={styles.brand}>{product.brand}</Text>}

          <View style={styles.priceSection}>
            <Text style={styles.price}>Rp{formatPrice(priceAfterDiscount)}</Text>
            {product.discountPercentage > 0 && (
              <View style={styles.discountRow}>
                <Text style={styles.originalPrice}>Rp{formatPrice(product.price)}</Text>
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{Math.round(product.discountPercentage)}%</Text>
                </View>
              </View>
            )}
          </View>

          <View style={styles.ratingSection}>
            <StarRating rating={product.rating} />
            <Text style={styles.ratingText}>{product.rating.toFixed(1)} / 5.0</Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="cube-outline" size={16} color={colors.textMuted} />
              <Text style={styles.infoText}>{product.availabilityStatus}</Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="pricetag-outline" size={16} color={colors.textMuted} />
              <Text style={styles.infoText}>{product.category}</Text>
            </View>
            {product.stock > 0 && (
              <View style={styles.infoItem}>
                <Ionicons name="layers-outline" size={16} color={colors.textMuted} />
                <Text style={styles.infoText}>Stok: {product.stock}</Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Deskripsi</Text>
            <Text style={styles.description}>{product.description}</Text>
          </View>

          {product.tags.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tags</Text>
              <View style={styles.tagsRow}>
                {product.tags.map((tag: string, idx: number) => (
                  <View key={idx} style={styles.tag}>
                    <Text style={styles.tagLabel}>#{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.shippingInfo}>
            <Ionicons name="car-outline" size={16} color={colors.textMuted} />
            <Text style={styles.shippingText}>{product.shippingInformation}</Text>
          </View>

          {product.reviews && product.reviews.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ulasan ({product.reviews.length})</Text>
              {product.reviews.slice(0, 3).map((review: { rating: number; comment: string; reviewerName: string; reviewerEmail: string }, idx: number) => (
                <View key={idx} style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <StarRating rating={review.rating} />
                    <Text style={styles.reviewerName}>{review.reviewerName}</Text>
                  </View>
                  <Text style={styles.reviewComment}>{review.comment}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.bottomSpacer} />
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.heartButtonLarge} onPress={() => toggleItem(product)}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={24} color={liked ? colors.accent : colors.primary} />
        </TouchableOpacity>
        <Button
          title={inCart ? 'Sudah di Keranjang' : 'Tambah ke Keranjang'}
          onPress={() => {
            addItem(product);
            Toast.show({ type: 'success', text1: 'Berhasil!', text2: `${product.title} udah masuk keranjang!` });
          }}
          variant={inCart ? 'secondary' : 'primary'}
          style={styles.addButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: spacing.lg, paddingTop: 50, paddingBottom: spacing.md,
    backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { ...typography.h3, color: colors.text, letterSpacing: 2 },
  heartButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  imageSection: { backgroundColor: colors.surface },
  mainImageContainer: { width: width, height: width, position: 'relative', backgroundColor: colors.surfaceAlt },
  imageLoader: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', zIndex: 1 },
  mainImage: { width: '100%', height: '100%' },
  thumbnails: { maxHeight: 76 },
  thumbnailsContent: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  thumbnail: { width: 60, height: 60, borderRadius: radius.sm, borderWidth: 2, borderColor: colors.border, marginRight: spacing.sm, overflow: 'hidden' },
  thumbnailActive: { borderColor: colors.primary },
  thumbnailImage: { width: '100%', height: '100%' },
  detailsSection: { padding: spacing.xl },
  category: { ...typography.caption, color: colors.primary, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: spacing.xs },
  title: { ...typography.h2, color: colors.text, marginBottom: spacing.xs },
  brand: { ...typography.body, color: colors.textMuted, marginBottom: spacing.md },
  priceSection: { backgroundColor: colors.surfaceAlt, padding: spacing.lg, borderRadius: radius.md, marginBottom: spacing.md },
  price: { ...typography.h1, color: colors.primary },
  discountRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs },
  originalPrice: { ...typography.body, color: colors.textMuted, textDecorationLine: 'line-through', marginRight: spacing.sm },
  discountBadge: { backgroundColor: colors.accent, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  discountText: { ...typography.small, color: colors.white, fontWeight: '700' },
  ratingSection: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  starRow: { flexDirection: 'row' },
  ratingText: { ...typography.body, color: colors.textSecondary, marginLeft: spacing.sm },
  infoRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: spacing.lg, gap: spacing.sm },
  infoItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border },
  infoText: { ...typography.caption, color: colors.textSecondary, marginLeft: spacing.xs, fontWeight: '600' },
  section: { marginBottom: spacing.xl },
  sectionTitle: { ...typography.h3, color: colors.text, marginBottom: spacing.md },
  description: { ...typography.body, color: colors.textSecondary, lineHeight: 24 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap' },
  tag: { backgroundColor: colors.surface, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, borderRadius: radius.sm, marginRight: spacing.sm, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  tagLabel: { ...typography.caption, color: colors.primaryLight, fontWeight: '600' },
  shippingInfo: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceAlt, padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.xl },
  shippingText: { ...typography.body, color: colors.textSecondary, marginLeft: spacing.sm, flex: 1 },
  reviewCard: { backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs },
  reviewerName: { ...typography.caption, color: colors.textMuted, fontWeight: '600' },
  reviewComment: { ...typography.body, color: colors.text, lineHeight: 20 },
  bottomSpacer: { height: spacing.xxxl },
  bottomBar: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md, backgroundColor: colors.surface,
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  heartButtonLarge: {
    width: 50, height: 50, borderRadius: radius.md, borderWidth: 1.5,
    borderColor: colors.primary, justifyContent: 'center', alignItems: 'center', marginRight: spacing.md,
  },
  addButton: { flex: 1 },
});
