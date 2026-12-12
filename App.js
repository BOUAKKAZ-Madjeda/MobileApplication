import React from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ShopProvider, useShop } from './src/context/ShopContext';
import { getId } from './src/utils/format';
import { COLORS } from './src/styles';

import ErrorBoundary from './src/components/ErrorBoundary';
import OfflineBanner from './src/components/OfflineBanner';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import CartScreen from './src/screens/CartScreen';
import WishlistScreen from './src/screens/WishlistScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import SellerDashboardScreen from './src/screens/SellerDashboardScreen';
import AddProductScreen from './src/screens/AddProductScreen';
import MyProductsScreen from './src/screens/MyProductsScreen';
import SellerOrdersScreen from './src/screens/SellerOrdersScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ثيم داكن باش ما يبانش وميض أبيض ونحن نتنقلو
const navTheme = {
  ...DefaultTheme,
  dark: true,
  colors: {
    ...DefaultTheme.colors,
    primary: COLORS.primary,
    background: COLORS.background,
    card: COLORS.background,
    text: COLORS.textMain,
    border: COLORS.border,
    notification: COLORS.primary,
  },
};

const headerOptions = {
  headerStyle: { backgroundColor: COLORS.background },
  headerTintColor: COLORS.textMain,
  headerTitleStyle: { fontWeight: 'bold' },
  headerShadowVisible: false,
  contentStyle: { backgroundColor: COLORS.background },
};

// أيقونة إيموجي (نص)
const tabIcon = (emoji) => () => <Text style={{ fontSize: 20 }}>{emoji}</Text>;

// أيقونة من صورة PNG (tintColor يلونها بلون التبويب النشط/غير النشط)
const tabImage = (source) => ({ color }) => (
  <Image source={source} style={{ width: 24, height: 24, tintColor: color }} resizeMode="contain" />
);

// ---------------- Tabs تاع الزبون ----------------
function CustomerTabs() {
  const { cartCount, wishlist } = useShop();

  return (
    <Tab.Navigator
      screenOptions={{
        ...headerOptions,
        tabBarStyle: { backgroundColor: COLORS.cardBackground, borderTopColor: COLORS.border },
        tabBarActiveTintColor: COLORS.textAccent,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarBadgeStyle: { backgroundColor: COLORS.primary, color: '#fff' },
      }}
    >
      <Tab.Screen
        name="Shop"
        component={ProductsScreen}
        options={{
          title: 'CarTify',
          tabBarLabel: 'Shop',
          tabBarIcon: tabImage(require('./assets/shopping-bag.png')),
        }}
      />
      <Tab.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{
          title: 'Wishlist',
          tabBarIcon: tabImage(require('./assets/whishlist-icon.png')),
          tabBarBadge: wishlist.length > 0 ? wishlist.length : undefined,
        }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: 'My Cart',
          tabBarIcon: tabImage(require('./assets/shop-icon.png')),
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarIcon: tabImage(require('./assets/user-icon.png')),
        }}
      />
    </Tab.Navigator>
  );
}

// ---------------- التنقل حسب حالة الدخول ----------------
function AppNavigator() {
  const { user, booting } = useAuth();

  if (booting) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: COLORS.textMain, fontSize: 28, fontWeight: '800', marginBottom: 16 }}>
          Car<Text style={{ color: COLORS.textAccent }}>Tify</Text>
        </Text>
        <ActivityIndicator color={COLORS.primary} />
      </View>
    );
  }

  const isSeller = user?.role === 'seller';

  return (
    <ShopProvider userId={user ? getId(user) : null}>
      <NavigationContainer theme={navTheme}>
        <Stack.Navigator screenOptions={headerOptions}>
          {!user ? (
            <>
              <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
              <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Create Account' }} />
            </>
          ) : isSeller ? (
            <>
              <Stack.Screen
                name="SellerDashboard"
                component={SellerDashboardScreen}
                options={{ title: 'Seller Dashboard' }}
              />
              <Stack.Screen name="AddProduct" component={AddProductScreen} options={{ title: 'Product' }} />
              <Stack.Screen name="SellerOrders" component={SellerOrdersScreen} options={{ title: 'Customer Orders' }} />
              <Stack.Screen name="MyProducts" component={MyProductsScreen} options={{ title: 'My Products' }} />
            </>
          ) : (
            <>
              <Stack.Screen name="MainTabs" component={CustomerTabs} options={{ headerShown: false }} />
              <Stack.Screen
                name="ProductDetails"
                component={ProductDetailsScreen}
                options={{ title: 'Product Details' }}
              />
              <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'My Orders' }} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </ShopProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AuthProvider>
          <StatusBar style="light" />
          <AppNavigator />
          <OfflineBanner />
        </AuthProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}