export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Otp: { phoneNumber: string; verificationId: string };
  ProfileSetup: undefined;
};

export type MainTabParamList = {
  HomeTab: undefined;
  ActivityTab: undefined;
  ProfileTab: undefined;
};

export type GroupStackParamList = {
  Home: undefined;
  QuickSplit: undefined;
  GroupDashboard: { groupId: string };
  CreateGroup: undefined;
  AddMembers: { groupId: string };
  GroupSettings: { groupId: string };
  AddExpense: { groupId: string };
  AddItems: { groupId: string };
  ItemSplit: { groupId: string };
  Gst: { groupId: string };
  SplitPreview: { groupId: string };
  ExpenseDetail: { groupId: string; expenseId: string };
  // Phase 1: Bill scanning deferred to second cut
  // Camera: { groupId: string };
  // ScanResult: { groupId: string };
  Balances: { groupId: string };
  Settle: { groupId: string; toUid: string; amount: number };
};
