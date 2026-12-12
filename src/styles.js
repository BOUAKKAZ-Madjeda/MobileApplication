import { StyleSheet } from 'react-native';
export const API_URL = 'https://dztech-store-api.onrender.com/api';
// الألوان المستوحاة من الويب (Dark Mode الاحترافي)
export const COLORS = {
  background: '#0b1020',
  cardBackground: '#11172a',
  inputBackground: '#171d34',
  border: '#ffffff18',
  inputBorder: '#343b57',
  primary: '#8b5cf6',
  primaryHover: '#7c3aed',
  textMain: '#f8fafc',
  textMuted: '#929bb3',
  textAccent: '#a78bfa',
  errorBg: '#f8717126',
  errorText: '#fca5a5',
};

// الستايلات العامة المشتركة
export const globalStyles = StyleSheet.create({
  // خلفية الشاشات العامة
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 16,
    paddingTop: 10,
  },
  scrollContainer: {
    padding: 20,
    flexGrow: 1,
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },

  // الهيدر (Navbar)
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  logo: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.textMain,
    letterSpacing: -1,
  },
  logoSpan: {
    color: COLORS.textAccent,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textMain,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: COLORS.textAccent,
  },

  // البطاقات (Cards - مثل المنتجات أو الحسابات)
  card: {
    padding: 24,
    backgroundColor: COLORS.cardBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  productCard: {
    backgroundColor: COLORS.cardBackground,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  productImage: {
    width: 65,
    height: 65,
    borderRadius: 8,
    backgroundColor: COLORS.inputBackground,
  },
  productName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textMain,
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginBottom: 6,
  },
  productPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.textAccent,
  },

  // حقول الإدخال (Inputs)
  input: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.inputBorder,
    backgroundColor: COLORS.inputBackground,
    color: COLORS.textMain,
    fontSize: 13,
    marginBottom: 12,
  },

  // الأزرار (Buttons)
  primaryButton: {
    padding: 13,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },

  // النصوص والأخطاء
  emptyText: {
    textAlign: 'center',
    color: COLORS.textMuted,
    fontSize: 15,
    marginTop: 40,
  },
  errorBox: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: COLORS.errorBg,
    marginBottom: 10,
  },
  errorText: {
    color: COLORS.errorText,
    fontSize: 13,
  },
});