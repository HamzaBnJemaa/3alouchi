import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, KeyboardAvoidingView, Platform, Alert,
  Image, ActivityIndicator, Dimensions, ImageBackground,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';
import { COLORS, FONTS, BREEDS, CITIES } from '../utils/theme';

const { width } = Dimensions.get('window');

const GENDERS = ['Male', 'Female', 'Mixed'];
const CURRENCIES = ['TND', 'EUR', 'USD'];

export default function CreatePostScreen({ navigation }) {
  const { createPost } = useAuth();
  const [images, setImages] = useState([]);
  const [title, setTitle] = useState('');
  const [breed, setBreed] = useState('');
  const [gender, setGender] = useState('Male');
  const [age, setAge] = useState('');
  const [weight, setWeight] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('TND');
  const [city, setCity] = useState('');
  const [description, setDescription] = useState('');
  const [showBreed, setShowBreed] = useState(false);
  const [showCity, setShowCity] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const pickImages = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed', 'Please allow access to your photo library.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
      selectionLimit: 5,
    });
    if (!result.canceled) {
      const uris = result.assets.map(a => a.uri);
      setImages(prev => [...prev, ...uris].slice(0, 5));
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Permission needed', 'Please allow camera access.'); return; }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!result.canceled) setImages(prev => [...prev, result.assets[0].uri].slice(0, 5));
  };

  const removeImage = (idx) => setImages(prev => prev.filter((_, i) => i !== idx));

  const validate = () => {
    const e = {};
    if (!title.trim()) e.title = 'Title is required';
    if (!breed) e.breed = 'Please select a breed';
    if (!age.trim()) e.age = 'Age is required';
    if (!weight.trim()) e.weight = 'Weight is required';
    if (!price.trim()) e.price = 'Price is required';
    else if (isNaN(Number(price))) e.price = 'Must be a number';
    if (!city) e.city = 'Please select a city';
    if (!description.trim()) e.description = 'Description is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      createPost({
        title: title.trim(), breed, gender, age: age.trim(),
        weight: weight.trim(), quantity: parseInt(quantity) || 1,
        price: parseFloat(price), currency, city,
        description: description.trim(), images,
      });
      setLoading(false);
      Alert.alert('Success! 🎉', 'Your listing is now live.', [
        { text: 'View Marketplace', onPress: () => navigation.goBack() },
      ]);
    }, 1000);
  };

  const DropdownField = ({ label, value, options, onSelect, show, setShow, error }) => (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={[styles.inputRow, error && styles.inputError]} onPress={() => setShow(!show)} activeOpacity={0.8}>
        <Text style={[styles.input, !value && { color: COLORS.textLight }]}>{value || `Select ${label}`}</Text>
        <Ionicons name={show ? 'chevron-up' : 'chevron-down'} size={16} color={COLORS.textMuted} />
      </TouchableOpacity>
      {error && <Text style={styles.errorText}>{error}</Text>}
      {show && (
        <View style={styles.dropdown}>
          <ScrollView nestedScrollEnabled style={{ maxHeight: 180 }}>
            {options.map(o => (
              <TouchableOpacity key={o} style={[styles.dropdownItem, value === o && styles.dropdownItemActive]} onPress={() => { onSelect(o); setShow(false); }}>
                <Text style={[styles.dropdownText, value === o && styles.dropdownTextActive]}>{o}</Text>
                {value === o && <Ionicons name="checkmark" size={14} color={COLORS.primary} />}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ImageBackground source={require('../../assets/alouch.png')} style={styles.container} resizeMode="cover">
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>New Listing</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {/* Image picker */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Photos <Text style={styles.sectionSub}>(up to 5)</Text></Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imageRow}>
              {images.map((uri, i) => (
                <View key={i} style={styles.imgThumb}>
                  <Image source={{ uri }} style={styles.thumbImg} />
                  <TouchableOpacity style={styles.removeImg} onPress={() => removeImage(i)}>
                    <Ionicons name="close" size={12} color={COLORS.white} />
                  </TouchableOpacity>
                  {i === 0 && <View style={styles.mainBadge}><Text style={styles.mainBadgeText}>Main</Text></View>}
                </View>
              ))}
              {images.length < 5 && (
                <View style={styles.addImgBtns}>
                  <TouchableOpacity style={styles.addImgBtn} onPress={pickImages}>
                    <Ionicons name="images-outline" size={24} color={COLORS.primary} />
                    <Text style={styles.addImgText}>Gallery</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.addImgBtn} onPress={takePhoto}>
                    <Ionicons name="camera-outline" size={24} color={COLORS.primary} />
                    <Text style={styles.addImgText}>Camera</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </View>

          {/* Basic info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Listing Details</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Title</Text>
              <View style={[styles.inputRow, errors.title && styles.inputError]}>
                <TextInput style={styles.input} placeholder="e.g. Premium Merino Sheep" placeholderTextColor={COLORS.textLight} value={title} onChangeText={setTitle} />
              </View>
              {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
            </View>

            <DropdownField label="Breed" value={breed} options={BREEDS} onSelect={setBreed} show={showBreed} setShow={setShowBreed} error={errors.breed} />

            {/* Gender selector */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Gender</Text>
              <View style={styles.segmentRow}>
                {GENDERS.map(g => (
                  <TouchableOpacity key={g} style={[styles.segment, gender === g && styles.segmentActive]} onPress={() => setGender(g)}>
                    <Text style={[styles.segmentText, gender === g && styles.segmentTextActive]}>{g}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Two column: age / weight */}
            <View style={styles.twoCol}>
              <View style={[styles.fieldGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.label}>Age</Text>
                <View style={[styles.inputRow, errors.age && styles.inputError]}>
                  <TextInput style={styles.input} placeholder="e.g. 2 years" placeholderTextColor={COLORS.textLight} value={age} onChangeText={setAge} />
                </View>
                {errors.age && <Text style={styles.errorText}>{errors.age}</Text>}
              </View>
              <View style={[styles.fieldGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Weight</Text>
                <View style={[styles.inputRow, errors.weight && styles.inputError]}>
                  <TextInput style={styles.input} placeholder="e.g. 60 kg" placeholderTextColor={COLORS.textLight} value={weight} onChangeText={setWeight} />
                </View>
                {errors.weight && <Text style={styles.errorText}>{errors.weight}</Text>}
              </View>
            </View>

            {/* Quantity */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Quantity Available</Text>
              <View style={styles.qtyRow}>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(q => Math.max(1, parseInt(q) - 1).toString())}>
                  <Ionicons name="remove" size={20} color={COLORS.primary} />
                </TouchableOpacity>
                <Text style={styles.qtyValue}>{quantity}</Text>
                <TouchableOpacity style={styles.qtyBtn} onPress={() => setQuantity(q => (parseInt(q) + 1).toString())}>
                  <Ionicons name="add" size={20} color={COLORS.primary} />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Pricing */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pricing</Text>
            <View style={styles.twoCol}>
              <View style={[styles.fieldGroup, { flex: 2, marginRight: 8 }]}>
                <Text style={styles.label}>Price</Text>
                <View style={[styles.inputRow, errors.price && styles.inputError]}>
                  <TextInput style={styles.input} placeholder="0" placeholderTextColor={COLORS.textLight} value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
                </View>
                {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
              </View>
              <View style={[styles.fieldGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.label}>Currency</Text>
                <View style={styles.segmentRow}>
                  {CURRENCIES.map(c => (
                    <TouchableOpacity key={c} style={[styles.segment, currency === c && styles.segmentActive, { flex: 1 }]} onPress={() => setCurrency(c)}>
                      <Text style={[styles.segmentText, currency === c && styles.segmentTextActive, { fontSize: 11 }]}>{c}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* Location */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Location</Text>
            <DropdownField label="City" value={city} options={CITIES} onSelect={setCity} show={showCity} setShow={setShowCity} error={errors.city} />
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <View style={styles.fieldGroup}>
              <View style={[styles.inputRow, styles.textAreaRow, errors.description && styles.inputError]}>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe your sheep — health, feeding, vaccinations, any special traits..."
                  placeholderTextColor={COLORS.textLight}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                />
              </View>
              {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
            </View>
          </View>

          {/* Submit */}
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading} activeOpacity={0.85}>
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <>
                <Ionicons name="checkmark-circle" size={20} color={COLORS.white} />
                <Text style={styles.submitText}>  Publish Listing</Text>
              </>
            }
          </TouchableOpacity>
          <View style={{ height: 40 }} />
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 18,
    paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: FONTS.lg, fontWeight: '800', color: COLORS.white },
  body: { padding: 16 },
  section: { backgroundColor: COLORS.white, borderRadius: 20, padding: 18, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  sectionTitle: { fontSize: FONTS.base, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  sectionSub: { fontSize: FONTS.sm, color: COLORS.textMuted, fontWeight: '400' },
  imageRow: { flexDirection: 'row', gap: 12, paddingVertical: 4 },
  imgThumb: { width: 100, height: 100, borderRadius: 14, overflow: 'visible', position: 'relative' },
  thumbImg: { width: 100, height: 100, borderRadius: 14 },
  removeImg: {
    position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: 11,
    backgroundColor: COLORS.danger, alignItems: 'center', justifyContent: 'center', zIndex: 10,
    borderWidth: 2, borderColor: COLORS.white,
  },
  mainBadge: {
    position: 'absolute', bottom: 6, left: 6, backgroundColor: COLORS.accent,
    paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6,
  },
  mainBadgeText: { fontSize: 9, fontWeight: '700', color: COLORS.primaryDark },
  addImgBtns: { flexDirection: 'row', gap: 10 },
  addImgBtn: {
    width: 100, height: 100, borderRadius: 14, borderWidth: 2, borderColor: COLORS.border,
    borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5FAF6',
  },
  addImgText: { fontSize: FONTS.xs, color: COLORS.primary, fontWeight: '600', marginTop: 6 },
  fieldGroup: { marginBottom: 14 },
  label: { fontSize: FONTS.sm, fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12,
    backgroundColor: COLORS.bg, paddingHorizontal: 14, height: 50,
  },
  textAreaRow: { height: 'auto', paddingVertical: 14, alignItems: 'flex-start' },
  input: { flex: 1, fontSize: FONTS.base, color: COLORS.text },
  textArea: { minHeight: 100 },
  inputError: { borderColor: COLORS.danger },
  errorText: { fontSize: FONTS.xs, color: COLORS.danger, marginTop: 5 },
  segmentRow: { flexDirection: 'row', gap: 8 },
  segment: {
    flex: 1, height: 42, borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: COLORS.bg, alignItems: 'center', justifyContent: 'center',
  },
  segmentActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  segmentText: { fontSize: FONTS.sm, color: COLORS.textMuted, fontWeight: '500' },
  segmentTextActive: { color: COLORS.white, fontWeight: '700' },
  twoCol: { flexDirection: 'row' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  qtyBtn: { width: 44, height: 44, borderRadius: 12, borderWidth: 1.5, borderColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  qtyValue: { fontSize: FONTS.xl, fontWeight: '800', color: COLORS.text, minWidth: 40, textAlign: 'center' },
  dropdown: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, backgroundColor: COLORS.white, marginTop: 4, zIndex: 999, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 5 },
  dropdownItem: { paddingVertical: 12, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dropdownItemActive: { backgroundColor: '#EFF8F0' },
  dropdownText: { fontSize: FONTS.base, color: COLORS.text },
  dropdownTextActive: { color: COLORS.primary, fontWeight: '600' },
  submitBtn: {
    backgroundColor: COLORS.primary, borderRadius: 16, height: 56,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 12, elevation: 8,
  },
  submitText: { color: COLORS.white, fontSize: FONTS.md, fontWeight: '800' },
});
