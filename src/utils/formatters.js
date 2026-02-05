import { CURRENCY, ORDER_STATUS } from '../config/constants';

export const formatters = {
  // Currency formatting
  currency: {
    format: (amount, options = {}) => {
      const {
        currency = CURRENCY.CODE,
        locale = 'en-ZA',
        minimumFractionDigits = 2,
        maximumFractionDigits = 2,
      } = options;
      
      if (isNaN(amount)) amount = 0;
      
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits,
        maximumFractionDigits,
      }).format(amount);
    },
    
    formatCompact: (amount) => {
      if (isNaN(amount)) amount = 0;
      
      if (amount >= 1000000) {
        return `R${(amount / 1000000).toFixed(1)}M`;
      } else if (amount >= 1000) {
        return `R${(amount / 1000).toFixed(1)}K`;
      }
      
      return formatters.currency.format(amount);
    },
    
    parse: (formattedString) => {
      // Remove currency symbol and thousand separators
      const cleaned = formattedString
        .replace(/[^0-9.,-]/g, '')
        .replace(/,/g, '');
      
      return parseFloat(cleaned) || 0;
    },
  },

  // Date formatting
  date: {
    format: (date, format = 'standard') => {
      if (!date) return '';
      
      const dateObj = date instanceof Date ? date : new Date(date);
      
      if (isNaN(dateObj.getTime())) return '';
      
      const formats = {
        standard: {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        },
        full: {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        },
        short: {
          month: 'short',
          day: 'numeric',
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
        relative: (date) => {
          const now = new Date();
          const diffMs = now - dateObj;
          const diffSec = Math.floor(diffMs / 1000);
          const diffMin = Math.floor(diffSec / 60);
          const diffHour = Math.floor(diffMin / 60);
          const diffDay = Math.floor(diffHour / 24);
          
          if (diffSec < 60) return 'Just now';
          if (diffMin < 60) return `${diffMin}m ago`;
          if (diffHour < 24) return `${diffHour}h ago`;
          if (diffDay < 7) return `${diffDay}d ago`;
          
          return formatters.date.format(date, 'short');
        },
      };
      
      if (format === 'relative') {
        return formats.relative(date);
      }
      
      if (typeof format === 'string' && formats[format]) {
        return dateObj.toLocaleDateString('en-ZA', formats[format]);
      }
      
      return dateObj.toLocaleDateString('en-ZA', formats.standard);
    },
    
    formatForInput: (date) => {
      if (!date) return '';
      
      const dateObj = date instanceof Date ? date : new Date(date);
      
      if (isNaN(dateObj.getTime())) return '';
      
      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');
      
      return `${year}-${month}-${day}`;
    },
    
    parse: (dateString, format = 'YYYY-MM-DD') => {
      if (!dateString) return null;
      
      // Simple parsing for common formats
      if (format === 'YYYY-MM-DD') {
        const [year, month, day] = dateString.split('-').map(Number);
        return new Date(year, month - 1, day);
      }
      
      // Default to Date constructor
      return new Date(dateString);
    },
  },

  // Phone number formatting
  phone: {
    format: (phoneNumber, format = 'display') => {
      if (!phoneNumber) return '';
      
      const cleaned = phoneNumber.replace(/\D/g, '');
      
      if (format === 'international') {
        if (cleaned.startsWith('27')) {
          return `+27 ${cleaned.slice(2, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
        }
        if (cleaned.startsWith('0')) {
          return `+27 ${cleaned.slice(1, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
        }
      }
      
      if (format === 'display') {
        if (cleaned.startsWith('27')) {
          return `0${cleaned.slice(2, 4)} ${cleaned.slice(4, 7)} ${cleaned.slice(7)}`;
        }
        if (cleaned.length === 10 && cleaned.startsWith('0')) {
          return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
        }
      }
      
      if (format === 'e164') {
        if (cleaned.startsWith('27')) {
          return `+${cleaned}`;
        }
        if (cleaned.startsWith('0')) {
          return `+27${cleaned.slice(1)}`;
        }
        if (cleaned.length === 9) {
          return `+27${cleaned}`;
        }
      }
      
      return phoneNumber;
    },
    
    parse: (formattedPhone) => {
      // Extract only digits
      return formattedPhone.replace(/\D/g, '');
    },
  },

  // Name formatting
  name: {
    format: (name, format = 'title') => {
      if (!name) return '';
      
      switch (format) {
        case 'title':
          return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
        
        case 'initials':
          return name
            .split(' ')
            .map(word => word.charAt(0).toUpperCase())
            .join('');
        
        case 'first':
          return name.split(' ')[0];
        
        case 'last':
          const parts = name.split(' ');
          return parts[parts.length - 1];
        
        default:
          return name;
      }
    },
    
    abbreviate: (name, maxLength = 20) => {
      if (!name) return '';
      
      if (name.length <= maxLength) return name;
      
      const parts = name.split(' ');
      if (parts.length === 1) {
        return name.substring(0, maxLength - 3) + '...';
      }
      
      const first = parts[0];
      const last = parts[parts.length - 1];
      
      if (first.length + last.length + 1 <= maxLength) {
        return `${first} ${last}`;
      }
      
      return `${first.charAt(0)}. ${last}`;
    },
  },

  // Text formatting
  text: {
    truncate: (text, maxLength = 100, ellipsis = '...') => {
      if (!text) return '';
      if (text.length <= maxLength) return text;
      
      return text.substring(0, maxLength - ellipsis.length) + ellipsis;
    },
    
    excerpt: (text, maxLength = 150) => {
      if (!text) return '';
      if (text.length <= maxLength) return text;
      
      // Try to cut at sentence end
      const excerpt = text.substring(0, maxLength);
      const lastPeriod = excerpt.lastIndexOf('. ');
      const lastQuestion = excerpt.lastIndexOf('? ');
      const lastExclamation = excerpt.lastIndexOf('! ');
      
      const cutIndex = Math.max(lastPeriod, lastQuestion, lastExclamation);
      
      if (cutIndex > maxLength * 0.5) {
        return excerpt.substring(0, cutIndex + 1);
      }
      
      return excerpt + '...';
    },
    
    slugify: (text) => {
      return text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim();
    },
    
    capitalizeSentence: (text) => {
      if (!text) return '';
      
      return text
        .split('. ')
        .map(sentence => {
          if (!sentence) return '';
          return sentence.charAt(0).toUpperCase() + sentence.slice(1);
        })
        .join('. ');
    },
  },

  // Number formatting
  number: {
    format: (number, options = {}) => {
      const {
        minimumFractionDigits = 0,
        maximumFractionDigits = 2,
        useGrouping = true,
      } = options;
      
      if (isNaN(number)) number = 0;
      
      return new Intl.NumberFormat('en-ZA', {
        minimumFractionDigits,
        maximumFractionDigits,
        useGrouping,
      }).format(number);
    },
    
    formatPercent: (number, decimals = 1) => {
      if (isNaN(number)) number = 0;
      
      return `${number.toFixed(decimals)}%`;
    },
    
    formatCompact: (number) => {
      if (isNaN(number)) number = 0;
      
      if (number >= 1000000) {
        return `${(number / 1000000).toFixed(1)}M`;
      } else if (number >= 1000) {
        return `${(number / 1000).toFixed(1)}K`;
      }
      
      return formatters.number.format(number, { maximumFractionDigits: 0 });
    },
  },

  // Order formatting
  order: {
    formatStatus: (status) => {
      const statusMap = {
        [ORDER_STATUS.PENDING]: 'Pending',
        [ORDER_STATUS.PICKING]: 'Being Prepared',
        [ORDER_STATUS.PICKED_UP]: 'Ready for Delivery',
        [ORDER_STATUS.EN_ROUTE]: 'On the Way',
        [ORDER_STATUS.DELIVERED]: 'Delivered',
        [ORDER_STATUS.CANCELLED]: 'Cancelled',
      };
      
      return statusMap[status] || status;
    },
    
    formatType: (type) => {
      const typeMap = {
        customer_order: 'Customer Order',
        shop_request: 'Shop Dispatch',
      };
      
      return typeMap[type] || type;
    },
    
    formatOrderNumber: (orderId) => {
      // Extract numeric part or use last 6 characters
      const match = orderId.match(/\d+/);
      if (match) {
        return `#${match[0].slice(-6)}`;
      }
      return `#${orderId.slice(-6)}`;
    },
  },

  // Address formatting
  address: {
    format: (address, format = 'multi-line') => {
      if (!address) return '';
      
      if (typeof address === 'string') {
        if (format === 'single-line') {
          return address.replace(/\n/g, ', ');
        }
        return address;
      }
      
      // Assume address is an object
      const parts = [];
      
      if (address.street) parts.push(address.street);
      if (address.suburb) parts.push(address.suburb);
      if (address.city) parts.push(address.city);
      if (address.province) parts.push(address.province);
      if (address.postalCode) parts.push(address.postalCode);
      
      if (format === 'single-line') {
        return parts.join(', ');
      }
      
      return parts.join('\n');
    },
    
    parseGoogleAddress: (googleAddress) => {
      // Parse Google Places address components
      const address = {};
      
      googleAddress.address_components?.forEach(component => {
        const type = component.types[0];
        
        switch (type) {
          case 'street_number':
            address.streetNumber = component.long_name;
            break;
          case 'route':
            address.street = component.long_name;
            break;
          case 'sublocality':
          case 'locality':
            address.suburb = component.long_name;
            break;
          case 'administrative_area_level_2':
            address.city = component.long_name;
            break;
          case 'administrative_area_level_1':
            address.province = component.long_name;
            break;
          case 'country':
            address.country = component.long_name;
            break;
          case 'postal_code':
            address.postalCode = component.long_name;
            break;
        }
      });
      
      if (address.streetNumber && address.street) {
        address.street = `${address.streetNumber} ${address.street}`;
      }
      
      return address;
    },
  },

  // File size formatting
  fileSize: {
    format: (bytes) => {
      if (bytes === 0) return '0 Bytes';
      
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      
      return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
    },
    
    parse: (formattedSize) => {
      const match = formattedSize.match(/^(\d+(?:\.\d+)?)\s*([KMGTP]?B)/i);
      if (!match) return 0;
      
      const [, value, unit] = match;
      const numValue = parseFloat(value);
      
      const units = {
        B: 1,
        KB: 1024,
        MB: 1024 * 1024,
        GB: 1024 * 1024 * 1024,
        TB: 1024 * 1024 * 1024 * 1024,
      };
      
      return numValue * (units[unit.toUpperCase()] || 1);
    },
  },

  // Rating formatting
  rating: {
    format: (rating, max = 5) => {
      if (isNaN(rating)) rating = 0;
      
      // Round to nearest 0.5
      const rounded = Math.round(rating * 2) / 2;
      
      // Create star representation
      const fullStars = Math.floor(rounded);
      const halfStar = rounded % 1 >= 0.5;
      const emptyStars = max - fullStars - (halfStar ? 1 : 0);
      
      return {
        value: rating,
        rounded,
        stars: {
          full: fullStars,
          half: halfStar ? 1 : 0,
          empty: emptyStars,
        },
        display: rating.toFixed(1),
      };
    },
    
    formatText: (rating, reviewsCount) => {
      if (isNaN(rating)) rating = 0;
      
      const formatted = rating.toFixed(1);
      
      if (reviewsCount) {
        return `${formatted} (${reviewsCount} review${reviewsCount !== 1 ? 's' : ''})`;
      }
      
      return formatted;
    },
  },

  // URL formatting
  url: {
    format: (url, options = {}) => {
      if (!url) return '';
      
      const { protocol = true } = options;
      
      if (!protocol && !url.startsWith('http')) {
        return `https://${url}`;
      }
      
      return url;
    },
    
    parseDomain: (url) => {
      try {
        const urlObj = new URL(url.startsWith('http') ? url : `https://${url}`);
        return urlObj.hostname.replace('www.', '');
      } catch {
        return url;
      }
    },
  },

  // Social media formatting
  social: {
    formatHandle: (handle, platform) => {
      if (!handle) return '';
      
      switch (platform) {
        case 'twitter':
        case 'x':
          return handle.startsWith('@') ? handle : `@${handle}`;
        
        case 'instagram':
        case 'tiktok':
          return handle.startsWith('@') ? handle : `@${handle}`;
        
        case 'facebook':
          return handle.startsWith('/') ? handle : `/${handle}`;
        
        default:
          return handle;
      }
    },
    
    formatUrl: (handle, platform) => {
      if (!handle) return '';
      
      const cleanHandle = handle.replace(/^[@/]/, '');
      
      switch (platform) {
        case 'twitter':
        case 'x':
          return `https://twitter.com/${cleanHandle}`;
        
        case 'instagram':
          return `https://instagram.com/${cleanHandle}`;
        
        case 'facebook':
          return `https://facebook.com/${cleanHandle}`;
        
        case 'tiktok':
          return `https://tiktok.com/@${cleanHandle}`;
        
        case 'whatsapp':
          return `https://wa.me/${cleanHandle}`;
        
        default:
          return handle;
      }
    },
  },
};