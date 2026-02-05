import * as Location from 'expo-location';
import { Platform } from 'react-native';

export const locationService = {
  // Request location permissions
  async requestPermissions() {
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        if (Platform.OS === 'ios') {
          // On iOS, we can request again with better explanation
          const { status: newStatus } = await Location.requestForegroundPermissionsAsync();
          status = newStatus;
        }
        
        if (status !== 'granted') {
          throw new Error('Permission to access location was denied');
        }
      }
      
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      throw error;
    }
  },
  
  // Get current location
  async getCurrentLocation(options = {}) {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Location permission not granted');
      }
      
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        ...options,
      });
      
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        altitude: location.coords.altitude,
        speed: location.coords.speed,
        heading: location.coords.heading,
        timestamp: location.timestamp,
      };
    } catch (error) {
      console.error('Error getting current location:', error);
      throw error;
    }
  },
  
  // Get address from coordinates (reverse geocoding)
  async getAddressFromCoordinates(latitude, longitude) {
    try {
      const address = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      
      if (address.length > 0) {
        const firstAddress = address[0];
        return {
          street: firstAddress.street || '',
          city: firstAddress.city || '',
          region: firstAddress.region || '',
          country: firstAddress.country || '',
          postalCode: firstAddress.postalCode || '',
          name: firstAddress.name || '',
          formattedAddress: this.formatAddress(firstAddress),
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting address:', error);
      throw error;
    }
  },
  
  // Get coordinates from address (forward geocoding)
  async getCoordinatesFromAddress(address) {
    try {
      const coordinates = await Location.geocodeAsync(address);
      
      if (coordinates.length > 0) {
        const firstCoordinate = coordinates[0];
        return {
          latitude: firstCoordinate.latitude,
          longitude: firstCoordinate.longitude,
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting coordinates:', error);
      throw error;
    }
  },
  
  // Calculate distance between two coordinates (in kilometers)
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    
    return distance;
  },
  
  // Calculate estimated delivery time (in minutes)
  calculateDeliveryTime(distanceKm, trafficFactor = 1.2) {
    // Base speed: 20 km/h for bikes/scooters in urban areas
    const averageSpeed = 20; // km/h
    const baseTime = (distanceKm / averageSpeed) * 60; // minutes
    
    // Add traffic factor and pickup time
    const estimatedTime = baseTime * trafficFactor + 15; // +15 minutes for pickup
    
    return Math.ceil(estimatedTime);
  },
  
  // Watch location (for live tracking)
  async watchLocation(callback, options = {}) {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Location permission not granted');
      }
      
      return await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 10, // Update every 10 meters
          timeInterval: 5000, // Update every 5 seconds
          ...options,
        },
        (location) => {
          const position = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            accuracy: location.coords.accuracy,
            speed: location.coords.speed,
            heading: location.coords.heading,
            timestamp: location.timestamp,
          };
          
          callback(position);
        }
      );
    } catch (error) {
      console.error('Error watching location:', error);
      throw error;
    }
  },
  
  // Stop watching location
  async stopWatchingLocation(subscription) {
    try {
      if (subscription) {
        subscription.remove();
      }
      return true;
    } catch (error) {
      console.error('Error stopping location watch:', error);
      throw error;
    }
  },
  
  // Get nearby shops
  async getNearbyShops(currentLocation, radiusKm = 5) {
    try {
      // This would typically come from your backend
      // For now, we'll use mock data and filter by distance
      const mockShops = [
        {
          id: '1',
          name: "Mam's Spaza",
          location: { latitude: -26.2485, longitude: 27.8540 },
          distance: 0.5,
        },
        {
          id: '2',
          name: "Zola Corner Shop",
          location: { latitude: -26.2490, longitude: 27.8535 },
          distance: 0.8,
        },
        {
          id: '3',
          name: "Alex's Hub",
          location: { latitude: -26.2478, longitude: 27.8538 },
          distance: 0.3,
        },
      ];
      
      // Calculate actual distances
      const shopsWithDistance = mockShops.map(shop => {
        const distance = this.calculateDistance(
          currentLocation.latitude,
          currentLocation.longitude,
          shop.location.latitude,
          shop.location.longitude
        );
        
        return {
          ...shop,
          distance: parseFloat(distance.toFixed(1)),
        };
      });
      
      // Filter by radius and sort by distance
      return shopsWithDistance
        .filter(shop => shop.distance <= radiusKm)
        .sort((a, b) => a.distance - b.distance);
    } catch (error) {
      console.error('Error getting nearby shops:', error);
      throw error;
    }
  },
  
  // Get optimized delivery route
  async getOptimizedRoute(pickupLocations, dropoffLocation) {
    try {
      // This would integrate with a routing API like Google Maps or OSRM
      // For now, return a simple sorted route by distance
      
      const route = [...pickupLocations];
      
      // Sort pickup locations by distance from each other (simplified)
      route.sort((a, b) => {
        const distA = this.calculateDistance(
          a.latitude,
          a.longitude,
          dropoffLocation.latitude,
          dropoffLocation.longitude
        );
        const distB = this.calculateDistance(
          b.latitude,
          b.longitude,
          dropoffLocation.latitude,
          dropoffLocation.longitude
        );
        return distA - distB;
      });
      
      // Add dropoff location at the end
      route.push(dropoffLocation);
      
      // Calculate total distance
      let totalDistance = 0;
      for (let i = 0; i < route.length - 1; i++) {
        totalDistance += this.calculateDistance(
          route[i].latitude,
          route[i].longitude,
          route[i + 1].latitude,
          route[i + 1].longitude
        );
      }
      
      // Calculate estimated time
      const estimatedTime = this.calculateDeliveryTime(totalDistance);
      
      return {
        route,
        totalDistance: parseFloat(totalDistance.toFixed(2)),
        estimatedTime,
        waypoints: route.map((loc, index) => ({
          ...loc,
          isPickup: index < route.length - 1,
          isDropoff: index === route.length - 1,
        })),
      };
    } catch (error) {
      console.error('Error getting optimized route:', error);
      throw error;
    }
  },
  
  // Helper function to convert degrees to radians
  toRad(degrees) {
    return degrees * (Math.PI / 180);
  },
  
  // Format address object to string
  formatAddress(address) {
    const parts = [];
    
    if (address.street) parts.push(address.street);
    if (address.city) parts.push(address.city);
    if (address.region) parts.push(address.region);
    if (address.postalCode) parts.push(address.postalCode);
    if (address.country) parts.push(address.country);
    
    return parts.join(', ');
  },
  
  // Check if location services are enabled
  async checkLocationServices() {
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      return servicesEnabled;
    } catch (error) {
      console.error('Error checking location services:', error);
      return false;
    }
  },
  
  // Get last known position
  async getLastKnownPosition() {
    try {
      const lastPosition = await Location.getLastKnownPositionAsync();
      
      if (lastPosition) {
        return {
          latitude: lastPosition.coords.latitude,
          longitude: lastPosition.coords.longitude,
          accuracy: lastPosition.coords.accuracy,
          timestamp: lastPosition.timestamp,
        };
      }
      
      return null;
    } catch (error) {
      console.error('Error getting last known position:', error);
      throw error;
    }
  },
};