import { Platform } from 'react-native';
import { CURRENCY, ORDER_STATUS } from '../config/constants';

export const helpers = {
  // Format currency
  formatCurrency: (amount, currency = CURRENCY.CODE) => {
    if (isNaN(amount)) amount = 0;
    
    return new Intl.NumberFormat('en-ZA', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount);
  },

  // Format date
  formatDate: (date, format = 'short') => {
    if (!date) return '';
    
    const dateObj = date instanceof Date ? date : new Date(date);
    
    if (isNaN(dateObj.getTime())) return '';
    
    const options = {
      short: {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      },
      long: {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      },
      time: {
        hour: '2-digit',
        minute: '2-digit',
      },
      datetime: {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      },
    };
    
    return dateObj.toLocaleDateString('en-ZA', options[format] || options.short);
  },

  // Format time ago
  timeAgo: (date) => {
    const now = new Date();
    const past = date instanceof Date ? date : new Date(date);
    const seconds = Math.floor((now - past) / 1000);
    
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60,
    };
    
    for (const [unit, secondsInUnit] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInUnit);
      
      if (interval >= 1) {
        return `${interval} ${unit}${interval === 1 ? '' : 's'} ago`;
      }
    }
    
    return 'Just now';
  },

  // Truncate text
  truncate: (text, maxLength = 100) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    
    return text.substring(0, maxLength) + '...';
  },

  // Generate unique ID
  generateId: (prefix = '') => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 9);
    return `${prefix}${timestamp}-${random}`.toUpperCase();
  },

  // Calculate order total
  calculateOrderTotal: (items, shippingFee = 0) => {
    const subtotal = items.reduce((sum, item) => {
      return sum + (item.price * item.quantity);
    }, 0);
    
    return {
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
    };
  },

  // Get order status color
  getStatusColor: (status) => {
    const colors = {
      [ORDER_STATUS.PENDING]: '#F59E0B', // Amber
      [ORDER_STATUS.PICKING]: '#3B82F6', // Blue
      [ORDER_STATUS.PICKED_UP]: '#8B5CF6', // Violet
      [ORDER_STATUS.EN_ROUTE]: '#EC4899', // Pink
      [ORDER_STATUS.DELIVERED]: '#10B981', // Emerald
      [ORDER_STATUS.CANCELLED]: '#EF4444', // Red
    };
    
    return colors[status] || '#6B7280'; // Gray as default
  },

  // Get order status text
  getStatusText: (status) => {
    const texts = {
      [ORDER_STATUS.PENDING]: 'Pending',
      [ORDER_STATUS.PICKING]: 'Being Prepared',
      [ORDER_STATUS.PICKED_UP]: 'Ready for Delivery',
      [ORDER_STATUS.EN_ROUTE]: 'On the Way',
      [ORDER_STATUS.DELIVERED]: 'Delivered',
      [ORDER_STATUS.CANCELLED]: 'Cancelled',
    };
    
    return texts[status] || status;
  },

  // Capitalize first letter
  capitalize: (text) => {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  },

  // Format phone number for display
  formatPhoneDisplay: (phone) => {
    if (!phone) return '';
    
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.startsWith('27')) {
      return `+27 ${cleaned.slice(2, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
    } else if (cleaned.startsWith('0')) {
      return `0${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
    }
    
    return phone;
  },

  // Debounce function
  debounce: (func, wait) => {
    let timeout;
    return (...args) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  },

  // Throttle function
  throttle: (func, limit) => {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  },

  // Deep clone object
  deepClone: (obj) => {
    return JSON.parse(JSON.stringify(obj));
  },

  // Merge objects deeply
  deepMerge: (target, source) => {
    const output = { ...target };
    
    if (helpers.isObject(target) && helpers.isObject(source)) {
      Object.keys(source).forEach(key => {
        if (helpers.isObject(source[key])) {
          if (!(key in target)) {
            output[key] = source[key];
          } else {
            output[key] = helpers.deepMerge(target[key], source[key]);
          }
        } else {
          output[key] = source[key];
        }
      });
    }
    
    return output;
  },

  // Check if value is object
  isObject: (item) => {
    return item && typeof item === 'object' && !Array.isArray(item);
  },

  // Remove duplicates from array
  removeDuplicates: (array, key) => {
    if (!key) {
      return [...new Set(array)];
    }
    
    const seen = new Set();
    return array.filter(item => {
      const value = item[key];
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  },

  // Group array by key
  groupBy: (array, key) => {
    return array.reduce((result, item) => {
      const groupKey = item[key];
      if (!result[groupKey]) {
        result[groupKey] = [];
      }
      result[groupKey].push(item);
      return result;
    }, {});
  },

  // Sort array by key
  sortBy: (array, key, order = 'asc') => {
    return [...array].sort((a, b) => {
      const aValue = a[key];
      const bValue = b[key];
      
      if (aValue < bValue) return order === 'asc' ? -1 : 1;
      if (aValue > bValue) return order === 'asc' ? 1 : -1;
      return 0;
    });
  },

  // Filter array by search term
  filterBySearch: (array, searchTerm, fields = []) => {
    if (!searchTerm) return array;
    
    const term = searchTerm.toLowerCase();
    return array.filter(item => {
      return fields.some(field => {
        const value = item[field];
        if (typeof value === 'string') {
          return value.toLowerCase().includes(term);
        }
        return false;
      });
    });
  },

  // Calculate average rating
  calculateAverageRating: (ratings) => {
    if (!ratings || ratings.length === 0) return 0;
    
    const sum = ratings.reduce((total, rating) => total + rating, 0);
    return parseFloat((sum / ratings.length).toFixed(1));
  },

  // Generate rating stars
  generateStars: (rating, maxStars = 5) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = maxStars - fullStars - (halfStar ? 1 : 0);
    
    return {
      full: fullStars,
      half: halfStar ? 1 : 0,
      empty: emptyStars,
    };
  },

  // Calculate distance between coordinates (in km)
  calculateDistance: (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = helpers.toRad(lat2 - lat1);
    const dLon = helpers.toRad(lon2 - lon1);
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(helpers.toRad(lat1)) * Math.cos(helpers.toRad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  },

  // Convert degrees to radians
  toRad: (degrees) => {
    return degrees * (Math.PI / 180);
  },

  // Platform specific styling
  platformStyle: (iosStyle, androidStyle) => {
    return Platform.select({
      ios: iosStyle,
      android: androidStyle,
      default: iosStyle,
    });
  },

  // Generate random color
  randomColor: () => {
    const colors = [
      '#F97316', // Orange
      '#3B82F6', // Blue
      '#10B981', // Emerald
      '#8B5CF6', // Violet
      '#EC4899', // Pink
      '#F59E0B', // Amber
      '#EF4444', // Red
      '#06B6D4', // Cyan
      '#84CC16', // Lime
    ];
    
    return colors[Math.floor(Math.random() * colors.length)];
  },

  // Format file size
  formatFileSize: (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  // Get initials from name
  getInitials: (name) => {
    if (!name) return '?';
    
    return name
      .split(' ')
      .map(part => part.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  },

  // Check if array contains object
  arrayContainsObject: (array, obj, key) => {
    return array.some(item => item[key] === obj[key]);
  },

  // Delay function
  delay: (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  // Parse query string
  parseQueryString: (queryString) => {
    const params = {};
    
    if (!queryString) return params;
    
    queryString
      .replace('?', '')
      .split('&')
      .forEach(pair => {
        const [key, value] = pair.split('=');
        if (key) {
          params[decodeURIComponent(key)] = decodeURIComponent(value || '');
        }
      });
    
    return params;
  },

  // Create query string
  createQueryString: (params) => {
    return Object.keys(params)
      .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
  },
};