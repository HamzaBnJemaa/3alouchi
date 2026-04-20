import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, CITIES, LH, TRACKING } from '../utils/theme';

const ROLES = [
  { key: 'admin', label: 'Admin', icon: 'shield-checkmark', color: COLORS.roleAdmin, desc: 'Manage platform' },
  { key: 'seller', label: 'Seller', icon: 'storefront', color: COLORS.roleSeller, desc: 'List & sell sheep' },
  { key: 'buyer', label: 'Buyer', icon: 'cart', color: COLORS.roleBuyer, desc: 'Browse & buy' },
];

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.bg },
  container: { flexGrow: 1 },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 60, paddingBottom: 36,
    alignItems: 'center', borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  backBtn: {
    position: 'absolute', top: 56, left: 20,
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerLogo: {
    width: 70, height: 70, borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  headerEmoji: { fontSize: 36 },
  headerTitle: {
    fontSize: FONTS.xl, fontWeight: '800', color: COLORS.white,
    letterSpacing: TRACKING.tight, lineHeight: LH.xl,
  },
  headerSub: { fontSize: FONTS.sm, color: 'rgba(255,255,255,0.7)', marginTop: 4, lineHeight: LH.sm },
  body: { padding: 24 },
  sectionTitle: {
    fontSize: FONTS.md, fontWeight: '700', color: COLORS.text, marginBottom: 14,
    letterSpacing: TRACKING.wide, lineHeight: LH.md,
  },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  roleCard: {
    flex: 1, borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 16, padding: 12, alignItems: 'center',
    backgroundColor: COLORS.white, position: 'relative',
  },
  roleIconCircle: {
    width: 42, height: 42, borderRadius: 21,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  roleLabel: { fontSize: FONTS.sm, fontWeight: '600', color: COLORS.text, lineHeight: LH.sm },
  roleDesc: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center', marginTop: 2, lineHeight: LH.xs },
  roleCheck: {
    position: 'absolute', top: 6, right: 6,
    width: 16, height: 16, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
  },
  roleBadge: {
    flexDirection: 'row', alignItems: 'center',
    padding: 10, borderRadius: 10, marginBottom: 20,
  },
  roleBadgeText: { fontSize: FONTS.sm, fontWeight: '500', lineHeight: LH.sm },
  fieldGroup: { marginBottom: 16 },
  label: { fontSize: FONTS.sm, fontWeight: '600', color: COLORS.text, marginBottom: 8, lineHeight: LH.sm },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border,
    borderRadius: 12, backgroundColor: COLORS.white,
    paddingHorizontal: 14, minHeight: 50,
  },
  inputError: { borderColor: COLORS.danger },
  input: {
    flex: 1,
    fontSize: FONTS.base,
    color: COLORS.text,
    lineHeight: LH.base,
    paddingVertical: Platform.OS === 'android' ? 10 : 12,
    ...(Platform.OS === 'android' ? { includeFontPadding: false } : {}),
  },
  cityTriggerText: {
    flex: 1,
    fontSize: FONTS.base,
    lineHeight: LH.base,
    color: COLORS.text,
    paddingVertical: 14,
  },
  errorText: { fontSize: FONTS.xs, color: COLORS.danger, marginTop: 5, lineHeight: LH.xs },
  dropdown: {
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 12,
    backgroundColor: COLORS.white, marginTop: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 12, elevation: 5, zIndex: 999,
  },
  dropdownItem: { paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dropdownItemActive: { backgroundColor: '#EFF8F0' },
  dropdownText: { fontSize: FONTS.base, color: COLORS.text, lineHeight: LH.base },
  dropdownTextActive: { color: COLORS.primary, fontWeight: '600' },
  submitBtn: {
    flexDirection: 'row', borderRadius: 14, height: 54,
    alignItems: 'center', justifyContent: 'center',
    marginTop: 8, marginBottom: 16,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 6,
  },
  submitText: { color: COLORS.white, fontSize: FONTS.md, fontWeight: '700', lineHeight: LH.md },
  loginLink: { alignItems: 'center', paddingBottom: 10 },
  loginLinkText: { fontSize: FONTS.sm, color: COLORS.textMuted, lineHeight: LH.sm },
  loginLinkBold: { color: COLORS.primary, fontWeight: '700' },
});

function SignupField({
  label, value, onChangeText, placeholder, error, keyboardType = 'default', secure, rightEl,
}) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, error && styles.inputError]}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textLight}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize="none"
          secureTextEntry={secure}
          autoCorrect={false}
        />
        {rightEl}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

export default function SignupScreen({ navigation }) {
  const { signup } = useAuth();
  const [role, setRole] = useState('buyer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [sellerLocation, setSellerLocation] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showCity, setShowCity] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!name.trim()) e.name = 'Full name is required';
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email format';
    if (!phone.trim()) e.phone = 'Phone is required';
    if (!city) e.city = 'Please select a city';
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Minimum 6 characters';
    if (password !== confirmPass) e.confirmPass = 'Passwords do not match';
    if (role === 'seller' && !sellerLocation.trim()) e.sellerLocation = 'Seller location is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      const result = signup({ name: name.trim(), email: email.trim(), password, phone, city, role, sellerLocation: role === 'seller' ? sellerLocation.trim() : '' });
      setLoading(false);
      if (!result.success) Alert.alert('Error', result.error);
    }, 800);
  };

  const selectedRole = ROLES.find(r => r.key === role);

  return (
    <ImageBackground source={require('../../assets/alouch.png')} style={styles.flex} resizeMode="cover">
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="none"
          showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <View style={styles.headerLogo}>
            <Text style={styles.headerEmoji}>🐑</Text>
          </View>
          <Text style={styles.headerTitle}>Create Account</Text>
          <Text style={styles.headerSub}>Join 3alouchi today</Text>
        </View>

        <View style={styles.body}>
          <Text style={styles.sectionTitle}>I am a...</Text>
          <View style={styles.roleRow}>
            {ROLES.map(r => (
              <TouchableOpacity
                key={r.key}
                style={[styles.roleCard, role === r.key && { borderColor: r.color, backgroundColor: r.color + '12' }]}
                onPress={() => setRole(r.key)}
                activeOpacity={0.75}
              >
                <View style={[styles.roleIconCircle, { backgroundColor: role === r.key ? r.color : COLORS.border }]}>
                  <Ionicons name={r.icon} size={20} color={role === r.key ? COLORS.white : COLORS.textMuted} />
                </View>
                <Text style={[styles.roleLabel, role === r.key && { color: r.color, fontWeight: '700' }]}>{r.label}</Text>
                <Text style={styles.roleDesc}>{r.desc}</Text>
                {role === r.key && (
                  <View style={[styles.roleCheck, { backgroundColor: r.color }]}>
                    <Ionicons name="checkmark" size={10} color={COLORS.white} />
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>

          <View style={[styles.roleBadge, { backgroundColor: selectedRole.color + '18' }]}>
            <Ionicons name={selectedRole.icon} size={14} color={selectedRole.color} />
            <Text style={[styles.roleBadgeText, { color: selectedRole.color }]}>
              {` Signing up as ${selectedRole.label} — ${selectedRole.desc}`}
            </Text>
          </View>

          <SignupField label="Full Name" value={name} onChangeText={setName} placeholder="Your full name" error={errors.name} keyboardType="default" />
          <SignupField label="Email Address" value={email} onChangeText={setEmail} placeholder="your@email.com" error={errors.email} keyboardType="email-address" />
          <SignupField label="Phone Number" value={phone} onChangeText={setPhone} placeholder="+216 XX XXX XXX" error={errors.phone} keyboardType="phone-pad" />
          {role === 'seller' && (
            <SignupField
              label="Seller Location"
              value={sellerLocation}
              onChangeText={setSellerLocation}
              placeholder="Neighborhood / market location"
              error={errors.sellerLocation}
              keyboardType="default"
            />
          )}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>City</Text>
            <TouchableOpacity
              style={[styles.inputRow, errors.city && styles.inputError]}
              onPress={() => setShowCity(!showCity)}
              activeOpacity={0.8}
            >
              <Text style={[styles.cityTriggerText, !city && { color: COLORS.textLight }]}>
                {city || 'Select your city'}
              </Text>
              <Ionicons name={showCity ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
            {errors.city ? <Text style={styles.errorText}>{errors.city}</Text> : null}
            {showCity && (
              <View style={styles.dropdown}>
                <ScrollView nestedScrollEnabled style={{ maxHeight: 200 }}>
                  {CITIES.map(c => (
                    <TouchableOpacity key={c} style={[styles.dropdownItem, city === c && styles.dropdownItemActive]} onPress={() => { setCity(c); setShowCity(false); }}>
                      <Text style={[styles.dropdownText, city === c && styles.dropdownTextActive]}>{c}</Text>
                      {city === c && <Ionicons name="checkmark" size={14} color={COLORS.primary} />}
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}
          </View>

          <SignupField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Min. 6 characters"
            error={errors.password}
            secure={!showPass}
            rightEl={(
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={{ padding: 4 }}>
                <Ionicons name={showPass ? 'eye-outline' : 'eye-off-outline'} size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            )}
          />
          <SignupField label="Confirm Password" value={confirmPass} onChangeText={setConfirmPass} placeholder="Repeat your password" error={errors.confirmPass} secure={!showPass} />

          <TouchableOpacity style={[styles.submitBtn, { backgroundColor: selectedRole.color }]} onPress={handleSignup} disabled={loading} activeOpacity={0.85}>
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <>
                <Ionicons name="person-add-outline" size={18} color={COLORS.white} />
                <Text style={styles.submitText}>  Create Account</Text>
              </>
            }
          </TouchableOpacity>

          <TouchableOpacity style={styles.loginLink} onPress={() => navigation.goBack()}>
            <Text style={styles.loginLinkText}>Already have an account? <Text style={styles.loginLinkBold}>Sign In</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </ImageBackground>
  );
}
