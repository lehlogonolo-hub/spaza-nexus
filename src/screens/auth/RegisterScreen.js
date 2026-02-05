import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { User, Store, Bike, ArrowLeft, Phone, ChevronRight } from 'lucide-react-native';
import { Picker } from '@react-native-picker/picker';

const RegisterScreen = ({ navigation }) => {
  const [step, setStep] = useState('role');
  const [role, setRole] = useState('');
  const [userData, setUserData] = useState({
    name: '',
    phone: '',
    shopName: '',
    vehicleType: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const { registerUser } = useAuth();

  const roles = [
    { id: 'customer', label: 'I want to Buy', icon: User, color: '#F97316' },
    { id: 'shop_owner', label: 'I am a Seller', icon: Store, color: '#3B82F6' },
    { id: 'courier', label: 'I am a Courier', icon: Bike, color: '#10B981' },
  ];

  const handleRoleSelect = (selectedRole) => {
    setRole(selectedRole);
    setStep('details');
  };

  const handleNext = async () => {
    if (step === 'role') return;

    if (!userData.name || !userData.phone || userData.phone.length < 10) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (role === 'shop_owner' && !userData.shopName) {
      Alert.alert('Error', 'Please enter your shop name');
      return;
    }

    if (role === 'courier' && !userData.vehicleType) {
      Alert.alert('Error', 'Please select your vehicle type');
      return;
    }

    try {
      setIsLoading(true);
      
      const userProfile = {
        name: userData.name,
        role,
        shopName: userData.shopName,
        vehicleType: userData.vehicleType,
      };

      const result = await registerUser(userProfile, userData.phone);
      
      navigation.navigate('Verification', {
        phoneNumber: userData.phone,
        confirmation: result.confirmation,
        userData: result.userData,
        isLogin: false,
      });
    } catch (error) {
      Alert.alert('Error', error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const renderRoleSelection = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Who are you?</Text>
      <Text style={styles.stepSubtitle}>Choose your role in the ecosystem</Text>
      
      <View style={styles.rolesContainer}>
        {roles.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.roleCard,
              role === item.id && styles.roleCardSelected,
            ]}
            onPress={() => handleRoleSelect(item.id)}
          >
            <View
              style={[
                styles.roleIcon,
                { backgroundColor: role === item.id ? item.color : '#F3F4F6' },
              ]}
            >
              <item.icon
                size={24}
                color={role === item.id ? '#FFFFFF' : '#9CA3AF'}
              />
            </View>
            <Text
              style={[
                styles.roleLabel,
                role === item.id && styles.roleLabelSelected,
              ]}
            >
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderDetailsForm = () => (
    <View style={styles.stepContainer}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => setStep('role')}
      >
        <ArrowLeft size={24} color="#6B7280" />
      </TouchableOpacity>

      <Text style={styles.stepTitle}>Create Profile</Text>
      <Text style={styles.stepSubtitle}>Almost there! Tell us about yourself</Text>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. John Doe"
            value={userData.name}
            onChangeText={(text) => setUserData({ ...userData, name: text })}
            placeholderTextColor="#9CA3AF"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Phone Number</Text>
          <View style={styles.phoneInputContainer}>
            <Phone size={20} color="#9CA3AF" style={styles.inputIcon} />
            <TextInput
              style={[styles.input, styles.phoneInput]}
              placeholder="071 234 5678"
              value={userData.phone}
              onChangeText={(text) => setUserData({ ...userData, phone: text })}
              keyboardType="phone-pad"
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>

        {role === 'shop_owner' && (
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Shop Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Lucky's Corner"
              value={userData.shopName}
              onChangeText={(text) => setUserData({ ...userData, shopName: text })}
              placeholderTextColor="#9CA3AF"
            />
          </View>
        )}

        {role === 'courier' && (
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Vehicle Type</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={userData.vehicleType}
                onValueChange={(value) =>
                  setUserData({ ...userData, vehicleType: value })
                }
                style={styles.picker}
              >
                <Picker.Item label="Select Vehicle" value="" />
                <Picker.Item label="Bicycle" value="bike" />
                <Picker.Item label="Scooter" value="scooter" />
                <Picker.Item label="On Foot" value="foot" />
                <Picker.Item label="Car" value="car" />
              </Picker>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleNext}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? 'Processing...' : 'Continue'}
          </Text>
          <ChevronRight size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {step === 'role' ? renderRoleSelection() : renderDetailsForm()}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  stepContainer: {
    flex: 1,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  stepTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 32,
  },
  rolesContainer: {
    gap: 16,
    marginTop: 16,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#F3F4F6',
    borderRadius: 24,
    padding: 24,
    gap: 16,
  },
  roleCardSelected: {
    backgroundColor: '#111827',
    borderColor: '#111827',
    transform: [{ scale: 1.02 }],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  roleIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  roleLabel: {
    fontSize: 20,
    fontWeight: '900',
    color: '#374151',
  },
  roleLabelSelected: {
    color: '#FFFFFF',
  },
  form: {
    flex: 1,
    marginTop: 16,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#9CA3AF',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  phoneInputContainer: {
    position: 'relative',
  },
  phoneInput: {
    paddingLeft: 48,
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: 16,
    zIndex: 1,
  },
  pickerContainer: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    overflow: 'hidden',
  },
  picker: {
    height: 56,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#111827',
    borderRadius: 24,
    paddingVertical: 20,
    gap: 12,
    marginTop: 'auto',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});

export default RegisterScreen;