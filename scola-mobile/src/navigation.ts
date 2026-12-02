import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type TabParamList = {
  Home: undefined;
  Map: undefined;
  Search: { q?: string; category?: string; region?: string; is_24hours?: boolean; focus?: number } | undefined;
  Community: undefined;
  My: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  Web: { path: string; title: string };
  Saved: undefined;
  CommunityPost: { id: number };
  CommunityWrite: { category?: 'visit' | 'question' | 'free'; editId?: number } | undefined;
  Blocked: undefined;
};

export type RootNavigation = NativeStackNavigationProp<RootStackParamList>;
