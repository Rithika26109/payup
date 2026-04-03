import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { GroupStackParamList } from './types';
import { colors } from '@/styles';

import HomeScreen from '@/screens/home/HomeScreen';
import QuickSplitScreen from '@/screens/home/QuickSplitScreen';
import GroupDashboardScreen from '@/screens/group/GroupDashboardScreen';
import CreateGroupScreen from '@/screens/group/CreateGroupScreen';
import AddMembersScreen from '@/screens/group/AddMembersScreen';
import GroupSettingsScreen from '@/screens/group/GroupSettingsScreen';
import AddExpenseScreen from '@/screens/expense/AddExpenseScreen';
import AddItemsScreen from '@/screens/expense/AddItemsScreen';
import ItemSplitScreen from '@/screens/expense/ItemSplitScreen';
import GstScreen from '@/screens/expense/GstScreen';
import SplitPreviewScreen from '@/screens/expense/SplitPreviewScreen';
import ExpenseDetailScreen from '@/screens/expense/ExpenseDetailScreen';
// Phase 1: Bill scanning deferred to second cut
// import CameraScreen from '@/screens/scan/CameraScreen';
// import ScanResultScreen from '@/screens/scan/ScanResultScreen';
import BalancesScreen from '@/screens/settlement/BalancesScreen';
import SettleScreen from '@/screens/settlement/SettleScreen';

const Stack = createNativeStackNavigator<GroupStackParamList>();

export default function GroupStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.textPrimary,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="QuickSplit"
        component={QuickSplitScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="GroupDashboard"
        component={GroupDashboardScreen}
        options={{ title: 'Group' }}
      />
      <Stack.Screen
        name="CreateGroup"
        component={CreateGroupScreen}
        options={{ title: 'Create Group' }}
      />
      <Stack.Screen
        name="AddMembers"
        component={AddMembersScreen}
        options={{ title: 'Add Members' }}
      />
      <Stack.Screen
        name="GroupSettings"
        component={GroupSettingsScreen}
        options={{ title: 'Settings' }}
      />
      <Stack.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={{ title: 'Add Expense' }}
      />
      <Stack.Screen name="AddItems" component={AddItemsScreen} options={{ title: 'Add Items' }} />
      <Stack.Screen
        name="ItemSplit"
        component={ItemSplitScreen}
        options={{ title: 'Split Items' }}
      />
      <Stack.Screen name="Gst" component={GstScreen} options={{ title: 'GST' }} />
      <Stack.Screen
        name="SplitPreview"
        component={SplitPreviewScreen}
        options={{ title: 'Review Split' }}
      />
      <Stack.Screen
        name="ExpenseDetail"
        component={ExpenseDetailScreen}
        options={{ title: 'Expense' }}
      />
      {/* Phase 1: Bill scanning deferred to second cut
      <Stack.Screen name="Camera" component={CameraScreen} options={{ headerShown: false }} />
      <Stack.Screen
        name="ScanResult"
        component={ScanResultScreen}
        options={{ title: 'Scan Results' }}
      />
      */}
      <Stack.Screen name="Balances" component={BalancesScreen} options={{ title: 'Balances' }} />
      <Stack.Screen name="Settle" component={SettleScreen} options={{ title: 'Settle Up' }} />
    </Stack.Navigator>
  );
}
