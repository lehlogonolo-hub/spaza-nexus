export const validators = {
  // Email validation
  isEmail: (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  },

  // Phone number validation (South African format)
  isPhoneNumber: (phone) => {
    // Accepts formats: 0712345678, +27712345678, 071 234 5678
    const re = /^(\+27|0)[1-9][0-9]{8}$/;
    const cleaned = phone.replace(/\s+/g, '');
    return re.test(cleaned);
  },

  // Format phone number to standard format
  formatPhoneNumber: (phone) => {
    if (!phone) return '';
    
    const cleaned = phone.replace(/\D/g, '');
    
    if (cleaned.startsWith('27')) {
      return `+${cleaned}`;
    } else if (cleaned.startsWith('0')) {
      return `+27${cleaned.slice(1)}`;
    } else if (cleaned.length === 9) {
      return `+27${cleaned}`;
    }
    
    return phone;
  },

  // Password validation
  isStrongPassword: (password) => {
    // At least 8 characters, 1 uppercase, 1 lowercase, 1 number
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d\w\W]{8,}$/;
    return re.test(password);
  },

  // Required field validation
  isRequired: (value) => {
    if (typeof value === 'string') {
      return value.trim().length > 0;
    }
    return value !== null && value !== undefined && value !== '';
  },

  // Minimum length validation
  minLength: (value, min) => {
    if (typeof value === 'string') {
      return value.length >= min;
    }
    return false;
  },

  // Maximum length validation
  maxLength: (value, max) => {
    if (typeof value === 'string') {
      return value.length <= max;
    }
    return false;
  },

  // Number validation
  isNumber: (value) => {
    return !isNaN(parseFloat(value)) && isFinite(value);
  },

  // Positive number validation
  isPositiveNumber: (value) => {
    const num = parseFloat(value);
    return !isNaN(num) && num > 0;
  },

  // Price validation
  isValidPrice: (price) => {
    const num = parseFloat(price);
    return !isNaN(num) && num >= 0;
  },

  // Stock validation
  isValidStock: (stock) => {
    const num = parseInt(stock, 10);
    return !isNaN(num) && num >= 0;
  },

  // URL validation
  isUrl: (url) => {
    try {
      new URL(url);
      return true;
    } catch (error) {
      return false;
    }
  },

  // ID number validation (South African)
  isValidSAID: (idNumber) => {
    if (!idNumber || idNumber.length !== 13) return false;
    
    // Luhn algorithm implementation for SA ID numbers
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      const digit = parseInt(idNumber.charAt(i), 10);
      if (i % 2 === 0) {
        sum += digit;
      } else {
        sum += (digit * 2) % 10 + Math.floor((digit * 2) / 10);
      }
    }
    
    const checkDigit = (10 - (sum % 10)) % 10;
    return checkDigit === parseInt(idNumber.charAt(12), 10);
  },

  // Date validation
  isDate: (date) => {
    return !isNaN(Date.parse(date));
  },

  // Future date validation
  isFutureDate: (date) => {
    const inputDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate > today;
  },

  // Past date validation
  isPastDate: (date) => {
    const inputDate = new Date(date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return inputDate < today;
  },

  // Age validation
  isOverAge: (birthDate, minAge) => {
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age >= minAge;
  },

  // Credit card validation (simplified)
  isValidCreditCard: (cardNumber) => {
    // Remove spaces and dashes
    const cleaned = cardNumber.replace(/\D/g, '');
    
    // Check length
    if (cleaned.length < 13 || cleaned.length > 19) return false;
    
    // Luhn algorithm
    let sum = 0;
    let shouldDouble = false;
    
    for (let i = cleaned.length - 1; i >= 0; i--) {
      let digit = parseInt(cleaned.charAt(i), 10);
      
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    
    return sum % 10 === 0;
  },

  // Validate product data
  validateProduct: (product) => {
    const errors = {};
    
    if (!validators.isRequired(product.name)) {
      errors.name = 'Product name is required';
    } else if (!validators.minLength(product.name, 2)) {
      errors.name = 'Product name must be at least 2 characters';
    }
    
    if (!validators.isRequired(product.price)) {
      errors.price = 'Price is required';
    } else if (!validators.isValidPrice(product.price)) {
      errors.price = 'Price must be a valid number';
    }
    
    if (!validators.isRequired(product.category)) {
      errors.category = 'Category is required';
    }
    
    if (!validators.isRequired(product.stock)) {
      errors.stock = 'Stock quantity is required';
    } else if (!validators.isValidStock(product.stock)) {
      errors.stock = 'Stock must be a valid number';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },

  // Validate user registration data
  validateRegistration: (userData) => {
    const errors = {};
    
    if (!validators.isRequired(userData.name)) {
      errors.name = 'Full name is required';
    } else if (!validators.minLength(userData.name, 2)) {
      errors.name = 'Name must be at least 2 characters';
    }
    
    if (!validators.isRequired(userData.phone)) {
      errors.phone = 'Phone number is required';
    } else if (!validators.isPhoneNumber(userData.phone)) {
      errors.phone = 'Please enter a valid South African phone number';
    }
    
    if (userData.role === 'shop_owner' && !validators.isRequired(userData.shopName)) {
      errors.shopName = 'Shop name is required';
    }
    
    if (userData.role === 'courier' && !validators.isRequired(userData.vehicleType)) {
      errors.vehicleType = 'Vehicle type is required';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },

  // Validate order data
  validateOrder: (orderData) => {
    const errors = {};
    
    if (!validators.isRequired(orderData.deliveryAddress)) {
      errors.deliveryAddress = 'Delivery address is required';
    }
    
    if (!validators.isRequired(orderData.customerPhone)) {
      errors.customerPhone = 'Contact number is required';
    } else if (!validators.isPhoneNumber(orderData.customerPhone)) {
      errors.customerPhone = 'Please enter a valid phone number';
    }
    
    if (!orderData.items || orderData.items.length === 0) {
      errors.items = 'At least one item is required';
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors,
    };
  },

  // Sanitize input
  sanitize: (input) => {
    if (typeof input !== 'string') return input;
    
    return input
      .replace(/[<>]/g, '') // Remove HTML tags
      .trim()
      .replace(/\s+/g, ' '); // Normalize whitespace
  },

  // Validate image URL
  isValidImageUrl: (url) => {
    if (!validators.isUrl(url)) return false;
    
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    return imageExtensions.some(ext => url.toLowerCase().includes(ext));
  },

  // Validate coordinates
  isValidCoordinates: (latitude, longitude) => {
    return (
      latitude >= -90 && latitude <= 90 &&
      longitude >= -180 && longitude <= 180
    );
  },

  // Generate validation error message
  getErrorMessage: (field, rule, additional = {}) => {
    const messages = {
      required: `${field} is required`,
      email: 'Please enter a valid email address',
      phone: 'Please enter a valid phone number',
      minLength: `${field} must be at least ${additional.min} characters`,
      maxLength: `${field} must be at most ${additional.max} characters`,
      number: `${field} must be a valid number`,
      positive: `${field} must be a positive number`,
      url: 'Please enter a valid URL',
      date: 'Please enter a valid date',
      futureDate: 'Date must be in the future',
      pastDate: 'Date must be in the past',
      age: `You must be at least ${additional.minAge} years old`,
      creditCard: 'Please enter a valid credit card number',
      idNumber: 'Please enter a valid South African ID number',
    };
    
    return messages[rule] || 'Invalid value';
  },
};