import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Smartphone } from 'lucide-react-native';
import { useAuth } from '../../context/AuthContext';
import OTPEntry from 'react-native-otp-entry';

const VerificationScreen = ({ route, navigation }) => {
  const { phoneNumber, confirmation, userData, isLogin } = route.params;
  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const { verifyCode, completeRegistration } = useAuth();

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else {
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerify = async () => {
    if (code.length !== 6) {
      Alert.alert('Error', 'Please enter the 6-digit code');
      return;
    }

    try {
      setIsVerifying(true);
      
      if (isLogin) {
        await verifyCode(confirmation, code);
        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        });
      } else {
        await completeRegistration(confirmation, code, userData);
        navigation.reset({
          index: 0,
          routes: [{ name: 'Main' }],
        });
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Invalid verification code');
      setCode('');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (!canResend) return;

    try {
      // In production, you would call the resend method
      Alert.alert('Success', 'New code has been sent');
      setCountdown(60);
      setCanResend(false);
    } catch (error) {
      Alert.alert('Error', 'Failed to resend code');
    }
  };

  const formatPhoneNumber = (phone) => {
    // Format phone number for display
    return phone.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3');
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <View style={styles.iconBackground}>
            <Smartphone size={32} color="#3B82F6" />
          </View>
        </View>

        <Text style={styles.title}>Verify Identity</Text>
        <Text style={styles.subtitle}>
          We sent a 6-digit code to
        </Text>
        <Text style={styles.phoneNumber}>
          {formatPhoneNumber(phoneNumber.replace('+27', ''))}
        </Text>

        <View style={styles.otpContainer}>
          <OTPEntry
            numberOfDigits={6}
            onTextChange={(text) => setCode(text)}
            focusColor="#F97316"
            focusStickBlinkingDuration={500}
            theme={{
              containerStyle: styles.otpContainer,
              inputsContainerStyle: styles.otpInputsContainer,
              pinCodeContainerStyle: styles.otpInput,
              pinCodeTextStyle: styles.otpText,
              focusStickStyle: styles.focusStick,
              focusedPinCodeContainerStyle: styles.focusedOtpInput,
            }}
          />
        </View>

        <TouchableOpacity
          style={[styles.button, isVerifying && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={isVerifying || code.length !== 6}
        >
          {isVerifying ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {isLogin ? 'Sign In' : 'Complete Registration'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.resendButton, !canResend && styles.resendDisabled]}
          onPress={handleResendCode}
          disabled={!canResend}
        >
          <Text style={[styles.resendText, canResend && styles.resendActive]}>
            {canResend ? 'Resend Code' : `Resend in ${countdown}s`}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Didn't receive the code? Check your SMS or try resending
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingVertical: 40,
    justifyContent: 'space-between',
  },
  content: {
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 32,
  },
  iconBackground: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 4,
  },
  phoneNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 48,
  },
  otpContainer: {
    width: '100%',
    marginBottom: 48,
  },
  otpInputsContainer: {
    justifyContent: 'space-between',
  },
  otpInput: {
    width: 54,
    height: 64,
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    borderWidth: 0,
  },
  focusedOtpInput: {
    borderWidth: 2,
    borderColor: '#F97316',
    backgroundColor: '#FFFFFF',
  },
  otpText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#111827',
  },
  focusStick: {
    backgroundColor: '#F97316',
  },
  button: {
    width: '100%',
    backgroundColor: '#F97316',
    borderRadius: 24,
    paddingVertical: 20,
    alignItems: 'center',
    marginBottom: 24,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  resendButton: {
    padding: 12,
  },
  resendDisabled: {
    opacity: 0.5,
  },
  resendText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#6B7280',
    textTransform: 'uppercase',
  },
  resendActive: {
    color: '#F97316',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default VerificationScreen;