# 🐑 SheepMarket - React Native App

Tunisia's premier livestock marketplace. Built with Expo + React Native.

---

## 🚀 Setup on Ubuntu Linux

### 1. Prerequisites

```bash
# Install Node.js (if not installed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify
node --version   # should be 18+
npm --version

# Install Expo CLI globally
npm install -g expo-cli eas-cli
```

### 2. Install Dependencies

```bash
cd SheepMarket
npm install
```

### 3. Run the App

```bash
# Start Expo development server
npx expo start

# Then choose:
# Press 'a' → Android emulator
# Press 'i' → iOS simulator (macOS only)
# Scan QR code → Expo Go app on your phone
```

### 4. Run on Android Phone (easiest on Linux)

Install **Expo Go** from Google Play Store, then scan the QR code shown in terminal.

---

## 📱 App Features

### Authentication
- **Login** — email + password with validation
- **Signup** — 3 role buttons: Admin / Seller / Buyer
- Role-based UI and permissions

### Roles
| Role | Can Do |
|------|--------|
| **Admin** | View all listings, delete any post, see all users |
| **Seller** | Create listings, manage own posts |
| **Buyer** | Browse, save listings, contact sellers |

### Marketplace
- Browse all active sheep listings
- Filter by breed (Merino, Barbary, Dorper, etc.)
- Search by title, breed, or city
- Bookmark/save listings

### Post Creation (Seller/Admin)
- Upload up to 5 photos (gallery or camera)
- Fields: title, breed, gender, age, weight, quantity, price, currency, city, description
- Live quantity stepper

### Post Detail
- Full image gallery with swipe
- All sheep details in a clean card layout
- Seller profile info
- **Call seller** (opens phone app)
- **WhatsApp seller** (opens WhatsApp with pre-filled message)

### Profile
- Role badge display
- Stats: listings count, saved count
- Manage own listings (delete)
- Saved listings quick access
- Sign out

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sheepmarket.com | admin123 |
| Seller | ahmed@seller.com | 123456 |

---

## 📦 Key Dependencies

```
expo ~50.0.0
react-native 0.73.4
@react-navigation/native ^6.1.10
@react-navigation/stack ^6.3.20
@react-navigation/bottom-tabs ^6.5.11
expo-image-picker ~14.7.1
@expo/vector-icons ^14.0.0
react-native-gesture-handler ~2.14.0
react-native-reanimated ~3.6.2
react-native-safe-area-context 4.8.2
react-native-screens ~3.29.0
```

---

## 📁 Project Structure

```
SheepMarket/
├── App.js
├── app.json
├── package.json
├── babel.config.js
└── src/
    ├── context/
    │   └── AuthContext.js      ← Global state (auth + posts)
    ├── navigation/
    │   └── AppNavigator.js     ← Auth/Main navigation
    ├── screens/
    │   ├── LoginScreen.js
    │   ├── SignupScreen.js
    │   ├── HomeScreen.js       ← Marketplace feed
    │   ├── PostDetailScreen.js ← Full post + contact seller
    │   ├── CreatePostScreen.js ← New listing form
    │   ├── SavedScreen.js
    │   └── ProfileScreen.js
    └── utils/
        └── theme.js            ← Colors, fonts, constants
```
