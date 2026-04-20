import React from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Image, ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS } from '../utils/theme';
import SaveIcon from '../components/SaveIcon';

export default function SavedScreen({ navigation }) {
  const { getSavedPosts, toggleSave } = useAuth();
  const saved = getSavedPosts();

  return (
    <ImageBackground source={require('../../assets/alouch.png')} style={styles.container} resizeMode="cover">
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saved Listings</Text>
        <Text style={styles.headerSub}>{saved.length} item{saved.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={saved}
        keyExtractor={p => p.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('PostDetail', { post: item })}
            activeOpacity={0.88}
          >
            <View style={styles.imgBox}>
              {item.images && item.images.length > 0
                ? <Image source={{ uri: item.images[0] }} style={styles.img} />
                : <View style={styles.imgPlaceholder}><Text style={{ fontSize: 40 }}>🐑</Text></View>
              }
            </View>
            <View style={styles.info}>
              <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
              <Text style={styles.price}>{item.price} {item.currency}</Text>
              <View style={styles.meta}>
                <Ionicons name="location-outline" size={13} color={COLORS.textMuted} />
                <Text style={styles.metaText}> {item.sellerCity} · {item.breed}</Text>
              </View>
              <Text style={styles.seller}>by {item.sellerName}</Text>
            </View>
            <TouchableOpacity onPress={() => toggleSave(item.id)} style={styles.unsaveBtn}>
              <SaveIcon size={20} color={COLORS.accent} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 60, marginBottom: 16 }}>🔖</Text>
            <Text style={styles.emptyTitle}>No saved listings</Text>
            <Text style={styles.emptyText}>Bookmark listings to find them here</Text>
          </View>
        }
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 20, paddingHorizontal: 20 },
  headerTitle: { fontSize: FONTS.xl, fontWeight: '800', color: COLORS.white },
  headerSub: { fontSize: FONTS.sm, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: COLORS.white, borderRadius: 18, padding: 14, marginBottom: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3,
  },
  imgBox: { width: 80, height: 80, borderRadius: 14, overflow: 'hidden' },
  img: { width: 80, height: 80 },
  imgPlaceholder: { width: 80, height: 80, backgroundColor: '#E8F5E9', alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  title: { fontSize: FONTS.base, fontWeight: '700', color: COLORS.text },
  price: { fontSize: FONTS.base, fontWeight: '800', color: COLORS.primary, marginVertical: 4 },
  meta: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: FONTS.xs, color: COLORS.textMuted },
  seller: { fontSize: FONTS.xs, color: COLORS.textLight, marginTop: 2 },
  unsaveBtn: { padding: 8 },
  empty: { paddingTop: 80, alignItems: 'center' },
  emptyTitle: { fontSize: FONTS.lg, fontWeight: '700', color: COLORS.text },
  emptyText: { fontSize: FONTS.base, color: COLORS.textMuted, marginTop: 6 },
});
