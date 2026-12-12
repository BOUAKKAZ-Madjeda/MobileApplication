import React, { useState } from 'react';
import {
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import API from '../api/axios';
import Screen from '../components/Screen';
import { getErrorMessage } from '../utils/errors';
import { getId, PLACEHOLDER_IMAGE } from '../utils/format';
import { globalStyles, COLORS } from '../styles';

// حد أقصى لحجم الصورة (base64) باش الطلب ما يتجاوزش حد Express الافتراضي
const MAX_BASE64_LENGTH = 700000;

// الأيقونات (بدلي الأسماء هنا إذا ملفاتك مختلفة)
const ICONS = {
  chooseCamera: require('../../assets/gallery-icon.png'),
};

// نفس الشاشة تخدم للإضافة وللتعديل (إذا جاء product في route.params)
export default function AddProductScreen({ route, navigation }) {
  const editing = route.params?.product || null;
  const isEdit = !!editing;

  const [name, setName] = useState(editing?.name || '');
  const [price, setPrice] = useState(editing?.price != null ? String(editing.price) : '');
  const [description, setDescription] = useState(editing?.description || '');
  const [category, setCategory] = useState(editing?.category || '');
  const [stock, setStock] = useState(editing?.stock != null ? String(editing.stock) : '');
  const [imageUrl, setImageUrl] = useState(
    editing?.imageUrl && !editing.imageUrl.startsWith('data:') ? editing.imageUrl : ''
  );
  const [pickedImage, setPickedImage] = useState(
    editing?.imageUrl?.startsWith('data:') ? editing.imageUrl : null
  );
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Please allow access to your photos to choose an image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.3, // ضغط قوي باش الحجم يبقى صغير
      base64: true,
    });

    if (result.canceled) return;

    const asset = result.assets?.[0];
    if (!asset?.base64) {
      Alert.alert('Error', 'Could not read the selected image');
      return;
    }
    if (asset.base64.length > MAX_BASE64_LENGTH) {
      Alert.alert('Image too large', 'Please choose a smaller image or paste an image URL instead.');
      return;
    }

    setPickedImage(`data:image/jpeg;base64,${asset.base64}`);
    setImageUrl('');
  };

  const handleSave = async () => {
    if (!name.trim() || !price || stock.trim() === '') {
      Alert.alert('Notice', 'Please enter at least the product name, price and stock quantity');
      return;
    }
    const priceNumber = Number(price);
    if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
      Alert.alert('Notice', 'Please enter a valid price');
      return;
    }
    const stockNumber = Number(stock);
    if (!Number.isInteger(stockNumber) || stockNumber < 0) {
      Alert.alert('Notice', 'Stock must be a positive whole number');
      return;
    }

    const productData = {
      name: name.trim(),
      price: priceNumber,
      description: description.trim() || 'New product from CarTify',
      category: category.trim() || 'General',
      stock: stockNumber,
      imageUrl: pickedImage || imageUrl.trim() || PLACEHOLDER_IMAGE,
    };

    try {
      setLoading(true);

      if (isEdit) {
        await API.put(`/products/${getId(editing)}`, productData);
        Alert.alert('Success', 'Product updated successfully ✅');
      } else {
        await API.post('/products', productData);
        Alert.alert('Success', 'Product added successfully! 🎉');
      }
      navigation.goBack();
    } catch (err) {
      console.error(err);
      Alert.alert(isEdit ? 'Update Error' : 'Addition Error', getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const field = (props) => (
    <TextInput
      style={globalStyles.input}
      placeholderTextColor={COLORS.textMuted}
      {...props}
    />
  );

  const preview = pickedImage || imageUrl.trim();

  return (
    <Screen>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={{ paddingVertical: 20 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={[globalStyles.sectionTitle, { textAlign: 'center', marginBottom: 20 }]}>
            {isEdit ? 'Edit Product' : 'Add New Product'}
          </Text>

          {/* معاينة الصورة + اختيار من المعرض */}
          <TouchableOpacity
            onPress={pickImage}
            activeOpacity={0.8}
            style={{
              height: 170,
              borderRadius: 14,
              borderWidth: 1.5,
              borderStyle: 'dashed',
              borderColor: COLORS.inputBorder,
              backgroundColor: COLORS.inputBackground,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
              overflow: 'hidden',
            }}
          >
            {preview ? (
              <Image source={{ uri: preview }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
            ) : (
              <View style={{ alignItems: 'center', gap: 8 }}>
                <Image
                  source={ICONS.chooseCamera}
                  style={{ width: 44, height: 44 }}
                  contentFit="contain"
                  tintColor={COLORS.textMuted}
                />
                <Text style={{ color: COLORS.textMuted, fontSize: 14 }}>Tap to choose a photo</Text>
              </View>
            )}
          </TouchableOpacity>

          {pickedImage && (
            <TouchableOpacity onPress={() => setPickedImage(null)} style={{ alignSelf: 'center', marginBottom: 10 }}>
              <Text style={{ color: COLORS.errorText, fontSize: 12 }}>Remove selected photo</Text>
            </TouchableOpacity>
          )}

          {field({ placeholder: 'Product Name (e.g., Smart LED Lamp)', value: name, onChangeText: setName })}
          {field({
            placeholder: 'Price in DZD (e.g., 3500)',
            value: price,
            onChangeText: setPrice,
            keyboardType: 'numeric',
          })}
          {field({ placeholder: 'Category (e.g., Lighting)', value: category, onChangeText: setCategory })}
          {field({
            placeholder: 'Stock Quantity (e.g., 15)',
            value: stock,
            onChangeText: setStock,
            keyboardType: 'numeric',
          })}
          {!pickedImage &&
            field({
              placeholder: 'Or paste an image URL (optional)',
              value: imageUrl,
              onChangeText: setImageUrl,
              autoCapitalize: 'none',
              autoCorrect: false,
            })}
          {field({
            placeholder: 'Product Description...',
            value: description,
            onChangeText: setDescription,
            multiline: true,
            numberOfLines: 4,
            style: [globalStyles.input, { height: 100, textAlignVertical: 'top', paddingTop: 12 }],
          })}

          <TouchableOpacity
            style={[
              globalStyles.primaryButton,
              { marginTop: 10, height: 52, justifyContent: 'center' },
              loading && { opacity: 0.6 },
            ]}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={[globalStyles.primaryButtonText, { fontSize: 16 }]}>
                {isEdit ? 'Save Changes' : 'Save & Publish Product'}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}