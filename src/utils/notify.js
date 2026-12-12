import { Alert, Platform, ToastAndroid } from 'react-native';

// Toast على أندرويد، Alert على iOS
export const notify = (message, title = 'CarTify') => {
  if (Platform.OS === 'android') {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert(title, message);
  }
};
