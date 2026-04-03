import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput } from 'react-native-paper';
import * as ImagePicker from 'expo-image-picker';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing } from '@/styles';
import type { GroupStackParamList } from '@/navigation/types';
import { useGroupStore } from '@/stores/groupStore';
import { useAuthStore } from '@/stores/authStore';
import { uploadImage } from '@/services/firebase/storage';

type NavigationProp = NativeStackNavigationProp<GroupStackParamList, 'CreateGroup'>;

export default function CreateGroupScreen() {
  const navigation = useNavigation<NavigationProp>();
  const { createGroup } = useGroupStore();
  const { user } = useAuthStore();

  const [groupName, setGroupName] = useState('');
  const [coverPhotoUri, setCoverPhotoUri] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const pickCoverPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission needed',
        'Please allow access to your photo library to select a cover photo.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setCoverPhotoUri(result.assets[0].uri);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || !user) return;

    setIsCreating(true);
    try {
      // Generate a temporary group ID for the storage path
      const tempId = Date.now().toString(36) + Math.random().toString(36).substring(2, 8);

      let coverPhotoURL: string | null = null;
      if (coverPhotoUri) {
        coverPhotoURL = await uploadImage(`groups/${tempId}/cover.jpg`, coverPhotoUri);
      }

      const creatorProfile = {
        displayName: user.displayName,
        photoURL: user.photoURL,
        upiId: user.upiId,
      };

      const groupId = await createGroup(user.uid, creatorProfile, groupName.trim(), coverPhotoURL);

      navigation.replace('AddMembers', { groupId });
    } catch (error) {
      Alert.alert('Error', 'Failed to create group. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Cover Photo Picker */}
          <Pressable
            style={styles.coverPhotoPicker}
            onPress={pickCoverPhoto}
            accessibilityRole="button"
            accessibilityLabel="Add cover photo"
            accessibilityHint="Opens photo library to select a cover photo for the group"
          >
            {coverPhotoUri ? (
              <Image source={{ uri: coverPhotoUri }} style={styles.coverPhotoImage} />
            ) : (
              <View style={styles.coverPhotoPlaceholder}>
                <Ionicons name="camera-outline" size={32} color={colors.textTertiary} />
                <Text style={styles.coverPhotoText}>Add cover photo</Text>
              </View>
            )}
          </Pressable>

          {/* Group Name Input */}
          <View style={styles.inputSection}>
            <TextInput
              label="Group name"
              mode="outlined"
              value={groupName}
              onChangeText={setGroupName}
              placeholder="e.g. Weekend Trip, Roommates"
              maxLength={50}
              outlineColor={colors.border}
              activeOutlineColor={colors.primary}
              textColor={colors.textPrimary}
              style={styles.textInput}
              accessibilityLabel="Group name"
              accessibilityHint="Enter a name for your new group"
            />
          </View>
        </ScrollView>

        {/* Create Button */}
        <View style={styles.bottomSection}>
          <Button
            mode="contained"
            onPress={handleCreateGroup}
            disabled={!groupName.trim() || isCreating}
            loading={isCreating}
            buttonColor={colors.primary}
            textColor={colors.textInverse}
            contentStyle={styles.buttonContent}
            labelStyle={styles.buttonLabel}
            style={styles.createButton}
            accessibilityLabel={isCreating ? 'Creating group' : 'Create group'}
            accessibilityHint="Creates the group and proceeds to add members"
            accessibilityState={{ disabled: !groupName.trim() || isCreating }}
          >
            {isCreating ? 'Creating...' : 'Create Group'}
          </Button>
        </View>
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
  scrollContent: {
    padding: spacing.lg,
  },
  coverPhotoPicker: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surfaceVariant,
    marginBottom: spacing.lg,
  },
  coverPhotoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  coverPhotoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderRadius: 12,
  },
  coverPhotoText: {
    marginTop: spacing.sm,
    fontSize: 14,
    color: colors.textTertiary,
  },
  inputSection: {
    marginBottom: spacing.lg,
  },
  textInput: {
    backgroundColor: colors.surface,
  },
  bottomSection: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  createButton: {
    borderRadius: 12,
  },
  buttonContent: {
    height: 50,
  },
  buttonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
