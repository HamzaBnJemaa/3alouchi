import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { COLORS, FONTS } from '../utils/theme';
import { useLanguage } from '../context/LanguageContext';

export default function SplashScreen({ navigation }) {
  const { t } = useLanguage();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('AuthLanding');
    }, 3200);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <Image
        source={require('../../3alouchi2.png')}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.tagline}>sheep marketplace</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A3C34',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 380,
    height: 380,
    marginBottom: 8,
  },
  tagline: {
    color: 'rgba(255,255,255,0.84)',
    fontSize: FONTS.base,
  },
});