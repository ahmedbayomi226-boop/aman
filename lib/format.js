export function money(value) {
  const n = Number(value || 0);
  const s = n.toFixed(2).replace(/\.00$/, '');
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function egp(value) {
  return money(value) + ' ج.م';
}

export function dateAr(value) {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date(value));
  } catch (e) {
    return '';
  }
}

export function dateTimeAr(value) {
  try {
    return new Intl.DateTimeFormat('ar-EG', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  } catch (e) {
    return '';
  }
}

export const STATUS = {
  pending: { label: 'قيد المراجعة', cls: 'st-pending' },
  confirmed: { label: 'مؤكد — الملف متاح', cls: 'st-confirmed' },
  rejected: { label: 'مرفوض', cls: 'st-rejected' },
  disputed: { label: 'نزاع مفتوح', cls: 'st-disputed' },
  refunded: { label: 'تم الاسترجاع', cls: 'st-refunded' }
};

export const METHOD = {
  orange: 'أورنج كاش',
  instapay: 'إنستاباي'
};
