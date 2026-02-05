export const ROLES = {
  CUSTOMER: 'customer',
  SHOP_OWNER: 'shop_owner',
  COURIER: 'courier',
};

export const ORDER_STATUS = {
  PENDING: 'pending',
  PICKING: 'picking',
  PICKED_UP: 'picked up',
  EN_ROUTE: 'en route',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const PRODUCT_CATEGORIES = [
  'Bakery',
  'Dairy',
  'Staples',
  'Toiletries',
  'Spices',
  'Beverages',
  'Snacks',
  'Fruits & Vegetables',
  'Meat & Poultry',
  'Frozen Foods',
  'Household',
  'Baby Care',
  'Personal Care',
  'Electronics',
  'Other',
];

export const DELIVERY_TYPES = {
  CUSTOMER_ORDER: 'customer_order',
  SHOP_REQUEST: 'shop_request',
};

export const NOTICE_TYPES = {
  ANNOUNCEMENT: 'announcement',
  JOB: 'job',
  AD: 'ad',
};

export const VEHICLE_TYPES = [
  { id: 'bike', label: 'Bicycle', icon: 'bike' },
  { id: 'scooter', label: 'Scooter', icon: 'scooter' },
  { id: 'car', label: 'Car', icon: 'car' },
  { id: 'foot', label: 'On Foot', icon: 'walk' },
  { id: 'motorcycle', label: 'Motorcycle', icon: 'motorcycle' },
];

export const PAYMENT_METHODS = [
  { id: 'cash', label: 'Cash on Delivery', icon: 'cash' },
  { id: 'card', label: 'Card Payment', icon: 'card' },
  { id: 'mobile', label: 'Mobile Money', icon: 'mobile' },
  { id: 'bank', label: 'Bank Transfer', icon: 'bank' },
];

export const CURRENCY = {
  SYMBOL: 'R',
  NAME: 'South African Rand',
  CODE: 'ZAR',
};

export const SHIPPING_FEE = 25.00;
export const MINIMUM_ORDER_AMOUNT = 50.00;

export const DEMO_CREDENTIALS = {
  CUSTOMER: {
    phone: '0711111111',
    name: 'Demo Customer',
  },
  SHOP_OWNER: {
    phone: '0722222222',
    name: 'Demo Shop Owner',
    shopName: "Demo's Spaza Shop",
  },
  COURIER: {
    phone: '0733333333',
    name: 'Demo Courier',
    vehicleType: 'bike',
  },
};

export const API_ENDPOINTS = {
  BASE_URL: 'https://api.spaza-nexus.com/v1',
  PRODUCTS: '/products',
  ORDERS: '/orders',
  SHOPS: '/shops',
  USERS: '/users',
  NOTICES: '/notices',
  PREDICTIONS: '/predictions',
  ANALYTICS: '/analytics',
};

export const STORAGE_KEYS = {
  USER_DATA: '@spaza_nexus_user',
  CART_ITEMS: '@spaza_nexus_cart',
  RECENT_SEARCHES: '@spaza_nexus_searches',
  FAVORITE_PRODUCTS: '@spaza_nexus_favorites',
  NOTIFICATIONS: '@spaza_nexus_notifications',
  SETTINGS: '@spaza_nexus_settings',
};

export const MOCK_DATA = {
  SHOPS: [
    {
      id: 's1',
      name: "Mam's Spaza",
      owner: "Mama Joyce",
      rating: 4.8,
      location: "Block A, Soweto",
      specialties: ["Fresh Bread", "Milk"],
      latitude: -26.2485,
      longitude: 27.8540,
      distance: 0.5,
    },
    {
      id: 's2',
      name: "Zola Corner Shop",
      owner: "Mr. Zola",
      rating: 4.5,
      location: "Block B, Soweto",
      specialties: ["Maize Meal", "Spices"],
      latitude: -26.2490,
      longitude: 27.8535,
      distance: 0.8,
    },
    {
      id: 's3',
      name: "Alex's Hub",
      owner: "Alex Kumalo",
      rating: 4.2,
      location: "Block A, Soweto",
      specialties: ["Airtime", "Electricity"],
      latitude: -26.2478,
      longitude: 27.8538,
      distance: 0.3,
    },
  ],
  PRODUCTS: [
    {
      id: 'p1',
      name: 'White Bread',
      price: 18.50,
      category: 'Bakery',
      shopId: 's1',
      shopName: "Mam's Spaza",
      contactPerson: "Mama Joyce",
      shopPhone: "0712223334",
      stock: 12,
      image: 'https://picsum.photos/seed/bread/400/400',
      rating: 4.8,
      description: 'Freshly baked white bread, perfect for sandwiches and toast.',
    },
    {
      id: 'p2',
      name: 'Fresh Milk 2L',
      price: 32.00,
      category: 'Dairy',
      shopId: 's1',
      shopName: "Mam's Spaza",
      contactPerson: "Mama Joyce",
      shopPhone: "0712223334",
      stock: 8,
      image: 'https://picsum.photos/seed/milk/400/400',
      rating: 4.7,
      description: 'Full cream fresh milk, pasteurized and homogenized.',
    },
    {
      id: 'p3',
      name: 'Maize Meal 5kg',
      price: 75.00,
      category: 'Staples',
      shopId: 's2',
      shopName: 'Zola Corner Shop',
      contactPerson: "Mr. Zola",
      shopPhone: "0715556667",
      stock: 20,
      image: 'https://picsum.photos/seed/maize/400/400',
      rating: 4.5,
      description: 'Premium quality maize meal for pap and porridge.',
    },
    {
      id: 'p4',
      name: 'Piri Piri Spice',
      price: 12.00,
      category: 'Spices',
      shopId: 's2',
      shopName: 'Zola Corner Shop',
      contactPerson: "Mr. Zola",
      shopPhone: "0715556667",
      stock: 5,
      image: 'https://picsum.photos/seed/spice/400/400',
      rating: 4.6,
      description: 'Hot and spicy piri piri seasoning for chicken and meats.',
    },
  ],
};