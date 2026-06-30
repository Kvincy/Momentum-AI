export enum Category {
  Coding = "Coding",
  Research = "Research",
  Meeting = "Meeting",
  Interview = "Interview",
  Email = "Email",
  Presentation = "Presentation",
  Other = "Other"
}

export enum Priority {
  Urgent = "Urgent",
  High = "High",
  Medium = "Medium",
  Low = "Low"
}

export enum MissionStatus {
  Planned = "planned",
  Preparing = "preparing",
  Executing = "executing",
  Completed = "completed",
  Abandoned = "abandoned"
}

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface Mission {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: Category;
  deadline: string; // ISO date string
  priority: Priority;
  estimatedDuration: number; // hours
  requiredResources: string[];
  executionPlan: string[];
  whyFirst: string;
  status: MissionStatus;
  startDelay: number; // in seconds, time elapsed between planned start or creation and execution start
  completionTime: number; // actual time spent executing in seconds
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface Task {
  id: string;
  missionId: string;
  userId: string;
  title: string;
  completed: boolean;
  sequence: number;
  isNextBest: boolean;
  createdAt: string;
}

export interface LearningAnalytics {
  userId: string;
  startDelays: number[]; // delay in seconds before starting missions
  completionTimes: number[]; // completion durations in seconds
  productiveHours: number[]; // hour indices (0-23) of completions
  estimationErrors: number[]; // actual - estimated duration in hours
  habitPatterns: string[]; // trend sentences
  postponedCategories: string[]; // category tags frequently postponed
  executionSuccessRate: number; // percentage
  launchKitUsage: number; // count of starts
  calendarUsage: number; // count of calendar interactions
  updatedAt: string;
}

export interface ChatMessage {
  role: "user" | "model";
  content: string;
  timestamp: number;
}

export interface ChatHistory {
  id: string;
  userId: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface DailyBrief {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  type: "morning" | "evening";
  content: string; // Markdown text
  createdAt: string;
}

export enum BarrierType {
  Fatigue = "Fatigue",
  Fear = "Fear",
  Confusion = "Confusion",
  Perfectionism = "Perfectionism",
  Distraction = "Distraction"
}
