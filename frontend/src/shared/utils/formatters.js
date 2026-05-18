import { format, parseISO, isValid } from 'date-fns';

// Currency formatting — Bangladesh Taka (BDT)
export const formatCurrency = (amount, currency = 'BDT') => {
  const num = parseFloat(amount) || 0;
  if (currency === 'BDT') {
    return '৳' + num.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
  }).format(num);
};

// Date formatting
export const formatDate = (date, formatStr = 'MMM dd, yyyy') => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Invalid date';
    return format(dateObj, formatStr);
  } catch {
    return 'Invalid date';
  }
};

// Date + time formatting (for security logs, check-in/out)
export const formatDateTime = (date) => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return '—';
    return format(dateObj, 'MMM dd, yyyy · HH:mm');
  } catch {
    return '—';
  }
};

// Duration between two timestamps
export const formatDuration = (start, end) => {
  try {
    const s = typeof start === 'string' ? parseISO(start) : start;
    const e = end ? (typeof end === 'string' ? parseISO(end) : end) : new Date();
    if (!isValid(s)) return '—';
    const mins = Math.floor((e - s) / 60000);
    if (mins < 1)  return '< 1 min';
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  } catch {
    return '—';
  }
};

// Relative date formatting
export const formatRelativeDate = (date) => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    if (!isValid(dateObj)) return 'Invalid date';
    
    const now = new Date();
    const diffInMs = now.getTime() - dateObj.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
    if (diffInDays < 365) return `${Math.floor(diffInDays / 30)} months ago`;
    return `${Math.floor(diffInDays / 365)} years ago`;
  } catch {
    return 'Invalid date';
  }
};

// Status badge formatting — returns custom CSS class names
export const getStatusBadgeClass = (status) => {
  const map = {
    available: 'badge-status-available',
    occupied: 'badge-status-occupied',
    maintenance: 'badge-status-maintenance',
    pending: 'badge-status-pending',
    completed: 'badge-status-completed',
    failed: 'badge-status-failed',
    refunded: 'badge-status-inactive',
    open: 'badge-status-open',
    in_progress: 'badge-status-in_progress',
    resolved: 'badge-status-resolved',
    closed: 'badge-status-inactive',
    active: 'badge-status-active',
    inactive: 'badge-status-inactive',
    trialing: 'badge-status-open',
    past_due: 'badge-status-pending',
    canceled: 'badge-status-inactive',
    low: 'badge-priority-low',
    medium: 'badge-priority-medium',
    high: 'badge-priority-high',
    urgent: 'badge-priority-urgent',
  };
  return map[status?.toLowerCase()] || 'badge-status-inactive';
};

// Capitalize first letter
export const capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Format Bangladesh phone number: +8801XXXXXXXXX → +880 1X-XXXX-XXXX
export const formatPhoneNumber = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  // BD mobile: 880 + 11 digits starting with 1
  const match = cleaned.match(/^(880)(1\d)(\d{4})(\d{4})$/);
  if (match) {
    return `+${match[1]} ${match[2]}-${match[3]}-${match[4]}`;
  }
  // Local 11-digit: 01XXXXXXXXX
  const local = cleaned.match(/^(01\d)(\d{4})(\d{4})$/);
  if (local) {
    return `${local[1]}-${local[2]}-${local[3]}`;
  }
  return phone;
};

// Truncate text
export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

// Format apartment number for display
export const formatApartmentNumber = (number, floor) => {
  if (floor !== undefined && floor !== null && floor !== 0) {
    return `${number} (Floor ${floor})`;
  }
  return number;
};

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

// Generate initials from name
export const getInitials = (name) => {
  return name
    .split(' ')
    .map(word => word.charAt(0).toUpperCase())
    .join('')
    .substring(0, 2);
};