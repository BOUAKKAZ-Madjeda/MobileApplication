// تحويل أي خطأ (axios) إلى رسالة مفهومة للمستخدم
export const getErrorMessage = (err, fallback = 'Something went wrong, please try again') => {
  if (err?.response) {
    return err.response.data?.message || `Server error (${err.response.status})`;
  }
  if (err?.code === 'ECONNABORTED') {
    return 'The server is taking too long to respond. It may be waking up, try again in a few seconds.';
  }
  if (err?.request) {
    return 'Network error. Please check your internet connection.';
  }
  return err?.message || fallback;
};
