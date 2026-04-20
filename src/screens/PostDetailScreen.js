import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Image, Linking, Alert, Dimensions, FlatList, ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS } from '../utils/theme';

const { width } = Dimensions.get('window');

export default function PostDetailScreen({ route, navigation }) {
  const { post } = route.params;
  const { user, toggleSave, isSaved } = useAuth();
  const [imgIndex, setImgIndex] = useState(0);
  const saved = isSaved(post.id);

  const callSeller = () => {
    Linking.openURL(`tel:${post.sellerPhone}`).catch(() => Alert.alert('Error', 'Cannot open phone app'));
  };

  const whatsappSeller = () => {
    const num = post.sellerPhone.replace(/\D/g, '');
    const msg = encodeURIComponent(`Hi ${post.sellerName}, I'm interested in your listing: "${post.title}" on SheepMarket.`);
    Linking.openURL(`https://wa.me/${num}?text=${msg}`).catch(() => Alert.alert('Error', 'WhatsApp is not installed'));
  };

  const images = post.images && post.images.length > 0 ? post.images : null;

  const InfoRow = ({ icon, label, value }) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={16} color={COLORS.primary} />
      </View>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );

  return (
    <ImageBackground source={require('../../assets/alouch.png')} style={styles.container} resizeMode="cover">
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Image gallery */}
        <View style={styles.gallery}>
          {images ? (
            <>
              <FlatList
                data={images}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(_, i) => i.toString()}
                onMomentumScrollEnd={e => setImgIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
                renderItem={({ item }) => (
                  <Image source={{ uri: item }} style={styles.galleryImg} />
                )}
              />
              <View style={styles.dotRow}>
                {images.map((_, i) => (
                  <View key={i} style={[styles.dotIndicator, i === imgIndex && styles.dotActive]} />
                ))}
              </View>
            </>
          ) : (
            <View style={styles.galleryPlaceholder}>
              <Text style={{ fontSize: 90 }}>🐑</Text>
            </View>
          )}

          {/* Top bar */}
          <View style={styles.galleryTop}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={20} color={COLORS.white} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveTopBtn} onPress={() => toggleSave(post.id)}>
              <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={20} color={saved ? COLORS.accent : COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Title & Price */}
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.postTitle}>{post.title}</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color={COLORS.textMuted} />
                <Text style={styles.locationText}> {post.sellerCity}</Text>
              </View>
            </View>
            <View style={styles.priceBox}>
              <Text style={styles.priceValue}>{post.price}</Text>
              <Text style={styles.priceCurrency}>{post.currency}</Text>
            </View>
          </View>

          {/* Breed tag */}
          <View style={styles.breedRow}>
            <View style={styles.breedTag}>
              <Text style={styles.breedText}>{post.breed}</Text>
            </View>
            <View style={styles.breedTag}>
              <Text style={styles.breedText}>{post.gender}</Text>
            </View>
            <View style={[styles.breedTag, { backgroundColor: COLORS.primary + '18' }]}>
              <Text style={[styles.breedText, { color: COLORS.primary }]}>Qty: {post.quantity}</Text>
            </View>
          </View>

          {/* Info card */}
          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>Sheep Details</Text>
            <InfoRow icon="paw-outline" label="Breed" value={post.breed} />
            <InfoRow icon="male-female-outline" label="Gender" value={post.gender} />
            <InfoRow icon="time-outline" label="Age" value={post.age} />
            <InfoRow icon="scale-outline" label="Weight" value={post.weight} />
            <InfoRow icon="layers-outline" label="Quantity" value={`${post.quantity} available`} />
          </View>

          {/* Description */}
          <View style={styles.descCard}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.descText}>{post.description}</Text>
          </View>

          {/* Seller card */}
          <View style={styles.sellerCard}>
            <Text style={styles.sectionTitle}>Seller Information</Text>
            <View style={styles.sellerRow}>
              <View style={styles.sellerAvatar}>
                <Text style={styles.sellerAvatarLetter}>{post.sellerName[0]}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sellerName}>{post.sellerName}</Text>
                <Text style={styles.sellerSub}>{post.sellerCity} · Verified Seller</Text>
              </View>
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                <Text style={styles.verifiedText}> Verified</Text>
              </View>
            </View>
          </View>

          {/* Date */}
          <Text style={styles.dateText}>
            Listed on {new Date(post.createdAt).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' })}
          </Text>
        </View>
      </ScrollView>

      {/* Bottom actions */}
      {user?.role !== 'seller' || user?.id !== post.sellerId ? (
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.callBtn} onPress={callSeller} activeOpacity={0.85}>
            <Ionicons name="call" size={20} color={COLORS.primary} />
            <Text style={styles.callText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.waBtn} onPress={whatsappSeller} activeOpacity={0.85}>
            <Ionicons name="logo-whatsapp" size={20} color={COLORS.white} />
            <Text style={styles.waBtnText}>  Contact on WhatsApp</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.bottomBar}>
          <Text style={styles.ownListingText}>This is your listing</Text>
        </View>
      )}
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  gallery: { width, height: 320, position: 'relative' },
  galleryImg: { width, height: 320 },
  galleryPlaceholder: { width, height: 320, backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center' },
  galleryTop: {
    position: 'absolute', top: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-between',
    paddingTop: 52, paddingHorizontal: 16,
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center',
  },
  saveTopBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center',
  },
  dotRow: { position: 'absolute', bottom: 12, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  dotIndicator: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive: { backgroundColor: COLORS.white, width: 18 },
  content: { padding: 20 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  postTitle: { fontSize: FONTS.xl, fontWeight: '800', color: COLORS.text, flex: 1 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  locationText: { fontSize: FONTS.sm, color: COLORS.textMuted },
  priceBox: {
    backgroundColor: COLORS.primary, borderRadius: 14,
    paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', marginLeft: 12,
  },
  priceValue: { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.white },
  priceCurrency: { fontSize: FONTS.xs, color: 'rgba(255,255,255,0.75)', fontWeight: '500' },
  breedRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  breedTag: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#E8F5E9', borderRadius: 10 },
  breedText: { fontSize: FONTS.sm, color: COLORS.primaryLight, fontWeight: '600' },
  infoCard: {
    backgroundColor: COLORS.white, borderRadius: 18, padding: 18, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  sectionTitle: { fontSize: FONTS.base, fontWeight: '700', color: COLORS.text, marginBottom: 14 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  infoIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: '#EFF8F0', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  infoLabel: { flex: 1, fontSize: FONTS.base, color: COLORS.textMuted },
  infoValue: { fontSize: FONTS.base, fontWeight: '600', color: COLORS.text },
  descCard: {
    backgroundColor: COLORS.white, borderRadius: 18, padding: 18, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  descText: { fontSize: FONTS.base, color: COLORS.textMuted, lineHeight: 24 },
  sellerCard: {
    backgroundColor: COLORS.white, borderRadius: 18, padding: 18, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  sellerRow: { flexDirection: 'row', alignItems: 'center' },
  sellerAvatar: {
    width: 50, height: 50, borderRadius: 25,
    backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginRight: 14,
  },
  sellerAvatarLetter: { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.white },
  sellerName: { fontSize: FONTS.base, fontWeight: '700', color: COLORS.text },
  sellerSub: { fontSize: FONTS.sm, color: COLORS.textMuted, marginTop: 2 },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center' },
  verifiedText: { fontSize: FONTS.sm, color: COLORS.success, fontWeight: '600' },
  dateText: { fontSize: FONTS.sm, color: COLORS.textLight, textAlign: 'center', marginBottom: 20 },
  bottomBar: {
    flexDirection: 'row', gap: 12, padding: 16, paddingBottom: 32,
    backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.border,
    shadowColor: '#000', shadowOffset: { width: 0, height: -3 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 8,
  },
  callBtn: {
    width: 54, height: 54, borderRadius: 16, borderWidth: 2, borderColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  callText: { fontSize: 9, color: COLORS.primary, fontWeight: '700', marginTop: 2 },
  waBtn: {
    flex: 1, height: 54, borderRadius: 16, backgroundColor: '#25D366',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    shadowColor: '#25D366', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10, elevation: 6,
  },
  waBtnText: { color: COLORS.white, fontSize: FONTS.base, fontWeight: '700' },
  ownListingText: { flex: 1, textAlign: 'center', fontSize: FONTS.base, color: COLORS.textMuted, fontStyle: 'italic' },
});
