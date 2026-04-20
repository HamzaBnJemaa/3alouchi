import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ImageBackground } from 'react-native';
import { COLORS, FONTS } from '../utils/theme';
import { useLanguage } from '../context/LanguageContext';

export default function AuthLandingScreen({ navigation }) {
  const { t, language, setLanguage } = useLanguage();

  return (
    <ImageBackground source={require('../../assets/alouch.png')}style={styles.container} resizeMode="cover">
      <Text style={styles.brand}>{t('appName')}</Text>
      <Text style={styles.title}>{t('welcomeBack')}</Text>
      <Text style={styles.subtitle}>Buy and sell sheep quickly.</Text>
      <View style={styles.langRow}>
        {['en', 'fr', 'ar'].map(code => (
          <TouchableOpacity key={code} style={[styles.langBtn, language === code && styles.langBtnActive]} onPress={() => setLanguage(code)}>
            <Text style={[styles.langText, language === code && styles.langTextActive]}>{code.toUpperCase()}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('Login')} activeOpacity={0.85}>
        <Text style={styles.primaryText}>{t('signIn')}</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('Signup')} activeOpacity={0.85}>
        <Text style={styles.secondaryText}>{t('createAccount')}</Text>
      </TouchableOpacity>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', paddingHorizontal: 24 },
  brand: { fontSize: FONTS.xxl, color: COLORS.primary, fontWeight: '800', textAlign: 'center', marginBottom: 30 },
  title: { fontSize: FONTS.xl, color: COLORS.text, fontWeight: '700', textAlign: 'center' },
  subtitle: { fontSize: FONTS.base, color: COLORS.textMuted, textAlign: 'center', marginTop: 6, marginBottom: 30 },
  langRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 18 },
  langBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: COLORS.white },
  langBtnActive: { borderColor: COLORS.primary, backgroundColor: '#EFF8F0' },
  langText: { color: COLORS.textMuted, fontSize: 12, fontWeight: '700' },
  langTextActive: { color: COLORS.primary },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  primaryText: { color: COLORS.white, fontSize: FONTS.base, fontWeight: '700' },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 14,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { color: COLORS.primary, fontSize: FONTS.base, fontWeight: '700' },
});
