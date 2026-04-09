import type { Timestamp } from 'firebase/firestore';

export type DemoRole = 'requester' | 'helper';

export type TaskStatus = 'open' | 'committed' | 'completed' | 'paid';

export interface Task {
  taskId: string;
  title: string;
  description: string;
  imageUrl: string | null;
  block: string;
  scheduledDate: Timestamp;
  paymentAmount: number;
  status: TaskStatus;
  creatorId: string;
  creatorName: string;
  committedUserId: string | null;
  committedUserName: string | null;
  completedAt: Timestamp | null;
  paidAt?: Timestamp | null;
  createdAt: Timestamp;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  block: string;
  skills: string[];
  attributes: string[];
  createdAt: Timestamp;
}

export type RootStackParamList = {
  AuthChoice: undefined;
  Main: undefined;
  TaskDetail: { taskId: string };
  AddTask: undefined;
  Scan: undefined;
  PayNow: { amount: number; recipientName: string; recipientPhone: string; taskId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Profile: undefined;
};
