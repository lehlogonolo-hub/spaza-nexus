import { useState, useEffect } from 'react';
import { firestore } from '../config/firebase';

export const useFirestore = (collection, queryOptions = {}) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  const buildQuery = () => {
    let query = firestore().collection(collection);

    // Apply where clauses
    if (queryOptions.where) {
      queryOptions.where.forEach(condition => {
        query = query.where(condition.field, condition.operator, condition.value);
      });
    }

    // Apply order by
    if (queryOptions.orderBy) {
      queryOptions.orderBy.forEach(order => {
        query = query.orderBy(order.field, order.direction || 'asc');
      });
    }

    // Apply limit
    if (queryOptions.limit) {
      query = query.limit(queryOptions.limit);
    }

    // Apply start after for pagination
    if (queryOptions.startAfter && lastDoc) {
      query = query.startAfter(lastDoc);
    }

    return query;
  };

  const fetchData = async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setLastDoc(null);
        setHasMore(true);
      }

      const query = buildQuery();
      const snapshot = await query.get();

      if (snapshot.empty) {
        if (reset) {
          setData([]);
        }
        setHasMore(false);
        return;
      }

      const newData = [];
      snapshot.forEach(doc => {
        newData.push({
          id: doc.id,
          ...doc.data(),
        });
      });

      // Update last document for pagination
      const lastVisible = snapshot.docs[snapshot.docs.length - 1];
      setLastDoc(lastVisible);

      // Check if there are more documents
      if (snapshot.size < (queryOptions.limit || 10)) {
        setHasMore(false);
      }

      if (reset) {
        setData(newData);
      } else {
        setData(prev => [...prev, ...newData]);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (!loading && hasMore) {
      fetchData();
    }
  };

  const refresh = () => {
    fetchData(true);
  };

  const getDocument = async (docId) => {
    try {
      const doc = await firestore()
        .collection(collection)
        .doc(docId)
        .get();

      if (doc.exists) {
        return {
          id: doc.id,
          ...doc.data(),
        };
      }
      return null;
    } catch (err) {
      console.error('Error getting document:', err);
      setError(err.message);
      throw err;
    }
  };

  const addDocument = async (documentData) => {
    try {
      const docRef = firestore().collection(collection).doc();
      await docRef.set({
        ...documentData,
        createdAt: firestore.FieldValue.serverTimestamp(),
        updatedAt: firestore.FieldValue.serverTimestamp(),
      });
      
      const newDoc = await docRef.get();
      return {
        id: newDoc.id,
        ...newDoc.data(),
      };
    } catch (err) {
      console.error('Error adding document:', err);
      setError(err.message);
      throw err;
    }
  };

  const updateDocument = async (docId, updates) => {
    try {
      await firestore()
        .collection(collection)
        .doc(docId)
        .update({
          ...updates,
          updatedAt: firestore.FieldValue.serverTimestamp(),
        });
      
      // Refresh the data
      refresh();
    } catch (err) {
      console.error('Error updating document:', err);
      setError(err.message);
      throw err;
    }
  };

  const deleteDocument = async (docId) => {
    try {
      await firestore()
        .collection(collection)
        .doc(docId)
        .delete();
      
      // Remove from local state
      setData(prev => prev.filter(item => item.id !== docId));
    } catch (err) {
      console.error('Error deleting document:', err);
      setError(err.message);
      throw err;
    }
  };

  const subscribeToChanges = (onSnapshotCallback) => {
    const query = buildQuery();
    
    return query.onSnapshot(
      (snapshot) => {
        const updatedData = [];
        snapshot.forEach(doc => {
          updatedData.push({
            id: doc.id,
            ...doc.data(),
          });
        });
        
        setData(updatedData);
        setLoading(false);
        
        if (onSnapshotCallback) {
          onSnapshotCallback(updatedData);
        }
      },
      (err) => {
        console.error('Error in snapshot:', err);
        setError(err.message);
        setLoading(false);
      }
    );
  };

  // Initial fetch
  useEffect(() => {
    if (!collection) return;
    
    const unsubscribe = subscribeToChanges();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [collection, JSON.stringify(queryOptions)]);

  return {
    data,
    loading,
    error,
    hasMore,
    loadMore,
    refresh,
    getDocument,
    addDocument,
    updateDocument,
    deleteDocument,
    subscribeToChanges,
  };
};

// Specialized hooks for common collections
export const useProducts = (filters = {}) => {
  const queryOptions = {
    where: [],
    orderBy: [{ field: 'createdAt', direction: 'desc' }],
    limit: 20,
  };

  if (filters.category) {
    queryOptions.where.push({
      field: 'category',
      operator: '==',
      value: filters.category,
    });
  }

  if (filters.shopId) {
    queryOptions.where.push({
      field: 'shopId',
      operator: '==',
      value: filters.shopId,
    });
  }

  if (filters.minPrice !== undefined) {
    queryOptions.where.push({
      field: 'price',
      operator: '>=',
      value: filters.minPrice,
    });
  }

  if (filters.maxPrice !== undefined) {
    queryOptions.where.push({
      field: 'price',
      operator: '<=',
      value: filters.maxPrice,
    });
  }

  return useFirestore('products', queryOptions);
};

export const useOrders = (userId, role) => {
  const queryOptions = {
    orderBy: [{ field: 'createdAt', direction: 'desc' }],
    limit: 20,
  };

  if (userId && role) {
    if (role === 'customer') {
      queryOptions.where = [{
        field: 'customerId',
        operator: '==',
        value: userId,
      }];
    } else if (role === 'shop_owner') {
      queryOptions.where = [{
        field: 'shopIds',
        operator: 'array-contains',
        value: userId,
      }];
    } else if (role === 'courier') {
      queryOptions.where = [{
        field: 'courierId',
        operator: '==',
        value: userId,
      }];
    }
  }

  return useFirestore('orders', queryOptions);
};

export const useUserProducts = (userId) => {
  return useProducts({ shopId: userId });
};

export const useCommunityNotices = () => {
  const queryOptions = {
    orderBy: [{ field: 'createdAt', direction: 'desc' }],
    limit: 50,
  };

  return useFirestore('notices', queryOptions);
};

export const useShops = () => {
  const queryOptions = {
    orderBy: [{ field: 'name', direction: 'asc' }],
  };

  return useFirestore('shops', queryOptions);
};