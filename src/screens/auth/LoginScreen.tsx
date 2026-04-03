import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput, Divider } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '@/navigation/types';
import { colors, spacing } from '@/styles';
import { isValidPhoneNumber, normalizePhoneNumber } from '@/utils/validators';

type LoginNav = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export default function LoginScreen() {
  const navigation = useNavigation<LoginNav>();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [isLoadingPhone, setIsLoadingPhone] = useState(false);

  const handleGoogleSignIn = async () => {
    setIsLoadingGoogle(true);
    try {
      // TODO: Integrate @react-native-google-signin/google-signin
      // const { idToken } = await GoogleSignin.signIn();
      // await signInWithGoogle(idToken);
      Alert.alert(
        'Google Sign-In',
        'Requires a development build with native modules. Set up google-services.json and build with EAS first.',
      );
    } catch {
      Alert.alert('Error', 'Google Sign-In failed. Please try again.');
    } finally {
      setIsLoadingGoogle(false);
    }
  };

  const handleSendOtp = async () => {
    if (!isValidPhoneNumber(phoneNumber)) {
      Alert.alert('Invalid Number', 'Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsLoadingPhone(true);
    try {
      const normalized = normalizePhoneNumber(phoneNumber);
      // TODO: Phone auth requires reCAPTCHA verifier in production
      navigation.navigate('Otp', {
        phoneNumber: normalized,
        verificationId: 'placeholder',
      });
    } catch {
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoadingPhone(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
      >
        {/* Branding */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>S</Text>
          </View>
          <Text style={styles.appName}>SplitSmart</Text>
          <Text style={styles.tagline}>Split bills the smart way</Text>
        </View>

        {/* Auth Options */}
        <View style={styles.authContainer}>
          <Button
            mode="outlined"
            onPress={handleGoogleSignIn}
            loading={isLoadingGoogle}
            disabled={isLoadingGoogle || isLoadingPhone}
            style={styles.googleButton}
            labelStyle={styles.googleButtonLabel}
            icon="google"
            contentStyle={styles.buttonContent}
            accessibilityLabel="Sign in with Google"
          >
            Sign in with Google
          </Button>

          <View style={styles.dividerRow}>
            <Divider style={styles.dividerLine} />
            <Text style={styles.dividerText}>or sign in with phone</Text>
            <Divider style={styles.dividerLine} />
          </View>

          <View style={styles.phoneRow}>
            <View style={styles.countryCode} accessibilityLabel="Country code India +91">
              <Text style={styles.countryCodeText}>+91</Text>
            </View>
            <TextInput
              mode="outlined"
              placeholder="Mobile number"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              keyboardType="phone-pad"
              maxLength={10}
              style={styles.phoneInput}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
              disabled={isLoadingGoogle || isLoadingPhone}
              accessibilityLabel="10-digit Indian mobile number"
            />
          </View>

          <Button
            mode="contained"
            onPress={handleSendOtp}
            loading={isLoadingPhone}
            disabled={isLoadingGoogle || isLoadingPhone || phoneNumber.length < 10}
            style={styles.otpButton}
            labelStyle={styles.otpButtonLabel}
            buttonColor={colors.primary}
            contentStyle={styles.buttonContent}
          >
            Send OTP
          </Button>
        </View>

        <Text style={styles.footer}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  logoContainer: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  logoText: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.textInverse,
  },
  appName: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  tagline: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  authContainer: {
    gap: spacing.md,
  },
  googleButton: {
    borderColor: colors.border,
    borderRadius: 12,
  },
  googleButtonLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  buttonContent: {
    height: 52,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.sm,
  },
  dividerLine: {
    flex: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    marginHorizontal: spacing.md,
    fontSize: 14,
    color: colors.textSecondary,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  countryCode: {
    height: 52,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceVariant,
  },
  countryCodeText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  phoneInput: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  otpButton: {
    borderRadius: 12,
  },
  otpButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textInverse,
  },
  footer: {
    textAlign: 'center',
    fontSize: 12,
    color: colors.textTertiary,
    marginTop: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
});
