import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, 
  ListTodo, 
  Calendar, 
  MessageSquare, 
  BarChart2, 
  Settings, 
  Sparkles,
  Play,
  LogOut,
  ChevronRight,
  User,
  Shield,
  Layers,
  HelpCircle
} from "lucide-react";
import { 
  auth, 
  db, 
  googleSignIn, 
  logout, 
  initAuth,
  handleFirestoreError,
  OperationType
} from "./firebase";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  onSnapshot, 
  query, 
  where,
  serverTimestamp
} from "firebase/firestore";
import { User as FirebaseUser } from "firebase/auth";
import { 
  Mission, 
  Task, 
  Category, 
  Priority, 
  MissionStatus, 
  LearningAnalytics, 
  ChatMessage, 
  DailyBrief 
} from "./types";

// Import Modular Sub-views
import OnboardingView from "./components/OnboardingView";
import TodayView from "./components/TodayView";
import MissionsView from "./components/MissionsView";
import MissionDetailView from "./components/MissionDetailView";
import CaptureView from "./components/CaptureView";
import CalendarView from "./components/CalendarView";
import ChatView from "./components/ChatView";
import LearningEngineView from "./components/LearningEngineView";
import SettingsView from "./components/SettingsView";
import ExecutionView from "./components/ExecutionView";

// --- SEED SEED DATA GENERATOR ---
const generateSeedData = (userId: string = "demo_operator") => {
  const referenceDate = new Date();
  
  const seedMissions: Mission[] = [
    {
      id: "mission_hackathon",
      userId,
      title: "AI Hackathon Submission",
      description: "Build, verify, and submit the complete production-grade workspace application prior to the review panel evaluation.",
      category: Category.Coding,
      deadline: new Date(referenceDate.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      priority: Priority.Urgent,
      estimatedDuration: 12,
      requiredResources: ["GitHub Code Repo", "Deployment Host", "Live API Credentials"],
      executionPlan: [
        "Create real-time database schema models",
        "Deploy application routing to server infrastructure",
        "Test Google Workspace API integrations"
      ],
      whyFirst: "Completing this first is mission-critical: the panel evaluation is absolute, and having a live, functioning workspace avoids last-minute deployment panic.",
      status: MissionStatus.Preparing,
      startDelay: 420,
      completionTime: 0,
      createdAt: new Date(referenceDate.getTime() - 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: "mission_deck",
      userId,
      title: "Sponsorship Pitch Deck Slidedeck",
      description: "Refactor strategic sponsorship slide outlines and financial forecasts to present to capital investors.",
      category: Category.Presentation,
      deadline: new Date(referenceDate.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      priority: Priority.High,
      estimatedDuration: 6,
      requiredResources: ["Financial Sheets", "Branding Design Kit", "Google Slides"],
      executionPlan: [
        "Update revenue forecast projections sheets",
        "Refine slide template visuals and typography pairings",
        "Dry-run 5-minute speech presentation"
      ],
      whyFirst: "Sponsorship slides require external reviews: seeding slides first allows the design leads to approve layouts while you finish code components.",
      status: MissionStatus.Planned,
      startDelay: 0,
      completionTime: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ];

  const seedTasks: Task[] = [
    {
      id: "task_schema",
      missionId: "mission_hackathon",
      userId,
      title: "Initialize Firestore collection write validation parameters",
      completed: true,
      sequence: 1,
      isNextBest: false,
      createdAt: new Date().toISOString()
    },
    {
      id: "task_deploy",
      missionId: "mission_hackathon",
      userId,
      title: "Configure Express cors headers on deployment routing",
      completed: false,
      sequence: 2,
      isNextBest: true,
      createdAt: new Date().toISOString()
    },
    {
      id: "task_sync",
      missionId: "mission_hackathon",
      userId,
      title: "Connect client GoogleAuth callbacks for Calendar retrieval",
      completed: false,
      sequence: 3,
      isNextBest: false,
      createdAt: new Date().toISOString()
    },
    {
      id: "task_slides_draft",
      missionId: "mission_deck",
      userId,
      title: "Outline financial slide deck introduction and summary",
      completed: false,
      sequence: 1,
      isNextBest: false,
      createdAt: new Date().toISOString()
    }
  ];

  const seedCalendar = [
    {
      summary: "Google Meet: Hackathon Panel Review",
      start: { dateTime: new Date(referenceDate.getTime() + 2 * 60 * 60 * 1000).toISOString() },
      end: { dateTime: new Date(referenceDate.getTime() + 3 * 60 * 60 * 1000).toISOString() },
      location: "Virtual Review Room"
    },
    {
      summary: "Standup: Daily Engineering Alignment",
      start: { dateTime: new Date(referenceDate.getTime() + 5 * 60 * 60 * 1000).toISOString() },
      end: { dateTime: new Date(referenceDate.getTime() + 5.5 * 60 * 60 * 1000).toISOString() }
    }
  ];

  const seedAnalytics: LearningAnalytics = {
    userId,
    startDelays: [1800, 1200, 900, 600, 420],
    completionTimes: [7200, 5400, 3600],
    productiveHours: [0, 0, 0, 0, 0, 0, 0, 0, 1, 3, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    estimationErrors: [1.5, 0.5, -0.2],
    habitPatterns: [
      "Your starting inertia (delay before clicks) has decreased by 76% across your last 5 sessions.",
      "Execution density peaked significantly between 9:00 AM and 11:00 AM.",
      "Coding assignments are executed 18% faster than initial expectations."
    ],
    postponedCategories: ["Email"],
    executionSuccessRate: 92,
    launchKitUsage: 6,
    calendarUsage: 12,
    updatedAt: new Date().toISOString()
  };

  const seedMessages: ChatMessage[] = [
    { role: "model", content: "Welcome back, Operator. I am Momentum AI. I have structured your missions and calendar items below. Let's start the subtask 'Configure Express cors headers' to unlock the Hackathon workspace.", timestamp: Date.now() }
  ];

  return { seedMissions, seedTasks, seedCalendar, seedAnalytics, seedMessages };
};

export default function App() {
  // Navigation & View States
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [activeTab, setActiveTab] = useState<"today" | "missions" | "calendar" | "chat" | "analytics" | "settings" | "capture">("today");
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null);
  const [executingMission, setExecutingMission] = useState<Mission | null>(null);

  // Authentication & Session Operators
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [googleToken, setGoogleToken] = useState<string | null>(null);

  // Active Core Workspace Data states
  const [missions, setMissions] = useState<Mission[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [analytics, setAnalytics] = useState<LearningAnalytics | null>(null);

  // --- SEED DATA LOADING ROUTINE ---
  const loadDemoData = () => {
    const demo = generateSeedData("demo_operator");
    setMissions(demo.seedMissions);
    setTasks(demo.seedTasks);
    setCalendarEvents(demo.seedCalendar);
    setAnalytics(demo.seedAnalytics);
    setChatHistory(demo.seedMessages);
  };

  // --- LOAD SEED DATA OR RESTORE LOGGED IN STATE ---
  useEffect(() => {
    loadDemoData(); // Load demo parameters initially so app starts instantly populated!

    // Check localStorage for onboarding completion flag
    const completedOnboarding = localStorage.getItem("momentum_onboarding_completed");
    if (completedOnboarding === "true") {
      setShowOnboarding(false);
    }

    // Hook Auth State change
    const unsubscribeAuth = initAuth(
      async (firebaseUser, token) => {
        setUser(firebaseUser);
        if (token) setGoogleToken(token);
        // Real-time Firestore binders will boot inside separate useEffect on user change
      },
      () => {
        setUser(null);
        setGoogleToken(null);
        loadDemoData(); // Fallback to seed workspace on logout
      }
    );

    return () => unsubscribeAuth();
  }, []);

  // --- REAL-TIME FIRESTORE SYNCHRONIZATION (Pillar Requirement) ---
  useEffect(() => {
    if (!user) return;

    // Build real-time query links
    const missionsRef = collection(db, "missions");
    const missionsQuery = query(missionsRef, where("userId", "==", user.uid));
    
    const unsubscribeMissions = onSnapshot(missionsQuery, (snapshot) => {
      const fetched: Mission[] = [];
      snapshot.forEach((doc) => {
        fetched.push(doc.data() as Mission);
      });
      if (fetched.length > 0) {
        setMissions(fetched);
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, "missions"));

    const tasksRef = collection(db, "tasks");
    const tasksQuery = query(tasksRef, where("userId", "==", user.uid));

    const unsubscribeTasks = onSnapshot(tasksQuery, (snapshot) => {
      const fetched: Task[] = [];
      snapshot.forEach((doc) => {
        fetched.push(doc.data() as Task);
      });
      if (fetched.length > 0) {
        setTasks(fetched);
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, "tasks"));

    // Sync Chat History log
    const chatDocRef = doc(db, "chat_history", `chat_${user.uid}`);
    const unsubscribeChat = onSnapshot(chatDocRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.messages) setChatHistory(data.messages);
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `chat_history/chat_${user.uid}`));

    // Sync Learning Analytics
    const analyticsDocRef = doc(db, "learning_analytics", user.uid);
    const unsubscribeAnalytics = onSnapshot(analyticsDocRef, (snapshot) => {
      if (snapshot.exists()) {
        setAnalytics(snapshot.data() as LearningAnalytics);
      }
    }, (err) => handleFirestoreError(err, OperationType.GET, `learning_analytics/${user.uid}`));

    return () => {
      unsubscribeMissions();
      unsubscribeTasks();
      unsubscribeChat();
      unsubscribeAnalytics();
    };
  }, [user]);

  // --- COMPUTE AND SYNC REAL Google Calendar (Pillar Feature) ---
  useEffect(() => {
    const fetchGoogleCalendar = async () => {
      if (!user || !googleToken) return;

      try {
        const response = await fetch(
          "https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=5&orderBy=startTime&singleEvents=true",
          {
            headers: { Authorization: `Bearer ${googleToken}` },
          }
        );
        if (response.ok) {
          const data = await response.json();
          if (data.items) {
            setCalendarEvents(data.items);
          }
        }
      } catch (err) {
        console.error("Failed to fetch Google Calendar items:", err);
      }
    };

    fetchGoogleCalendar();
  }, [user, googleToken]);

  // --- CORE UI ACTIONS ---

  const handleCompleteOnboarding = () => {
    localStorage.setItem("momentum_onboarding_completed", "true");
    setShowOnboarding(false);
  };

  const handleLogin = async () => {
    try {
      const authResult = await googleSignIn();
      if (authResult) {
        const { user: loggedInUser, accessToken } = authResult;
        setUser(loggedInUser);
        setGoogleToken(accessToken);

        // Bootstrap/Write initial seed data up to live user Firestore on first auth!
        const demo = generateSeedData(loggedInUser.uid);
        
        // Write profile doc
        await setDoc(doc(db, "users", loggedInUser.uid), {
          uid: loggedInUser.uid,
          email: loggedInUser.email,
          displayName: loggedInUser.displayName || "Operator",
          createdAt: new Date().toISOString()
        });

        // Write initial missions if they don't already exist on cloud
        for (const mission of demo.seedMissions) {
          const missionRef = doc(db, "missions", mission.id);
          const existing = await getDoc(missionRef);
          if (!existing.exists()) {
            await setDoc(missionRef, mission);
          }
        }

        for (const task of demo.seedTasks) {
          const taskRef = doc(db, "tasks", task.id);
          const existing = await getDoc(taskRef);
          if (!existing.exists()) {
            await setDoc(taskRef, task);
          }
        }

        // Write analytics template
        const analyticsRef = doc(db, "learning_analytics", loggedInUser.uid);
        const existingAnalytics = await getDoc(analyticsRef);
        if (!existingAnalytics.exists()) {
          await setDoc(analyticsRef, demo.seedAnalytics);
        }

        alert("Successfully synchronized your profile with Firestore Cloud Database!");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setGoogleToken(null);
    loadDemoData();
  };

  // Add / Create captured missions from Capture Portal
  const handleCreateMission = async (newMission: any, subtaskTitles: string[]) => {
    const activeUserId = user ? user.uid : "demo_operator";
    const newMissionId = `mission_${Date.now()}`;
    
    const finalizedMission: Mission = {
      ...newMission,
      id: newMissionId,
      userId: activeUserId
    };

    const finalizedTasks: Task[] = subtaskTitles.map((title, idx) => ({
      id: `task_${newMissionId}_${idx}`,
      missionId: newMissionId,
      userId: activeUserId,
      title,
      completed: false,
      sequence: idx + 1,
      isNextBest: idx === 0,
      createdAt: new Date().toISOString()
    }));

    if (user) {
      try {
        // Write to Firestore Cloud database
        await setDoc(doc(db, "missions", newMissionId), finalizedMission);
        for (const task of finalizedTasks) {
          await setDoc(doc(db, "tasks", task.id), task);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `missions/${newMissionId}`);
      }
    } else {
      // Local state update
      setMissions(prev => [...prev, finalizedMission]);
      setTasks(prev => [...prev, ...finalizedTasks]);
    }

    setActiveTab("today");
  };

  // Toggle subtask status
  const handleToggleTask = async (taskId: string) => {
    const updatedTasks = tasks.map((task) => {
      if (task.id === taskId) {
        const nextState = !task.completed;
        
        // Write to Firestore if synced
        if (user) {
          setDoc(doc(db, "tasks", taskId), { ...task, completed: nextState }, { merge: true })
            .catch(err => handleFirestoreError(err, OperationType.UPDATE, `tasks/${taskId}`));
        }
        return { ...task, completed: nextState };
      }
      return task;
    });

    setTasks(updatedTasks);
  };

  // Complete task directly
  const handleCompleteTask = async (taskId: string) => {
    const updatedTasks = tasks.map((task) => {
      if (task.id === taskId) {
        if (user) {
          setDoc(doc(db, "tasks", taskId), { ...task, completed: true }, { merge: true })
            .catch(err => handleFirestoreError(err, OperationType.UPDATE, `tasks/${taskId}`));
        }
        return { ...task, completed: true };
      }
      return task;
    });
    setTasks(updatedTasks);
  };

  const handleAddTaskInline = async (missionId: string, title: string) => {
    const activeUserId = user ? user.uid : "demo_operator";
    const newTaskId = `task_${Date.now()}`;
    const newTask: Task = {
      id: newTaskId,
      missionId,
      userId: activeUserId,
      title,
      completed: false,
      sequence: tasks.filter(t => t.missionId === missionId).length + 1,
      isNextBest: false,
      createdAt: new Date().toISOString()
    };

    if (user) {
      await setDoc(doc(db, "tasks", newTaskId), newTask)
        .catch(err => handleFirestoreError(err, OperationType.CREATE, `tasks/${newTaskId}`));
    } else {
      setTasks(prev => [...prev, newTask]);
    }
  };

  // Sync session outcomes back to analytics
  const handleStopSession = async (missionId: string, elapsedSeconds: number, delaySeconds: number) => {
    // Stop Focus view
    setExecutingMission(null);

    // Update mission status
    const updatedMissions = missions.map(m => {
      if (m.id === missionId) {
        const updated = {
          ...m,
          status: MissionStatus.Completed,
          startDelay: delaySeconds,
          completionTime: elapsedSeconds,
          updatedAt: new Date().toISOString()
        };
        if (user) {
          setDoc(doc(db, "missions", missionId), updated, { merge: true })
            .catch(err => handleFirestoreError(err, OperationType.UPDATE, `missions/${missionId}`));
        }
        return updated;
      }
      return m;
    });
    setMissions(updatedMissions);

    // Update learning parameters
    if (analytics) {
      const updatedAnalytics: LearningAnalytics = {
        ...analytics,
        startDelays: [...analytics.startDelays, delaySeconds],
        completionTimes: [...analytics.completionTimes, elapsedSeconds],
        launchKitUsage: analytics.launchKitUsage + 1,
        updatedAt: new Date().toISOString()
      };

      if (user) {
        await setDoc(doc(db, "learning_analytics", user.uid), updatedAnalytics)
          .catch(err => handleFirestoreError(err, OperationType.UPDATE, `learning_analytics/${user.uid}`));
      } else {
        setAnalytics(updatedAnalytics);
      }
    }
  };

  // Add Focus Block
  const handleAddFocusBlock = (summary: string, startTime: string, endTime: string) => {
    const mockBlockEvent = {
      summary,
      start: { dateTime: startTime },
      end: { dateTime: endTime }
    };
    setCalendarEvents(prev => [mockBlockEvent, ...prev]);
  };

  // Send Context Aware message
  const handleSendMessage = async (text: string) => {
    // Add User message
    const isUser = chatHistory.length % 2 === 0; // Alternates for local mock or appends live
    const role = isUser ? "user" : "model";
    
    const updatedMessages: ChatMessage[] = [
      ...chatHistory,
      { role, content: text, timestamp: Date.now() }
    ];

    setChatHistory(updatedMessages);

    if (user) {
      await setDoc(doc(db, "chat_history", `chat_${user.uid}`), {
        id: `chat_${user.uid}`,
        userId: user.uid,
        messages: updatedMessages,
        updatedAt: new Date().toISOString()
      }).catch(err => handleFirestoreError(err, OperationType.UPDATE, `chat_history/chat_${user.uid}`));
    }
  };

  const handleResetSeedData = () => {
    loadDemoData();
    alert("Seed metrics and historical roadmap restored successfully.");
  };

  // --- RENDER ROUTER ---

  if (showOnboarding) {
    return <OnboardingView onComplete={handleCompleteOnboarding} />;
  }

  if (executingMission) {
    return (
      <div className="min-h-screen bg-bone py-8 px-4 sm:px-8 max-w-7xl mx-auto">
        <ExecutionView
          mission={executingMission}
          tasks={tasks}
          onBack={() => setExecutingMission(null)}
          onCompleteTask={handleCompleteTask}
          onStopSession={handleStopSession}
        />
      </div>
    );
  }

  return (
    <div id="app-root-container" className="min-h-screen bg-bone flex flex-col md:flex-row text-charcoal">
      
      {/* Notion / Linear Styled Left Navigation Sidebar */}
      <aside className="w-full md:w-64 bg-bone border-b md:border-b-0 md:border-r border-border-custom flex flex-col justify-between p-6 shrink-0">
        <div className="space-y-8">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2">
            <Compass className="w-6 h-6 text-amber-custom" />
            <span className="font-display font-bold tracking-tight text-lg text-charcoal">
              MOMENTUM <span className="text-amber-custom">AI</span>
            </span>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-col gap-1.5">
            {[
              { id: "today", label: "Intelligent Today", icon: <Compass className="w-4 h-4" /> },
              { id: "capture", label: "Smart Capture", icon: <Sparkles className="w-4 h-4 text-amber-custom" /> },
              { id: "missions", label: "Mission Board", icon: <ListTodo className="w-4 h-4" /> },
              { id: "calendar", label: "Calendar Intel", icon: <Calendar className="w-4 h-4" /> },
              { id: "chat", label: "AI Companion", icon: <MessageSquare className="w-4 h-4" /> },
              { id: "analytics", label: "Learning Engine", icon: <BarChart2 className="w-4 h-4" /> },
              { id: "settings", label: "Preferences", icon: <Settings className="w-4 h-4" /> },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setSelectedMissionId(null);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 rounded text-xs font-mono tracking-wide flex items-center gap-3 transition-all cursor-pointer ${
                    isActive 
                      ? "bg-charcoal text-bone font-medium shadow-sm" 
                      : "text-muted-grey hover:bg-border-custom/25"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Session Footer Anchor */}
        <div className="border-t border-border-custom pt-6 mt-8">
          {user ? (
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 pr-2">
                <div className="w-7 h-7 bg-charcoal text-bone rounded-full flex items-center justify-center font-bold text-xs">
                  {user.displayName?.[0] || user.email?.[0]}
                </div>
                <div className="truncate max-w-28 font-light text-charcoal">
                  {user.displayName || "Operator"}
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="text-muted-grey hover:text-urgent-custom cursor-pointer"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleLogin}
              className="w-full py-2 bg-border-custom/50 hover:bg-border-custom text-charcoal font-mono text-[10px] tracking-wide rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <User className="w-3.5 h-3.5" /> Sign in with Google
            </button>
          )}
        </div>
      </aside>

      {/* Main Panel Content Window */}
      <main className="flex-1 p-6 md:p-12 overflow-y-auto max-w-7xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedMissionId || activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {selectedMissionId ? (
              <MissionDetailView
                mission={missions.find(m => m.id === selectedMissionId)!}
                tasks={tasks}
                onBack={() => setSelectedMissionId(null)}
                onToggleTask={handleToggleTask}
                onAddTask={handleAddTaskInline}
                onStartExecution={(m) => setExecutingMission(m)}
              />
            ) : (
              <>
                {activeTab === "today" && (
                  <TodayView
                    missions={missions}
                    tasks={tasks}
                    onCompleteTask={handleCompleteTask}
                    onStartMission={(m) => setExecutingMission(m)}
                    calendarEvents={calendarEvents}
                  />
                )}
                {activeTab === "capture" && (
                  <CaptureView onMissionCreated={handleCreateMission} />
                )}
                {activeTab === "missions" && (
                  <MissionsView
                    missions={missions}
                    onSelectMission={(id) => setSelectedMissionId(id)}
                    onNavigateToCapture={() => setActiveTab("capture")}
                  />
                )}
                {activeTab === "calendar" && (
                  <CalendarView
                    calendarEvents={calendarEvents}
                    onAddFocusBlock={handleAddFocusBlock}
                  />
                )}
                {activeTab === "chat" && (
                  <ChatView
                    chatHistory={chatHistory}
                    onSendMessage={handleSendMessage}
                    missions={missions}
                    calendarEvents={calendarEvents}
                  />
                )}
                {activeTab === "analytics" && (
                  <LearningEngineView analytics={analytics} />
                )}
                {activeTab === "settings" && (
                  <SettingsView
                    user={user}
                    onLogin={handleLogin}
                    onLogout={handleLogout}
                    onResetSeedData={handleResetSeedData}
                  />
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
