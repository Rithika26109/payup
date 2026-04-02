import { create } from 'zustand';
import type { Group, GroupMember } from '@/types';
import {
  createGroup as fbCreateGroup,
  subscribeToUserGroups,
  subscribeToGroup,
  addMemberToGroup,
  removeMemberFromGroup,
  archiveGroup as fbArchiveGroup,
} from '@/services/firebase/firestore';

interface GroupState {
  groups: Group[];
  currentGroup: Group | null;
  isLoading: boolean;

  setGroups: (groups: Group[]) => void;
  setCurrentGroup: (group: Group | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;

  /** Subscribe to all groups for a user. Returns unsubscribe. */
  subscribeToGroups: (userId: string) => () => void;

  /** Subscribe to a single group. Returns unsubscribe. */
  subscribeToCurrentGroup: (groupId: string) => () => void;

  /** Create a new group. Returns the group ID. */
  createGroup: (
    creatorUid: string,
    creatorProfile: GroupMember,
    name: string,
    coverPhotoURL?: string | null,
  ) => Promise<string>;

  /** Add a member to a group */
  addMember: (groupId: string, userId: string, profile: GroupMember) => Promise<void>;

  /** Remove a member from a group */
  removeMember: (groupId: string, userId: string) => Promise<void>;

  /** Archive a group */
  archiveGroup: (groupId: string) => Promise<void>;
}

export const useGroupStore = create<GroupState>((set) => ({
  groups: [],
  currentGroup: null,
  isLoading: false,

  setGroups: (groups) => set({ groups }),
  setCurrentGroup: (currentGroup) => set({ currentGroup }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () => set({ groups: [], currentGroup: null, isLoading: false }),

  subscribeToGroups: (userId: string) => {
    set({ isLoading: true });
    return subscribeToUserGroups(userId, (groups) => {
      // Sort by most recently updated
      groups.sort((a, b) => {
        const aTime = a.updatedAt?.seconds ?? 0;
        const bTime = b.updatedAt?.seconds ?? 0;
        return bTime - aTime;
      });
      set({ groups, isLoading: false });
    });
  },

  subscribeToCurrentGroup: (groupId: string) => {
    return subscribeToGroup(groupId, (group) => {
      set({ currentGroup: group });
    });
  },

  createGroup: async (creatorUid, creatorProfile, name, coverPhotoURL = null) => {
    const groupId = await fbCreateGroup(creatorUid, creatorProfile, name, coverPhotoURL);
    return groupId;
  },

  addMember: async (groupId, userId, profile) => {
    await addMemberToGroup(groupId, userId, profile);
  },

  removeMember: async (groupId, userId) => {
    await removeMemberFromGroup(groupId, userId);
  },

  archiveGroup: async (groupId) => {
    await fbArchiveGroup(groupId);
  },
}));
