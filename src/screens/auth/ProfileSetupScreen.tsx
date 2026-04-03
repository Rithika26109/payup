import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '@/stores/authStore';
import { createUserProfile } from '@/services/firebase/firestore';
import { isValidUpiId, hashPhoneNumber } from '@/utils/validators';
import { colors, spacing } from '@/styles';

export default function ProfileSetupScreen() {
  const { firebaseUid, setUser } = useAuthStore();

  const [displayName, setDisplayName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [upiError, setUpiError] = useState('');

  const handlePickPhoto = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Please allow access to your photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    if (!displayName.trim()) {
      Alert.alert('Name required', 'Please enter your display name.');
      return;
    }

    if (upiId && !isValidUpiId(upiId)) {
      setUpiError('Invalid UPI ID format (e.g., name@okaxis)');
      return;
    }

    if (!firebaseUid) {
      Alert.alert('Error', 'Authentication error. Please sign in again.');
      return;
    }

    setIsSaving(true);
    try {
      // TODO: Upload photo to Firebase Storage and get URL
      const phoneHash = await hashPhoneNumber(firebaseUid);

      const user = await createUserProfile(firebaseUid, {
        displayName: displayName.trim(),
        email: null,
        phoneNumber: null,
        phoneHash,
        photoURL: null, // TODO: Upload and set photo URL
        upiId: upiId.trim() || null,
      });

      setUser(user);
      // Auth store change triggers RootNavigator → MainTabs
    } catch {
      Alert.alert('Error', 'Failed to save profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Set up your profile</Text>
          <Text style={styles.subtitle}>This helps your friends recognize you</Text>

          {/* Photo Picker */}
          <Pressable
            onPress={handlePickPhoto}
            style={styles.photoContainer}
            accessibilityRole="button"
            accessibilityLabel="Choose profile photo"
          >
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photo} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Text style={styles.photoPlaceholderText}>+</Text>
              </View>
            )}
            <Text style={styles.photoLabel}>Add photo</Text>
          </Pressable>

          {/* Name Input */}
          <TextInput
            mode="outlined"
            label="Display name"
            value={displayName}
            onChangeText={setDisplayName}
            style={styles.input}
            outlineColor={colors.border}
            activeOutlineColor={colors.primary}
            maxLength={30}
            accessibilityLabel="Display name"
          />

          {/* UPI ID Input */}
          <TextInput
            mode="outlined"
            label="UPI ID (optional)"
            value={upiId}
            onChangeText={(text) => {
              setUpiId(text);
              setUpiError('');
            }}
            placeholder="yourname@okaxis"
            style={styles.input}
            outlineColor={upiError ? colors.danger : colors.border}
            activeOutlineColor={colors.primary}
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="UPI ID, optional"
          />
          {upiError ? (
            <Text style={styles.errorText}>{upiError}</Text>
          ) : (
            <Text style={styles.helperText}>
              UPI ID helps friends pay you directly via GPay, PhonePe, etc.
            </Text>
          )}

          {/* Save Button */}
          <Button
            mode="contained"
            onPress={handleSave}
            loading={isSaving}
            disabled={isSaving || !displayName.trim()}
            style={styles.saveButton}
            buttonColor={colors.primary}
            contentStyle={styles.buttonContent}
          >
            Get Started
          </Button>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  photo: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: spacing.sm,
  },
  photoPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.surfaceVariant,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  photoPlaceholderText: {
    fontSize: 32,
    color: colors.textTertiary,
  },
  photoLabel: {
    fontSize: 14,
    color: colors.primary,
    fontWeight: '500',
  },
  input: {
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  helperText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.xs,
  },
  errorText: {
    fontSize: 12,
    color: colors.danger,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.xs,
  },
  saveButton: {
    borderRadius: 12,
    marginTop: spacing.md,
  },
  buttonContent: {
    height: 52,
  },
});
