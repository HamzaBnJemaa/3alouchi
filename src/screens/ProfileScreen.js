import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  Alert, Image, TextInput, ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AdminIcon from '../components/AdminIcon';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS } from '../utils/theme';
import { useLanguage } from '../context/LanguageContext';

const ROLE_CONFIG = {
  admin: { color: COLORS.roleAdmin, icon: 'shield-checkmark', label: 'Administrator' },
  seller: { color: COLORS.roleSeller, icon: 'storefront', label: 'Seller' },
  buyer: { color: COLORS.roleBuyer, icon: 'cart', label: 'Buyer' },
};

function StatCard({ label, value, icon, color }) {
  return (
    <View style={[styles.statCard, { borderTopColor: color }]}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function MiniPostCard({ post, onPress, onDelete }) {
  return (
    <TouchableOpacity style={styles.miniCard} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.miniImg}>
        {post.images && post.images.length > 0
          ? <Image source={{ uri: post.images[0] }} style={styles.miniImgReal} />
          : <Text style={{ fontSize: 28 }}>🐑</Text>
        }
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.miniTitle} numberOfLines={1}>{post.title}</Text>
        <Text style={styles.miniPrice}>{post.price} {post.currency}</Text>
        <View style={styles.miniMeta}>
          <Text style={styles.miniMetaText}>{post.breed} · {post.gender}</Text>
        </View>
      </View>
      {onDelete && (
        <TouchableOpacity onPress={() => Alert.alert('Delete', 'Remove this listing?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: onDelete },
        ])} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, logout, getMyPosts, getSavedPosts, deletePost, posts, users, updateCurrentUserProfile } = useAuth();
  const { t, language, setLanguage } = useLanguage();
  const roleConfig = ROLE_CONFIG[user?.role] || ROLE_CONFIG.buyer;
  const myPosts = getMyPosts();
  const savedPosts = getSavedPosts();
  const [editName, setEditName] = useState(user?.name || '');
  const [editPhone, setEditPhone] = useState(user?.phone || '');
  const [editCity, setEditCity] = useState(user?.city || '');
  const [editSellerLocation, setEditSellerLocation] = useState(user?.sellerLocation || '');

  const handleProfileSave = () => {
    if (!editName.trim() || !editPhone.trim() || !editCity.trim()) {
      Alert.alert('Missing info', 'Name, phone and city are required.');
      return;
    }
    if (user?.role === 'seller' && !editSellerLocation.trim()) {
      Alert.alert('Missing info', 'Seller location is required for sellers.');
      return;
    }
    const result = updateCurrentUserProfile({
      name: editName.trim(),
      phone: editPhone.trim(),
      city: editCity.trim(),
      sellerLocation: user?.role === 'seller' ? editSellerLocation.trim() : '',
    });
    if (result.success) Alert.alert('Updated', 'Your profile was updated.');
  };

  const handleAvatarPick = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo access.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      updateCurrentUserProfile({ avatar: result.assets[0].uri });
    }
  };

  return (
    <ImageBackground source={require('../../assets/alouch.png')} style={styles.container} resizeMode="cover">
      <ScrollView showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: roleConfig.color }]}>
        <View style={styles.avatarBig}>
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarLetter}>{user?.name?.[0]?.toUpperCase()}</Text>
          )}
        </View>
        <TouchableOpacity style={styles.photoBtn} onPress={handleAvatarPick}>
          <Text style={styles.photoBtnText}>{t('uploadPhoto')}</Text>
        </TouchableOpacity>
        <Text style={styles.userName}>{user?.name}</Text>
        <View style={styles.rolePill}>
          {user?.role === 'admin' ? (
            <AdminIcon size={14} color={roleConfig.color} />
          ) : (
            <Ionicons name={roleConfig.icon} size={13} color={roleConfig.color} />
          )}
          <Text style={[styles.roleText, { color: roleConfig.color }]}>  {roleConfig.label}</Text>
        </View>
        <Text style={styles.userEmail}>{user?.email}</Text>
      </View>

      {/* Info row */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="call-outline" size={16} color={COLORS.primary} />
          <Text style={styles.infoText}>{user?.phone}</Text>
        </View>
        <View style={styles.infoDivider} />
        <View style={styles.infoItem}>
          <Ionicons name="location-outline" size={16} color={COLORS.primary} />
          <Text style={styles.infoText}>{user?.city}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.langRow}>
          <Text style={styles.langLabel}>{t('language')}</Text>
          {['en', 'fr', 'ar'].map(code => (
            <TouchableOpacity key={code} style={[styles.langBtn, language === code && styles.langBtnActive]} onPress={() => setLanguage(code)}>
              <Text style={[styles.langBtnText, language === code && styles.langBtnTextActive]}>{code.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.sectionTitle}>{t('editProfile')}</Text>
        <TextInput style={styles.input} value={editName} onChangeText={setEditName} placeholder="Full name" placeholderTextColor={COLORS.textLight} />
        <TextInput style={styles.input} value={editPhone} onChangeText={setEditPhone} placeholder="Phone number" placeholderTextColor={COLORS.textLight} keyboardType="phone-pad" />
        <TextInput style={styles.input} value={editCity} onChangeText={setEditCity} placeholder="City" placeholderTextColor={COLORS.textLight} />
        {user?.role === 'seller' && (
          <TextInput
            style={styles.input}
            value={editSellerLocation}
            onChangeText={setEditSellerLocation}
            placeholder="Seller location"
            placeholderTextColor={COLORS.textLight}
          />
        )}
        <TouchableOpacity style={styles.saveProfileBtn} onPress={handleProfileSave}>
          <Text style={styles.saveProfileText}>{t('saveProfile')}</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {user?.role === 'seller' || user?.role === 'admin' ? (
          <StatCard label="My Listings" value={myPosts.length} icon="list-outline" color={COLORS.primary} />
        ) : null}
        <StatCard label="Saved" value={savedPosts.length} icon="bookmark-outline" color={COLORS.accent} />
        {user?.role === 'admin' && (
          <>
            <StatCard label="Total Posts" value={posts.length} icon="albums-outline" color={COLORS.warning} />
            <StatCard label="Users" value={users.length} icon="people-outline" color={COLORS.roleAdmin} />
          </>
        )}
      </View>

      {/* My listings (seller/admin) */}
      {(user?.role === 'seller' || user?.role === 'admin') && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>My Listings</Text>
            <TouchableOpacity onPress={() => navigation.navigate('CreatePost')}>
              <Text style={styles.sectionAction}>+ Add New</Text>
            </TouchableOpacity>
          </View>
          {myPosts.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>🐑</Text>
              <Text style={styles.emptyText}>No listings yet</Text>
              <TouchableOpacity style={styles.createBtn} onPress={() => navigation.navigate('CreatePost')}>
                <Text style={styles.createBtnText}>Create First Listing</Text>
              </TouchableOpacity>
            </View>
          ) : (
            myPosts.map(p => (
              <MiniPostCard
                key={p.id}
                post={p}
                onPress={() => navigation.navigate('PostDetail', { post: p })}
                onDelete={() => deletePost(p.id)}
              />
            ))
          )}
        </View>
      )}

      {/* Saved posts (buyer/all) */}
      {savedPosts.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Saved Listings</Text>
          {savedPosts.map(p => (
            <MiniPostCard key={p.id} post={p} onPress={() => navigation.navigate('PostDetail', { post: p })} />
          ))}
        </View>
      )}

      {/* Admin panel */}
      {user?.role === 'admin' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Users (Admin)</Text>
          <Text style={styles.adminSubtitle}>{t('usersAdmin')}</Text>
          {users.map(u => (
            <View key={u.id} style={styles.userRow}>
              <Text style={styles.userRowName}>{u.name}</Text>
              <Text style={styles.userRowMeta}>{u.role} · {u.city}</Text>
            </View>
          ))}
        </View>
      )}

      {user?.role === 'admin' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All Listings (Admin)</Text>
          {posts.map(p => (
            <MiniPostCard
              key={p.id}
              post={p}
              onPress={() => navigation.navigate('PostDetail', { post: p })}
              onDelete={() => deletePost(p.id)}
            />
          ))}
        </View>
      )}

      {/* Logout */}
      <TouchableOpacity
        style={styles.logoutBtn}
        onPress={() => Alert.alert('Sign Out', 'Are you sure?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign Out', style: 'destructive', onPress: logout },
        ])}
        activeOpacity={0.85}
      >
        <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
        <Text style={styles.logoutText}>  Sign Out</Text>
      </TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { alignItems: 'center', paddingTop: 60, paddingBottom: 30 },
  avatarBig: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
    borderWidth: 3, borderColor: 'rgba(255,255,255,0.4)',
  },
  avatarLetter: { fontSize: FONTS.xxxl, fontWeight: '800', color: COLORS.white },
  avatarImage: { width: 90, height: 90, borderRadius: 45 },
  photoBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  photoBtnText: { color: COLORS.white, fontSize: 12, fontWeight: '700' },
  userName: { fontSize: FONTS.xl, fontWeight: '800', color: COLORS.white, marginBottom: 8 },
  rolePill: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 5, marginBottom: 10,
  },
  roleText: { fontSize: FONTS.sm, fontWeight: '700' },
  userEmail: { fontSize: FONTS.sm, color: 'rgba(255,255,255,0.75)' },
  infoRow: {
    flexDirection: 'row', backgroundColor: COLORS.white, marginHorizontal: 20,
    borderRadius: 16, marginTop: -16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  infoItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  infoText: { fontSize: FONTS.sm, color: COLORS.text, fontWeight: '500', marginLeft: 6 },
  infoDivider: { width: 1, backgroundColor: COLORS.border },
  statsRow: { flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 },
  statCard: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 16, padding: 14,
    alignItems: 'center', borderTopWidth: 3,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2,
  },
  statValue: { fontSize: FONTS.xl, fontWeight: '800', color: COLORS.text, marginVertical: 4 },
  statLabel: { fontSize: 10, color: COLORS.textMuted, fontWeight: '500', textAlign: 'center' },
  section: {
    margin: 20, marginTop: 12, backgroundColor: COLORS.white, borderRadius: 20, padding: 18,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: FONTS.base, fontWeight: '700', color: COLORS.text },
  sectionAction: { fontSize: FONTS.sm, color: COLORS.primary, fontWeight: '700' },
  emptyBox: { alignItems: 'center', paddingVertical: 24 },
  emptyEmoji: { fontSize: 40, marginBottom: 10 },
  emptyText: { fontSize: FONTS.base, color: COLORS.textMuted, marginBottom: 14 },
  createBtn: { backgroundColor: COLORS.primary, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  createBtnText: { color: COLORS.white, fontWeight: '700', fontSize: FONTS.sm },
  miniCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  miniImg: {
    width: 64, height: 64, borderRadius: 12, backgroundColor: '#E8F5E9',
    alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  miniImgReal: { width: 64, height: 64 },
  miniTitle: { fontSize: FONTS.base, fontWeight: '600', color: COLORS.text },
  miniPrice: { fontSize: FONTS.sm, fontWeight: '700', color: COLORS.primary, marginVertical: 2 },
  miniMeta: {},
  miniMetaText: { fontSize: FONTS.xs, color: COLORS.textMuted },
  deleteBtn: { padding: 8 },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    margin: 20, padding: 16, borderRadius: 16, borderWidth: 1.5, borderColor: COLORS.danger,
  },
  logoutText: { color: COLORS.danger, fontSize: FONTS.base, fontWeight: '700' },
  input: {
    borderWidth: 1.2,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 10,
    color: COLORS.text,
    fontSize: FONTS.sm,
    backgroundColor: COLORS.bg,
  },
  saveProfileBtn: {
    marginTop: 4,
    height: 42,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveProfileText: { color: COLORS.white, fontWeight: '700', fontSize: FONTS.sm },
  userRow: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 10,
    marginBottom: 10,
  },
  userRowName: { color: COLORS.text, fontSize: FONTS.sm, fontWeight: '700' },
  userRowMeta: { color: COLORS.textMuted, fontSize: FONTS.xs, marginTop: 3 },
  adminSubtitle: { fontSize: FONTS.xs, color: COLORS.textMuted, marginBottom: 10 },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 12, flexWrap: 'wrap' },
  langLabel: { color: COLORS.textMuted, fontSize: FONTS.xs, fontWeight: '700', marginRight: 4 },
  langBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: COLORS.white },
  langBtnActive: { borderColor: COLORS.primary, backgroundColor: '#EFF8F0' },
  langBtnText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '700' },
  langBtnTextActive: { color: COLORS.primary },
});
