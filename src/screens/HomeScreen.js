import React, { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Image, StatusBar, RefreshControl, Platform, ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, BREEDS, LH, TRACKING } from '../utils/theme';
import { useLanguage } from '../context/LanguageContext';
import SaveIcon from '../components/SaveIcon';

const FILTERS = ['All', ...BREEDS];

function PostCard({ post, onPress, onSave, saved }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.88}>
      {/* Image */}
      <View style={styles.imgContainer}>
        {post.images && post.images.length > 0 ? (
          <Image source={{ uri: post.images[0] }} style={styles.cardImg} />
        ) : (
          <View style={styles.imgPlaceholder}>
            <Text style={styles.imgEmoji}>🐑</Text>
          </View>
        )}
        <TouchableOpacity style={styles.saveBtn} onPress={onSave} activeOpacity={0.8}>
          <SaveIcon size={18} color={saved ? COLORS.accent : COLORS.white} />
        </TouchableOpacity>
        {post.quantity > 0 && (
          <View style={styles.qtyBadge}>
            <Text style={styles.qtyText}>×{post.quantity}</Text>
          </View>
        )}
      </View>

      {/* Content */}
      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle} numberOfLines={1}>{post.title}</Text>
          <Text style={styles.cardPrice}>{post.price} {post.currency}</Text>
        </View>
        <View style={styles.tagRow}>
          <View style={styles.tag}><Text style={styles.tagText}>{post.breed}</Text></View>
          <View style={styles.tag}><Text style={styles.tagText}>{post.gender}</Text></View>
          <View style={styles.tag}><Text style={styles.tagText}>{post.age}</Text></View>
          <View style={styles.tag}><Text style={styles.tagText}>{post.weight}</Text></View>
        </View>
        <View style={styles.cardFooter}>
          <Ionicons name="person-circle-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.sellerName}>  {post.sellerName}</Text>
          <View style={styles.dot} />
          <Ionicons name="location-outline" size={14} color={COLORS.textMuted} />
          <Text style={styles.sellerCity}>  {post.sellerCity}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }) {
  const { user, getActivePosts, toggleSave, isSaved } = useAuth();
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const posts = getActivePosts();

  const filtered = posts.filter(p => {
    const matchSearch = search === '' || p.title.toLowerCase().includes(search.toLowerCase()) || p.breed.toLowerCase().includes(search.toLowerCase()) || p.sellerCity.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'All' || p.breed === filter;
    return matchSearch && matchFilter;
  });

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  return (
    <ImageBackground source={require('../../assets/alouch.png')} style={styles.container} resizeMode="cover">
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0]}</Text>
          <Text style={styles.headerTitle}>3alouchi</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.avatarBtn}>
          {user?.avatar ? (
            <Image source={{ uri: user.avatar }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarLetter}>{user?.name?.[0]?.toUpperCase()}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder={t('searchPlaceholder')}
            placeholderTextColor={COLORS.textLight}
            value={search}
            onChangeText={setSearch}
          />
          {search !== '' && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Breed filter */}
      <FlatList
        data={FILTERS}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={i => i}
        contentContainerStyle={styles.filterList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.filterChip, filter === item && styles.filterChipActive]}
            onPress={() => setFilter(item)}
            activeOpacity={0.75}
          >
            <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Stats bar */}
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>{filtered.length} listing{filtered.length !== 1 ? 's' : ''} found</Text>
        {filter !== 'All' && (
          <TouchableOpacity onPress={() => setFilter('All')}>
            <Text style={styles.clearFilter}>Clear filter</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Posts */}
      <FlatList
        data={filtered}
        keyExtractor={p => p.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />}
        renderItem={({ item }) => (
          <PostCard
            post={item}
            onPress={() => navigation.navigate('PostDetail', { post: item })}
            onSave={() => toggleSave(item.id)}
            saved={isSaved(item.id)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🐑</Text>
            <Text style={styles.emptyTitle}>No listings found</Text>
            <Text style={styles.emptyText}>Try a different search or filter</Text>
          </View>
        }
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 20,
    paddingHorizontal: 20, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
  },
  greeting: { fontSize: FONTS.sm, color: 'rgba(255,255,255,0.7)', lineHeight: LH.sm },
  headerTitle: {
    fontSize: FONTS.xl, fontWeight: '800', color: COLORS.white,
    letterSpacing: TRACKING.tight, lineHeight: LH.xl,
  },
  avatarBtn: {},
  avatarCircle: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.primaryDark },
  avatarImage: { width: 42, height: 42, borderRadius: 21 },
  searchSection: { backgroundColor: COLORS.primary, paddingHorizontal: 20, paddingBottom: 20 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 14,
    paddingHorizontal: 14, height: 50,
    borderWidth: 1,
    borderColor: '#E8E8E8',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: FONTS.base,
    color: COLORS.text,
    marginLeft: 10,
    lineHeight: LH.base,
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  filterList: { paddingHorizontal: 16, paddingVertical: 14, gap: 8 },
  filterChip: {
    paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20,
    backgroundColor: COLORS.white, borderWidth: 1.5, borderColor: COLORS.border,
  },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: FONTS.sm, color: COLORS.textMuted, fontWeight: '500', lineHeight: LH.sm },
  filterTextActive: { color: COLORS.white, fontWeight: '700', lineHeight: LH.sm },
  statsBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginBottom: 8 },
  statsText: { fontSize: FONTS.sm, color: COLORS.textMuted, fontWeight: '500', lineHeight: LH.sm },
  clearFilter: { fontSize: FONTS.sm, color: COLORS.primary, fontWeight: '600', lineHeight: LH.sm },
  listContent: { paddingHorizontal: 16, paddingBottom: 100 },
  card: {
    backgroundColor: COLORS.white, borderRadius: 20, marginBottom: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.07, shadowRadius: 12, elevation: 4,
    overflow: 'hidden',
  },
  imgContainer: { height: 200, position: 'relative' },
  cardImg: { width: '100%', height: '100%' },
  imgPlaceholder: {
    width: '100%', height: '100%',
    backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center',
  },
  imgEmoji: { fontSize: 72 },
  saveBtn: {
    position: 'absolute', top: 12, right: 12,
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center',
  },
  qtyBadge: {
    position: 'absolute', bottom: 10, left: 12,
    backgroundColor: COLORS.primary, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4,
  },
  qtyText: { fontSize: FONTS.xs, color: COLORS.white, fontWeight: '700', lineHeight: LH.xs },
  cardBody: { padding: 16 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  cardTitle: { fontSize: FONTS.md, fontWeight: '700', color: COLORS.text, flex: 1, lineHeight: LH.md },
  cardPrice: { fontSize: FONTS.md, fontWeight: '800', color: COLORS.primary, lineHeight: LH.md },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  tag: {
    paddingHorizontal: 10, paddingVertical: 4,
    backgroundColor: '#E8F5E9', borderRadius: 8,
  },
  tagText: { fontSize: FONTS.xs, color: COLORS.primaryLight, fontWeight: '600', lineHeight: LH.xs },
  cardFooter: { flexDirection: 'row', alignItems: 'center' },
  sellerName: { fontSize: FONTS.xs, color: COLORS.textMuted, lineHeight: LH.xs },
  sellerCity: { fontSize: FONTS.xs, color: COLORS.textMuted, lineHeight: LH.xs },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: COLORS.textLight, marginHorizontal: 8 },
  empty: { paddingTop: 80, alignItems: 'center' },
  emptyEmoji: { fontSize: 60, marginBottom: 16 },
  emptyTitle: {
    fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text,
    letterSpacing: TRACKING.tight, lineHeight: LH.lg,
  },
  emptyText: { fontSize: FONTS.base, color: COLORS.textMuted, marginTop: 6, lineHeight: LH.base },
});
