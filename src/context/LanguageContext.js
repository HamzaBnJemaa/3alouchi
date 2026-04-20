import React, { createContext, useContext, useMemo, useState } from 'react';

const LanguageContext = createContext(null);

const translations = {
  en: {
    appName: '3alouchi',
    welcomeBack: 'Welcome back',
    signinToContinue: 'Sign in to continue',
    signIn: 'Sign in',
    createAccount: 'Create account',
    language: 'Language',
    searchPlaceholder: 'Search by sheep, breed, city, seller...',
    completeAccount: 'Complete your account',
    saveAndContinue: 'Save and continue',
    editProfile: 'Edit Profile',
    saveProfile: 'Save profile',
    usersAdmin: 'Users (Admin)',
    uploadPhoto: 'Update photo',
  },
  fr: {
    appName: '3alouchi',
    welcomeBack: 'Bon retour',
    signinToContinue: 'Connectez-vous pour continuer',
    signIn: 'Se connecter',
    createAccount: 'Creer un compte',
    language: 'Langue',
    searchPlaceholder: 'Rechercher par mouton, race, ville, vendeur...',
    completeAccount: 'Completez votre compte',
    saveAndContinue: 'Enregistrer et continuer',
    editProfile: 'Modifier le profil',
    saveProfile: 'Enregistrer le profil',
    usersAdmin: 'Utilisateurs (Admin)',
    uploadPhoto: 'Mettre la photo a jour',
  },
  ar: {
    appName: '3alouchi',
    welcomeBack: 'مرحبا بيك',
    signinToContinue: 'قيد بش  تدخل',
    signIn: 'ادخل ',
    createAccount: ' اعمل حساب',
    language: 'اللغة',
    searchPlaceholder: 'ابحث عن الخروف او السلالة او المدينة او البائع...',
    completeAccount: 'اكمل حسابك',
    saveAndContinue: 'حفظ ومتابعة',
    editProfile: 'تعديل الملف الشخصي',
    saveProfile: 'حفظ الملف الشخصي',
    usersAdmin: ' المغلم',
    uploadPhoto: 'بدل التصويرة',
  },
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');
  const isArabic = language === 'ar';
  const fontFamily = isArabic ? 'Almarai' : 'Montserrat';
  const t = (key) => translations[language]?.[key] || translations.en[key] || key;

  const value = useMemo(() => ({
    language,
    setLanguage,
    t,
    isArabic,
    fontFamily,
  }), [language, fontFamily, isArabic]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
