import { firestore, storage, COLLECTIONS, STORAGE_PATHS } from '../config/firebase';
import { API_ENDPOINTS } from '../config/constants';

export const productService = {
  // Get all products with filters
  async getProducts(filters = {}) {
    try {
      let query = firestore().collection(COLLECTIONS.PRODUCTS);
      
      // Apply filters
      if (filters.category) {
        query = query.where('category', '==', filters.category);
      }
      
      if (filters.shopId) {
        query = query.where('shopId', '==', filters.shopId);
      }
      
      if (filters.minPrice !== undefined) {
        query = query.where('price', '>=', filters.minPrice);
      }
      
      if (filters.maxPrice !== undefined) {
        query = query.where('price', '<=', filters.maxPrice);
      }
      
      // Apply sorting
      switch (filters.sortBy) {
        case 'price_low':
          query = query.orderBy('price', 'asc');
          break;
        case 'price_high':
          query = query.orderBy('price', 'desc');
          break;
        case 'newest':
          query = query.orderBy('createdAt', 'desc');
          break;
        case 'popular':
        default:
          query = query.orderBy('rating', 'desc');
          break;
      }
      
      // Apply pagination
      const limit = filters.limit || 20;
      const page = filters.page || 1;
      const offset = (page - 1) * limit;
      
      query = query.limit(limit);
      if (offset > 0) {
        // For pagination, you'd need to get last document from previous page
        // This is simplified - in production you'd implement proper pagination
      }
      
      const snapshot = await query.get();
      const products = [];
      
      snapshot.forEach((doc) => {
        products.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      // Get total count for pagination
      const countQuery = firestore().collection(COLLECTIONS.PRODUCTS);
      const countSnapshot = await countQuery.count().get();
      const total = countSnapshot.data().count;
      
      return {
        products,
        pagination: {
          page,
          limit,
          total,
          hasMore: page * limit < total,
        },
      };
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },
  
  // Get product by ID
  async getProductById(productId) {
    try {
      const doc = await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .get();
      
      if (doc.exists) {
        return {
          id: doc.id,
          ...doc.data(),
        };
      }
      throw new Error('Product not found');
    } catch (error) {
      console.error('Error fetching product:', error);
      throw error;
    }
  },
  
  // Create new product
  async createProduct(productData, imageFile = null) {
    try {
      let imageUrl = productData.image;
      
      // Upload image if provided
      if (imageFile) {
        const fileName = `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const reference = storage().ref(`${STORAGE_PATHS.PRODUCT_IMAGES}/${fileName}`);
        
        await reference.putFile(imageFile.uri);
        imageUrl = await reference.getDownloadURL();
      }
      
      const productRef = firestore().collection(COLLECTIONS.PRODUCTS).doc();
      
      const product = {
        id: productRef.id,
        ...productData,
        image: imageUrl,
        rating: 0,
        ratingCount: 0,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      };
      
      await productRef.set(product);
      return product;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  },
  
  // Update product
  async updateProduct(productId, updates, imageFile = null) {
    try {
      let imageUrl = updates.image;
      
      // Upload new image if provided
      if (imageFile) {
        const fileName = `product-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const reference = storage().ref(`${STORAGE_PATHS.PRODUCT_IMAGES}/${fileName}`);
        
        await reference.putFile(imageFile.uri);
        imageUrl = await reference.getDownloadURL();
        updates.image = imageUrl;
      }
      
      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .update({
          ...updates,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      // Return updated product
      return this.getProductById(productId);
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  },
  
  // Delete product
  async deleteProduct(productId) {
    try {
      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .delete();
      return true;
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  },
  
  // Update product stock
  async updateStock(productId, stock) {
    try {
      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .update({
          stock,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      return true;
    } catch (error) {
      console.error('Error updating stock:', error);
      throw error;
    }
  },
  
  // Rate product
  async rateProduct(productId, rating, userId, comment = '') {
    try {
      const productRef = firestore().collection(COLLECTIONS.PRODUCTS).doc(productId);
      const productDoc = await productRef.get();
      
      if (!productDoc.exists) {
        throw new Error('Product not found');
      }
      
      const product = productDoc.data();
      const currentRating = product.rating || 0;
      const currentCount = product.ratingCount || 0;
      
      // Calculate new average rating
      const newRating = ((currentRating * currentCount) + rating) / (currentCount + 1);
      
      // Update product rating
      await productRef.update({
        rating: newRating,
        ratingCount: currentCount + 1,
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      
      // Add review to product reviews subcollection
      await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .collection('reviews')
        .doc(userId)
        .set({
          userId,
          rating,
          comment,
          createdAt: firestore.FieldValue.serverTimestamp(),
        });
      
      return { rating: newRating, count: currentCount + 1 };
    } catch (error) {
      console.error('Error rating product:', error);
      throw error;
    }
  },
  
  // Get product reviews
  async getProductReviews(productId, limit = 10) {
    try {
      const snapshot = await firestore()
        .collection(COLLECTIONS.PRODUCTS)
        .doc(productId)
        .collection('reviews')
        .orderBy('createdAt', 'desc')
        .limit(limit)
        .get();
      
      const reviews = [];
      snapshot.forEach((doc) => {
        reviews.push({
          id: doc.id,
          ...doc.data(),
        });
      });
      
      return reviews;
    } catch (error) {
      console.error('Error fetching reviews:', error);
      throw error;
    }
  },
};