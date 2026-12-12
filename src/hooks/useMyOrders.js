import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import API from '../api/axios';
import { getErrorMessage } from '../utils/errors';

// يجيب طلبات الزبون من السيرفر كل مرة نفتحو الشاشة
export default function useMyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      setError(null);
      const { data } = await API.get('/orders/mine');
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError(getErrorMessage(err, 'Failed to load your orders'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  return { orders, loading, refreshing, error, reload: load };
}