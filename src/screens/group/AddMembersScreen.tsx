import React, { useState, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, TextInput } from 'react-native-paper';
import type { RouteProp } from '@react-navigation/native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import { colors, spacing } from '@/styles';
import type { GroupStackParamList } from '@/navigation/types';
import { useGroupStore } from '@/stores/groupStore';
import { useAuthStore } from '@/stores/authStore';
import { isValidPhoneNumber, hashPhoneNumber } from '@/utils/validators';
import { findUserByPhoneHash } from '@/services/firebase/firestore';
import type { User } from '@/types';
import { useInterstitialAd } from '@/components/ads';

type NavigationProp = NativeStackNavigationProp<GroupStackParamList, 'AddMembers'>;
type AddMembersRouteProp = RouteProp<GroupStackParamList, 'AddMembers'>;

interface AddedMember {
  uid: string;
  displayName: string;
}

export default function AddMembersScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<AddMembersRouteProp>();
  const { groupId } = route.params;

  const { addMember } = useGroupStore();
  const { user } = useAuthStore();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [foundUser, setFoundUser] = useState<User | null>(null);
  const [addedMembers, setAddedMembers] = useState<AddedMember[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const { showInterstitial } = useInterstitialAd('post_group_create_interstitial');

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={handleDone}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Done"
          accessibilityHint="Finishes adding members and goes to the group dashboard"
        >
          <Text style={styles.headerDoneText}>Done</Text>
        </Pressable>
      ),
    });
  }, [navigation, addedMembers]);

  const handleSearch = async () => {
    const fullPhone = `+91${phoneNumber.replace(/\s/g, '')}`;

    if (!isValidPhoneNumber(fullPhone)) {
      Alert.alert('Invalid number', 'Please enter a valid 10-digit phone number.');
      return;
    }

    setIsSearching(true);
    setFoundUser(null);

    try {
      const phoneHash = await hashPhoneNumber(fullPhone);
      const result = await findUserByPhoneHash(phoneHash);

      if (!result) {
        Alert.alert('Not found', 'No SplitSmart user found with this phone number.');
      } else if (result.uid === user?.uid) {
        Alert.alert("That's you!", 'You are already a member of this group.');
      } else if (addedMembers.some((m) => m.uid === result.uid)) {
        Alert.alert('Already added', `${result.displayName} has already been added to this group.`);
      } else {
        setFoundUser(result);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to search for user. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleAddMember = async () => {
    if (!foundUser) return;

    setIsAdding(true);
    try {
      const memberProfile = {
        displayName: foundUser.displayName,
        photoURL: foundUser.photoURL,
        upiId: foundUser.upiId,
      };

      await addMember(groupId, foundUser.uid, memberProfile);

      setAddedMembers((prev) => [
        ...prev,
        { uid: foundUser.uid, displayName: foundUser.displayName },
      ]);
      setFoundUser(null);
      setPhoneNumber('');
    } catch (error) {
      Alert.alert('Error', 'Failed to add member. Please try again.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleDone = () => {
    showInterstitial();
    navigation.navigate('GroupDashboard', { groupId });
  };

  const renderMemberChip = ({ item }: { item: AddedMember }) => (
    <View
      style={styles.memberChip}
      accessibilityRole="text"
      accessibilityLabel={`Member: ${item.displayName}`}
    >
      <Ionicons name="person" size={14} color={colors.primary} />
      <Text style={styles.memberChipText}>{item.displayName}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.content}>
          {/* Added Members */}
          {addedMembers.length > 0 && (
            <View style={styles.addedSection}>
              <Text style={styles.sectionLabel}>Added members</Text>
              <FlatList
                data={addedMembers}
                keyExtractor={(item) => item.uid}
                renderItem={renderMemberChip}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipList}
              />
            </View>
          )}

          {/* Phone Input */}
          <View style={styles.inputSection}>
            <Text style={styles.sectionLabel}>Add by phone number</Text>
            <View style={styles.phoneRow}>
              <View style={styles.prefixContainer}>
                <Text style={styles.prefixText}>+91</Text>
              </View>
              <TextInput
                mode="outlined"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                placeholder="Phone number"
                keyboardType="phone-pad"
                maxLength={10}
                outlineColor={colors.border}
                activeOutlineColor={colors.primary}
                textColor={colors.textPrimary}
                style={styles.phoneInput}
                accessibilityLabel="Phone number"
                accessibilityHint="Enter a 10-digit phone number to search for a member"
              />
            </View>
            <Button
              mode="contained"
              onPress={handleSearch}
              disabled={phoneNumber.length < 10 || isSearching}
              loading={isSearching}
              buttonColor={colors.primary}
              textColor={colors.textInverse}
              contentStyle={styles.searchButtonContent}
              style={styles.searchButton}
              accessibilityLabel="Search for member"
              accessibilityHint="Searches for a SplitSmart user by phone number"
              accessibilityState={{ disabled: phoneNumber.length < 10 || isSearching }}
            >
              Search
            </Button>
          </View>

          {/* Found User Card */}
          {foundUser && (
            <View style={styles.foundUserCard}>
              <View style={styles.foundUserInfo}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {foundUser.displayName.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.foundUserDetails}>
                  <Text style={styles.foundUserName}>{foundUser.displayName}</Text>
                  <Text style={styles.foundUserPhone}>{foundUser.phoneNumber}</Text>
                </View>
              </View>
              <Button
                mode="contained"
                onPress={handleAddMember}
                disabled={isAdding}
                loading={isAdding}
                buttonColor={colors.primary}
                textColor={colors.textInverse}
                compact
                accessibilityLabel={`Add ${foundUser?.displayName ?? 'member'} to group`}
                accessibilityHint="Adds this user as a member of the group"
              >
                Add
              </Button>
            </View>
          )}
        </View>

        {/* Done Button at Bottom */}
        <View style={styles.bottomSection}>
          <Button
            mode="contained"
            onPress={handleDone}
            buttonColor={colors.primary}
            textColor={colors.textInverse}
            contentStyle={styles.doneButtonContent}
            labelStyle={styles.doneButtonLabel}
            style={styles.doneButton}
            accessibilityLabel="Done adding members"
            accessibilityHint="Finishes adding members and goes to the group dashboard"
          >
            Done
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
  content: {
    flex: 1,
    padding: spacing.lg,
  },
  addedSection: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  chipList: {
    gap: spacing.sm,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: 20,
    gap: spacing.xs,
  },
  memberChipText: {
    fontSize: 14,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  inputSection: {
    marginBottom: spacing.lg,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  prefixContainer: {
    height: 50,
    paddingHorizontal: spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surfaceVariant,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
  prefixText: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  phoneInput: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  searchButton: {
    borderRadius: 12,
  },
  searchButtonContent: {
    height: 46,
  },
  foundUserCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  foundUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  foundUserDetails: {
    flex: 1,
  },
  foundUserName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  foundUserPhone: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  bottomSection: {
    padding: spacing.lg,
    paddingBottom: spacing.md,
  },
  doneButton: {
    borderRadius: 12,
  },
  doneButtonContent: {
    height: 50,
  },
  doneButtonLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  headerDoneText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
});
