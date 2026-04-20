import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, Modal, ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, LH, TRACKING, CITIES } from '../utils/theme';
import { useLanguage } from '../context/LanguageContext';

export default function LoginScreen({ navigation }) {
  const { login, socialLogin, completeSocialProfile } = useAuth();
  const { t, language, setLanguage, isArabic } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [socialRole, setSocialRole] = useState('buyer');
  const [socialPhone, setSocialPhone] = useState('');
  const [socialCity, setSocialCity] = useState('');
  const [socialSellerLocation, setSocialSellerLocation] = useState('');
  const [socialName, setSocialName] = useState('');
  const [socialLoading, setSocialLoading] = useState(false);

  const validate = () => {
    const e = {};
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      const result = login(email.trim(), password);
      setLoading(false);
      if (!result.success) {
        Alert.alert('Login Failed', result.error);
      }
    }, 800);
  };

  const startSocialLogin = (provider) => {
    const fakeProfile = provider === 'google'
      ? { name: 'Google User', email: `google_user_${Date.now()}@gmail.com` }
      : { name: 'Facebook User', email: `facebook_user_${Date.now()}@facebook.com` };
    const result = socialLogin({ provider, ...fakeProfile });
    if (!result.success) {
      Alert.alert('Social sign in failed', 'Please try again.');
      return;
    }
    if (result.needsProfileCompletion) {
      setSocialName(result.user.name);
      setSocialRole(result.user.role || 'buyer');
      setSocialPhone(result.user.phone || '');
      setSocialCity(result.user.city || '');
      setSocialSellerLocation(result.user.sellerLocation || '');
      setProfileModalVisible(true);
    }
  };

  const handleSocialComplete = () => {
    if (!socialPhone.trim()) {
      Alert.alert('Missing info', 'Please enter your phone number.');
      return;
    }
    if (!socialCity) {
      Alert.alert('Missing info', 'Please select your city.');
      return;
    }
    if (socialRole === 'seller' && !socialSellerLocation.trim()) {
      Alert.alert('Missing info', 'Please add your location as a seller.');
      return;
    }
    setSocialLoading(true);
    const done = completeSocialProfile({
      phone: socialPhone,
      city: socialCity,
      role: socialRole,
      sellerLocation: socialSellerLocation,
    });
    setSocialLoading(false);
    if (done.success) {
      setProfileModalVisible(false);
    } else {
      Alert.alert('Error', done.error || 'Unable to save your profile.');
    }
  };

    return (
      <ImageBackground source={require('../../assets/alouch.png')}style={styles.flex} resizeMode="cover">
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="none"
            showsVerticalScrollIndicator={false}
          >
            {/* Logo */}
            <View style={styles.logoSection}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoEmoji}>🐑</Text>
              </View>
              <Text style={styles.appName}>{t('appName')}</Text>
              <Text style={styles.tagline}>Tunisia's Premier Livestock Marketplace</Text>
            </View>
            <View style={styles.langRow}>
              {['en', 'fr', 'ar'].map(code => (
                <TouchableOpacity key={code} style={[styles.langBtn, language === code && styles.langBtnActive]} onPress={() => setLanguage(code)}>
                  <Text style={[styles.langText, language === code && styles.langTextActive]}>{code.toUpperCase()}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Card */}
            <View style={styles.card}>
              <Text style={[styles.cardTitle, isArabic && { textAlign: 'right' }]}>{t('welcomeBack')}</Text>
              <Text style={[styles.cardSubtitle, isArabic && { textAlign: 'right' }]}>{t('signinToContinue')}</Text>

              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email Address</Text>
                <View style={[styles.inputRow, errors.email && styles.inputError]}>
                  <Ionicons name="mail-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="your@email.com"
                    placeholderTextColor={COLORS.textLight}
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
                {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={[styles.inputRow, errors.password && styles.inputError]}>
                  <Ionicons name="lock-closed-outline" size={18} color={COLORS.textMuted} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="••••••••"
                    placeholderTextColor={COLORS.textLight}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPass}
                  />
                  <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                    <Ionicons name={showPass ? 'eye-outline' : 'eye-off-outline'} size={18} color={COLORS.textMuted} />
                  </TouchableOpacity>
                </View>
                {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
              </View>

              {/* Hint */}
              <View style={styles.hintBox}>
                <Ionicons name="information-circle-outline" size={14} color={COLORS.primaryLight} style={styles.hintIcon} />
                <Text style={styles.hintText}>
                  Test: buyer@gmail.com / buyer123 · seller@gmail.com / seller123 · admin@sheepmarket.com / admin123
                </Text>
              </View>

              {/* Login button */}
              <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} disabled={loading} activeOpacity={0.85}>
                {loading
                  ? <ActivityIndicator color={COLORS.white} />
                  : <Text style={styles.loginBtnText}>{t('signIn')}</Text>
                }
              </TouchableOpacity>

              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>

              <View style={styles.socialRow}>
                <TouchableOpacity style={styles.socialBtn} onPress={() => startSocialLogin('google')} activeOpacity={0.85}>
                  <Ionicons name="logo-google" size={18} color="#DB4437" />
                  <Text style={styles.socialText}> Google</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialBtn} onPress={() => startSocialLogin('facebook')} activeOpacity={0.85}>
                  <Ionicons name="logo-facebook" size={18} color="#1877F2" />
                  <Text style={styles.socialText}> Facebook</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.signupBtn} onPress={() => navigation.navigate('Signup')} activeOpacity={0.8}>
                <Text style={styles.signupBtnText}>Create an account</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          <Modal visible={profileModalVisible} transparent animationType="slide" onRequestClose={() => setProfileModalVisible(false)}>
            <View style={styles.modalOverlay}>
              <View style={styles.modalCard}>
                <Text style={styles.modalTitle}>{t('completeAccount')}</Text>
                <Text style={styles.modalSub}>Signed in as {socialName}</Text>

                <Text style={styles.modalLabel}>Role</Text>
                <View style={styles.roleRow}>
                  <TouchableOpacity style={[styles.roleBtn, socialRole === 'buyer' && styles.roleBtnActive]} onPress={() => setSocialRole('buyer')}>
                    <Text style={[styles.roleBtnText, socialRole === 'buyer' && styles.roleBtnTextActive]}>Buyer</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.roleBtn, socialRole === 'seller' && styles.roleBtnActive]} onPress={() => setSocialRole('seller')}>
                    <Text style={[styles.roleBtnText, socialRole === 'seller' && styles.roleBtnTextActive]}>Seller</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.modalLabel}>Phone</Text>
                <TextInput style={styles.modalInput} value={socialPhone} onChangeText={setSocialPhone} placeholder="+216 XX XXX XXX" placeholderTextColor={COLORS.textLight} keyboardType="phone-pad" />

                <Text style={styles.modalLabel}>City</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {CITIES.map(city => (
                    <TouchableOpacity key={city} style={[styles.cityChip, socialCity === city && styles.cityChipActive]} onPress={() => setSocialCity(city)}>
                      <Text style={[styles.cityChipText, socialCity === city && styles.cityChipTextActive]}>{city}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                {socialRole === 'seller' && (
                  <>
                    <Text style={styles.modalLabel}>Seller location</Text>
                    <TextInput
                      style={styles.modalInput}
                      value={socialSellerLocation}
                      onChangeText={setSocialSellerLocation}
                      placeholder="Neighborhood / market location"
                      placeholderTextColor={COLORS.textLight}
                    />
                  </>
                )}

                <TouchableOpacity style={styles.modalSubmit} onPress={handleSocialComplete} disabled={socialLoading}>
                  {socialLoading ? <ActivityIndicator color={COLORS.white} /> : <Text style={styles.modalSubmitText}>{t('saveAndContinue')}</Text>}
                </TouchableOpacity>
              </View>
            </View>
          </Modal>
        </KeyboardAvoidingView>
      </ImageBackground>
    );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.bg },
  container: { flexGrow: 1, paddingHorizontal: 24, paddingBottom: 40 },
  logoSection: { alignItems: 'center', paddingTop: 70, paddingBottom: 36 },
  logoCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: COLORS.primary, alignItems: 'center',
    justifyContent: 'center', marginBottom: 16,
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  logoEmoji: { fontSize: 44 },
  appName: {
    fontSize: FONTS.xxl, fontWeight: '800', color: COLORS.primary,
    letterSpacing: TRACKING.tight, lineHeight: LH.xxl,
  },
  tagline: { fontSize: FONTS.sm, color: COLORS.textMuted, marginTop: 4, lineHeight: LH.sm },
  card: {
    backgroundColor: COLORS.white, borderRadius: 24,
    padding: 28, shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08,
    shadowRadius: 20, elevation: 6,
  },
  cardTitle: {
    fontSize: FONTS.xl, fontWeight: '700', color: COLORS.text,
    letterSpacing: TRACKING.tight, lineHeight: LH.xl,
  },
  cardSubtitle: { fontSize: FONTS.sm, color: COLORS.textMuted, marginTop: 2, marginBottom: 24, lineHeight: LH.sm },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: FONTS.sm, fontWeight: '600', color: COLORS.text, marginBottom: 8, lineHeight: LH.sm },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 12, backgroundColor: COLORS.bg,
    paddingHorizontal: 14, minHeight: 50,
  },
  inputError: { borderColor: COLORS.danger },
  inputIcon: { marginRight: 10 },
  input: {
    flex: 1,
    fontSize: FONTS.base,
    color: COLORS.text,
    lineHeight: LH.base,
    paddingVertical: Platform.OS === 'android' ? 10 : 12,
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  eyeBtn: { padding: 4 },
  errorText: { fontSize: FONTS.xs, color: COLORS.danger, marginTop: 5, lineHeight: LH.xs },
  hintBox: {
    flexDirection: 'row', alignItems: 'flex-start',
    backgroundColor: '#EFF8F0', borderRadius: 8,
    padding: 10, marginBottom: 20,
  },
  hintIcon: { marginTop: 2, marginRight: 8 },
  hintText: { fontSize: FONTS.xs, color: COLORS.primaryLight, flex: 1, lineHeight: LH.sm },
  loginBtn: {
    backgroundColor: COLORS.primary, borderRadius: 14,
    height: 52, alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  loginBtnText: { color: COLORS.white, fontSize: FONTS.md, fontWeight: '700', lineHeight: LH.md },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  dividerText: { marginHorizontal: 12, color: COLORS.textMuted, fontSize: FONTS.sm, lineHeight: LH.sm },
  signupBtn: {
    borderWidth: 1.5, borderColor: COLORS.primary,
    borderRadius: 14, height: 52,
    alignItems: 'center', justifyContent: 'center',
  },
  signupBtnText: { color: COLORS.primary, fontSize: FONTS.base, fontWeight: '600', lineHeight: LH.base },
  socialRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  socialBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    height: 46,
    backgroundColor: COLORS.bg,
  },
  socialText: { color: COLORS.text, fontSize: FONTS.sm, fontWeight: '600' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '88%',
  },
  modalTitle: { fontSize: FONTS.lg, color: COLORS.text, fontWeight: '800' },
  modalSub: { fontSize: FONTS.sm, color: COLORS.textMuted, marginTop: 4, marginBottom: 12 },
  modalLabel: { fontSize: FONTS.sm, color: COLORS.text, fontWeight: '600', marginTop: 10, marginBottom: 6 },
  modalInput: {
    borderWidth: 1.3,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 44,
    fontSize: FONTS.base,
    color: COLORS.text,
  },
  roleRow: { flexDirection: 'row', gap: 10 },
  roleBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1.2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBtnActive: {
    borderColor: COLORS.primary,
    backgroundColor: '#EFF8F0',
  },
  roleBtnText: { color: COLORS.textMuted, fontSize: FONTS.sm, fontWeight: '600' },
  roleBtnTextActive: { color: COLORS.primary },
  cityChip: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 30,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.bg,
  },
  cityChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  cityChipText: { fontSize: FONTS.xs, color: COLORS.textMuted, fontWeight: '600' },
  cityChipTextActive: { color: COLORS.white },
  modalSubmit: {
    marginTop: 18,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSubmitText: { color: COLORS.white, fontSize: FONTS.base, fontWeight: '700' },
  langRow: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 12 },
  langBtn: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 18, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: COLORS.white },
  langBtnActive: { backgroundColor: '#EFF8F0', borderColor: COLORS.primary },
  langText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '700' },
  langTextActive: { color: COLORS.primary },
});
