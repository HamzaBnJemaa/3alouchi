import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

// Seed data
const SEED_USERS = [
  {
    id: 'admin-1',
    name: 'Admin',
    email: 'admin@sheepmarket.com',
    password: 'admin123',
    role: 'admin',
    phone: '+21612345678',
    city: 'Tunis',
    avatar: null,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seller-1',
    name: 'Ahmed Ben Ali',
    email: 'ahmed@seller.com',
    password: '123456',
    role: 'seller',
    phone: '+21698765432',
    city: 'Sfax',
    sellerLocation: 'Sfax livestock market',
    avatar: null,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'buyer-test',
    name: 'Test Buyer',
    email: 'buyer@gmail.com',
    password: 'buyer123',
    role: 'buyer',
    phone: '+21611122333',
    city: 'Tunis',
    avatar: null,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'seller-test',
    name: 'Test Seller',
    email: 'seller@gmail.com',
    password: 'seller123',
    role: 'seller',
    phone: '+21644455666',
    city: 'Sousse',
    sellerLocation: 'Sousse main route',
    avatar: null,
    createdAt: new Date().toISOString(),
  },
];

const SEED_POSTS = [
  {
    id: 'post-1',
    sellerId: 'seller-1',
    sellerName: 'Ahmed Ben Ali',
    sellerPhone: '+21698765432',
    sellerCity: 'Sfax',
    title: 'Premium Merino Sheep',
    breed: 'Merino',
    age: '2 years',
    weight: '65 kg',
    price: 850,
    currency: 'TND',
    description: 'Healthy Merino sheep, fully vaccinated. Great wool quality. Raised on organic feed. Ready for sale.',
    images: [],
    gender: 'Female',
    quantity: 3,
    savedBy: [],
    status: 'active',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'post-2',
    sellerId: 'seller-1',
    sellerName: 'Ahmed Ben Ali',
    sellerPhone: '+21698765432',
    sellerCity: 'Sfax',
    title: 'Barbary Sheep - Eid Special',
    breed: 'Barbary',
    age: '1.5 years',
    weight: '48 kg',
    price: 600,
    currency: 'TND',
    description: 'Strong Barbary sheep, ideal for Eid. Very healthy, no defects. Can be inspected before purchase.',
    images: [],
    gender: 'Male',
    quantity: 5,
    savedBy: [],
    status: 'active',
    createdAt: new Date().toISOString(),
  },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState(SEED_USERS);
  const [posts, setPosts] = useState(SEED_POSTS);

  const login = (email, password) => {
    const found = users.find(u => u.email === email && u.password === password);
    if (!found) return { success: false, error: 'Invalid email or password' };
    setUser(found);
    return { success: true };
  };

  const signup = (data) => {
    if (users.find(u => u.email === data.email)) {
      return { success: false, error: 'Email already registered' };
    }
    const newUser = {
      id: `user-${Date.now()}`,
      ...data,
      savedPosts: [],
      avatar: null,
      createdAt: new Date().toISOString(),
    };
    setUsers(prev => [...prev, newUser]);
    setUser(newUser);
    return { success: true };
  };

  const logout = () => setUser(null);

  const socialLogin = ({ provider, name, email, role = 'buyer' }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = users.find(u => u.email.toLowerCase() === normalizedEmail);

    if (existing) {
      setUser(existing);
      const needsProfileCompletion = !existing.phone || !existing.city || (existing.role === 'seller' && !existing.sellerLocation);
      return { success: true, user: existing, needsProfileCompletion };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: normalizedEmail,
      password: null,
      role,
      authProvider: provider,
      phone: '',
      city: '',
      sellerLocation: '',
      avatar: null,
      savedPosts: [],
      createdAt: new Date().toISOString(),
    };
    setUsers(prev => [...prev, newUser]);
    setUser(newUser);
    return { success: true, user: newUser, needsProfileCompletion: true };
  };

  const completeSocialProfile = ({ phone, city, role, sellerLocation }) => {
    if (!user) return { success: false, error: 'User not found' };
    const nextUser = {
      ...user,
      phone: phone.trim(),
      city,
      role,
      sellerLocation: role === 'seller' ? sellerLocation.trim() : '',
    };
    setUser(nextUser);
    setUsers(prev => prev.map(u => (u.id === user.id ? nextUser : u)));
    return { success: true, user: nextUser };
  };

  const updateCurrentUserProfile = (updates) => {
    if (!user) return { success: false, error: 'No active user' };
    const nextUser = { ...user, ...updates };
    if (nextUser.role !== 'seller') nextUser.sellerLocation = '';
    setUser(nextUser);
    setUsers(prev => prev.map(u => (u.id === user.id ? nextUser : u)));
    return { success: true, user: nextUser };
  };

  const createPost = (postData) => {
    const newPost = {
      id: `post-${Date.now()}`,
      sellerId: user.id,
      sellerName: user.name,
      sellerPhone: user.phone,
      sellerCity: user.city,
      sellerLocation: user.sellerLocation || '',
      ...postData,
      savedBy: [],
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setPosts(prev => [newPost, ...prev]);
    return newPost;
  };

  const updatePost = (postId, updates) => {
    setPosts(prev => prev.map(p => p.id === postId ? { ...p, ...updates } : p));
  };

  const deletePost = (postId) => {
    setPosts(prev => prev.filter(p => p.id !== postId));
  };

  const toggleSave = (postId) => {
    if (!user) return;
    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const saved = p.savedBy.includes(user.id);
      return { ...p, savedBy: saved ? p.savedBy.filter(id => id !== user.id) : [...p.savedBy, user.id] };
    }));
  };

  const isSaved = (postId) => {
    const post = posts.find(p => p.id === postId);
    return post?.savedBy.includes(user?.id) ?? false;
  };

  const getMyPosts = () => posts.filter(p => p.sellerId === user?.id);
  const getSavedPosts = () => posts.filter(p => p.savedBy.includes(user?.id));
  const getActivePosts = () => posts.filter(p => p.status === 'active');

  return (
    <AuthContext.Provider value={{
      user, users, posts,
      login, signup, logout,
      socialLogin, completeSocialProfile, updateCurrentUserProfile,
      createPost, updatePost, deletePost,
      toggleSave, isSaved,
      getMyPosts, getSavedPosts, getActivePosts,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
