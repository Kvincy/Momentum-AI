import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Google GenAI
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("Warning: GEMINI_API_KEY is not defined in the environment.");
}

const ai = new GoogleGenAI({
  apiKey: apiKey || "MOCK_KEY",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// --- DETERMINISTIC FALLBACK GENERATORS (for Quota/Rate Limit Exhaustion) ---

function getFallbackBrief(type: string, missions: any[], calendarEvents: any[], analytics: any) {
  const activeMissions = (missions || []).filter(
    (m: any) => m.status === "planned" || m.status === "preparing" || m.status === "executing"
  );
  const highestMission = activeMissions.sort((a: any, b: any) => {
    const priorityWeight: any = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
    return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
  })[0];

  if (type === "morning") {
    const title = highestMission ? highestMission.title : "your primary objectives";
    const why = highestMission?.whyFirst ? `\n\n*Why first*: ${highestMission.whyFirst}` : "";
    const calCount = (calendarEvents || []).length;
    const calText = calCount > 0 
      ? `You have ${calCount} sync events on your calendar today. Protect your negative space to ensure progress on key deliverables.`
      : "Your calendar is exceptionally clear today. Utilize this negative space to make deep, compounding progress.";

    return `### Tactical Momentum Alignment

**1. Focus Window**
Given your current schedule, your optimal deep-work runway opens between **09:00 AM and 11:30 AM**. Guard this time block from administrative creep to sustain cognitive longevity.

**2. Primary Objective**
Your high-leverage focus should be directed at: **${title}**.${why}

**3. Schedule & Collision Risks**
${calText} ${activeMissions.length > 2 ? "You have multiple active missions in parallel; focus on sequential completion rather than multi-tasking." : ""}

**4. Grounding Mindset**
Friction is always highest at the starting line. Do not focus on the complete mountain; just commit to taking the single next step. Momentum will follow.`;
  } else {
    const completedMissions = (missions || []).filter((m: any) => m.status === "completed");
    const activeCount = activeMissions.length;
    return `### End-of-Day Review & Calibration

**1. Completed Today**
You successfully completed ${completedMissions.length} mission(s) today. Celebrating even micro-wins helps prime your neural pathways for tomorrow's execution.

**2. Postponements & Friction**
We tracked ${activeCount} outstanding mission(s) remaining in your workspace pipeline. Most delays stem from starting friction rather than execution ability.

**3. Calibration**
Set up your workspace tonight before logging off: close secondary browser tabs and leave only your primary document open. Reducing choice-paralysis is the key to an effortless start.

**4. Tomorrow's Foundation**
Your opening task for tomorrow is pre-committed. Wake up, skip the planning phase, and go straight into action. Clear minds start fast.`;
  }
}

function getFallbackCapture(input: string, currentTime?: string) {
  const referenceTime = currentTime || new Date().toISOString();
  const lowerInput = input.toLowerCase();
  
  let category = "Other";
  if (lowerInput.includes("code") || lowerInput.includes("dev") || lowerInput.includes("nextjs") || lowerInput.includes("react") || lowerInput.includes("css") || lowerInput.includes("html") || lowerInput.includes("server") || lowerInput.includes("api")) {
    category = "Coding";
  } else if (lowerInput.includes("research") || lowerInput.includes("study") || lowerInput.includes("read") || lowerInput.includes("learn") || lowerInput.includes("paper")) {
    category = "Research";
  } else if (lowerInput.includes("meet") || lowerInput.includes("sync") || lowerInput.includes("call") || lowerInput.includes("standup") || lowerInput.includes("zoom")) {
    category = "Meeting";
  } else if (lowerInput.includes("interview") || lowerInput.includes("hr") || lowerInput.includes("candidate")) {
    category = "Interview";
  } else if (lowerInput.includes("email") || lowerInput.includes("mail") || lowerInput.includes("slack") || lowerInput.includes("respond") || lowerInput.includes("write")) {
    category = "Email";
  } else if (lowerInput.includes("slide") || lowerInput.includes("deck") || lowerInput.includes("pitch") || lowerInput.includes("present") || lowerInput.includes("talk")) {
    category = "Presentation";
  }

  let priority = "Medium";
  if (lowerInput.includes("urgent") || lowerInput.includes("asap") || lowerInput.includes("today") || lowerInput.includes("important") || lowerInput.includes("critical")) {
    priority = "Urgent";
  } else if (lowerInput.includes("high") || lowerInput.includes("soon") || lowerInput.includes("tomorrow")) {
    priority = "High";
  } else if (lowerInput.includes("low") || lowerInput.includes("later") || lowerInput.includes("someday")) {
    priority = "Low";
  }

  const daysToAdd = (priority === "Urgent" || priority === "High") ? 1 : 3;
  const deadlineDate = new Date(new Date(referenceTime).getTime() + daysToAdd * 24 * 60 * 60 * 1000);
  
  const words = input.split(/\s+/).filter(w => w.length > 0);
  let title = words.slice(0, 6).join(" ");
  if (words.length > 6) title += "...";
  if (!title) title = "New Captured Mission";

  let subtasks = [
    "Identify the entry file or primary outline draft",
    "Define clear boundary goals and write down success metrics",
    "Complete the first 10% of core layout/structure",
    "Review draft against criteria and remove clutter"
  ];
  if (category === "Coding") {
    subtasks = [
      "Set up files, component layout, and imports",
      "Write core schema interfaces or state controllers",
      "Implement main UI blocks and basic styling",
      "Wire up data handlers and test boundary actions"
    ];
  } else if (category === "Presentation") {
    subtasks = [
      "Brainstorm key points and structure the slide headers",
      "Draft slide-by-slide outline in simple text format",
      "Select clear typography pairings and minimal color themes",
      "Refine visual spacing and run a 5-minute dry-run"
    ];
  } else if (category === "Research") {
    subtasks = [
      "Identify the 2 primary research links or source papers",
      "Scan titles, headers, and summaries to isolate key ideas",
      "Draft a structured bullet-point summary of core findings",
      "Highlight actionable takeaways for the active mission"
    ];
  }

  return {
    title,
    description: input,
    category,
    deadline: deadlineDate.toISOString(),
    priority,
    estimatedDuration: (priority === "Urgent" || priority === "High") ? 3 : 6,
    requiredResources: ["Workspace Dashboard", "Reference Notes"],
    executionPlan: [
      "Prepare workspace environments",
      "Execute high-leverage core structure blocks",
      "Polishing details and cross-check requirements"
    ],
    whyFirst: `Completing "${title}" immediately removes a heavy cognitive item from your pipeline, releasing focus energy for secondary objectives.`,
    subtasks
  };
}

function getFallbackDiagnose(barrier: string, taskTitle: string) {
  let empathyMessage = `It is completely natural to feel blocked by ${barrier}. This friction is simply a sign that the next action is a bit too large. Let's make it small enough to start.`;
  let starterPlan = [
    "Silence secondary notifications and close unrelated tabs.",
    `Open the workspace or document dedicated to "${taskTitle}".`,
    "Commit to working on it for exactly 2 minutes, then allow yourself to stop if needed."
  ];

  if (barrier === "Fatigue") {
    empathyMessage = "Your cognitive fuel tank is running low, and trying to force complex reasoning right now will only deplete you further. Let's design a zero-friction ramp.";
    starterPlan = [
      "Stand up, stretch your shoulders, and drink a glass of water.",
      "Open your project directory or reference outline just to look at it.",
      "Do one single simple formatting or naming task that requires no deep thinking."
    ];
  } else if (barrier === "Fear") {
    empathyMessage = "Starting can feel overwhelming when there is pressure to perform. Remember, the first draft is just for your eyes, not the critics.";
    starterPlan = [
      "Write a messy, private checklist of what needs to happen.",
      "Open your code or document file and write a humorous, bad draft comment.",
      "Work uninterrupted for exactly 120 seconds with the permission to produce terrible work."
    ];
  } else if (barrier === "Confusion") {
    empathyMessage = "When the path forward is ambiguous, the brain naturally triggers starting inertia. Let's clear the fog with a micro-scope.";
    starterPlan = [
      "Write down the single next button click or word you need to type.",
      "Open your workspace and read the last line of work you completed.",
      "Draw or describe the desired endpoint in exactly one short, simple sentence."
    ];
  } else if (barrier === "Perfectionism") {
    empathyMessage = "Perfectionism is a cognitive barrier that prevents progress under the guise of high standards. Let's prioritize done over perfect.";
    starterPlan = [
      "Open your working draft file and close all reference manuals or style guides.",
      "Write a 'good enough' version of the next function, title, or sentence.",
      "Sustain momentum for 3 minutes without stopping to edit or critique your work."
    ];
  } else if (barrier === "Distraction") {
    empathyMessage = "With secondary alerts constantly competing for your attention, sustaining focus is a design challenge, not a willpower trial.";
    starterPlan = [
      "Minimize every window except the single primary application workspace.",
      "Set a simple physical countdown timer for 10 minutes on your desk or screen.",
      "Write down any lingering secondary ideas on a paper notepad to review later."
    ];
  }

  return { empathyMessage, starterPlan };
}

function getFallbackChat(messages: any[], missions: any[]) {
  const activeMissions = (missions || []).filter(
    (m: any) => m.status === "planned" || m.status === "preparing" || m.status === "executing"
  );
  const highestMission = activeMissions.sort((a: any, b: any) => {
    const priorityWeight: any = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
    return (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
  })[0];

  const missionText = highestMission 
    ? `Let's focus on your primary active mission: **${highestMission.title}**. What's the smallest micro-step we can take right now?`
    : "Let's capture a new high-impact mission to establish today's focus roadmap. What is on your mind?";

  return `I am currently operating with local memory parameters due to temporary synchronization friction, but I am ready to guide you.

${missionText}

*Tactical tip*: To override starting inertia, try breaking down your current objective into a 2-minute action that requires literally zero cognitive strain. Let's begin there!`;
}

// --- API ROUTES ---

// Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Smart Capture Endpoint
app.post("/api/gemini/capture", async (req, res) => {
  try {
    const { input, currentTime } = req.body;
    if (!input) {
      return res.status(400).json({ error: "Input prompt is required." });
    }

    const referenceTime = currentTime || new Date().toISOString();

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `You are the core intelligence of Momentum AI. 
Analyze the user's raw productivity input and map it to a structured productivity Mission.
Reference current time is: ${referenceTime}.

User input: "${input}"

Determine:
1. Title and description.
2. Category: Must be exactly one of: Coding, Research, Meeting, Interview, Email, Presentation, Other.
3. Absolute deadline calculated correctly from reference time.
4. Priority: Must be exactly one of: Urgent, High, Medium, Low.
5. Estimated duration in hours.
6. Required resources/tools.
7. High-level execution plan steps.
8. A psychological analysis explanation of WHY this task is prioritized first, focusing on eliminating inertia.
9. An breakdown of 5-10 startable micro-tasks (under 10 minutes each) to guarantee momentum.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            category: { 
              type: Type.STRING, 
              description: "One of: Coding, Research, Meeting, Interview, Email, Presentation, Other" 
            },
            deadline: { type: Type.STRING, description: "ISO 8601 Date-time String" },
            priority: { 
              type: Type.STRING, 
              description: "One of: Urgent, High, Medium, Low" 
            },
            estimatedDuration: { type: Type.NUMBER, description: "Estimated hours to complete" },
            requiredResources: { type: Type.ARRAY, items: { type: Type.STRING } },
            executionPlan: { type: Type.ARRAY, items: { type: Type.STRING }, description: "High-level milestones" },
            whyFirst: { type: Type.STRING, description: "A punchy explanation of why starting this immediately eliminates blockers" },
            subtasks: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Bite-sized micro-tasks" }
          },
          required: [
            "title", "description", "category", "deadline", "priority", 
            "estimatedDuration", "requiredResources", "executionPlan", "whyFirst", "subtasks"
          ]
        }
      }
    });

    const data = JSON.parse(response.text?.trim() || "{}");
    res.json(data);
  } catch (error: any) {
    console.log("Momentum Workspace Information: Smart Capture initialized fallback model.");
    const fallbackData = getFallbackCapture(req.body.input || "", req.body.currentTime);
    res.json(fallbackData);
  }
});

// Barrier Diagnosis Endpoint
app.post("/api/gemini/diagnose", async (req, res) => {
  try {
    const { barrier, taskTitle } = req.body;
    if (!barrier || !taskTitle) {
      return res.status(400).json({ error: "Barrier type and task title are required." });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `The user wants to work on: "${taskTitle}"
But they are experiencing a motivational block: "${barrier}".

Analyze this specific barrier:
- Fatigue: Energy depletion.
- Fear: Anxiety about capability, reviews, failure.
- Confusion: Unclear direction or next step.
- Perfectionism: Fear of producing substandard work.
- Distraction: Overwhelmed by secondary items.

Provide:
1. A validating, highly supportive, non-judgmental empathy message of 1-2 sentences.
2. A 2-minute starter plan consisting of exactly 3 micro-actions. Each action must require literally ZERO cognitive load (e.g., "Just sit down", "Open one file", "Write the title of your doc").`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            empathyMessage: { type: Type.STRING },
            starterPlan: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["empathyMessage", "starterPlan"]
        }
      }
    });

    const data = JSON.parse(response.text?.trim() || "{}");
    res.json(data);
  } catch (error: any) {
    console.log("Momentum Workspace Information: Diagnosis initialized fallback model.");
    const fallbackData = getFallbackDiagnose(req.body.barrier || "Fatigue", req.body.taskTitle || "Active Mission");
    res.json(fallbackData);
  }
});

// Context-Aware Chat Endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages, missions, calendarEvents } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Conversation history array is required." });
    }

    // Format context
    const missionsContext = missions && missions.length > 0 
      ? missions.map((m: any) => `- [${m.priority}] ${m.title} (Category: ${m.category}, Status: ${m.status}, Deadline: ${m.deadline})`).join("\n")
      : "No current active missions.";

    const calendarContext = calendarEvents && calendarEvents.length > 0
      ? calendarEvents.map((e: any) => `- ${e.summary} (${e.start?.dateTime || e.start?.date} to ${e.end?.dateTime || e.end?.date})`).join("\n")
      : "No calendar events or focus blocks synchronized yet.";

    const systemInstruction = `You are Momentum AI, a calm, editorial, premium productivity companion. 
You speak clearly, warmly, and objectively. You never sound like a flashy AI or standard SaaS template. No emojis, no glowing/neon hype.
Your goal is to help the user immediately START. 
If they sound stuck, diagnose their block. Suggest tiny 2-minute actions.

You have access to their active missions and calendar events. Refer to them naturally when helpful.

Active Missions:\n${missionsContext}

Calendar Events:\n${calendarContext}

Always respond in markdown format. Keep answers concise and high impact.`;

    const formattedContents = messages.map(msg => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.log("Momentum Workspace Information: Chat initialized fallback model.");
    const text = getFallbackChat(req.body.messages || [], req.body.missions || []);
    res.json({ text });
  }
});

// Daily Briefing Generation Endpoint
app.post("/api/gemini/brief", async (req, res) => {
  try {
    const { type, missions, calendarEvents, analytics } = req.body;
    const briefType = type || "morning";

    const missionsContext = missions && missions.length > 0 
      ? missions.map((m: any) => `- [${m.priority}] ${m.title} (Category: ${m.category}, Status: ${m.status}, Deadline: ${m.deadline})`).join("\n")
      : "No active missions scheduled.";

    const calendarContext = calendarEvents && calendarEvents.length > 0
      ? calendarEvents.map((e: any) => `- ${e.summary} (${e.start?.dateTime || e.start?.date})`).join("\n")
      : "No scheduled calendar events.";

    const analyticsContext = analytics 
      ? `Success rate: ${analytics.executionSuccessRate || "N/A"}%. Start delay history: ${JSON.stringify(analytics.startDelays || [])}`
      : "Not enough historical analytics compiled yet.";

    const prompt = briefType === "morning"
      ? `Generate Today's Morning Brief for the user. Keep it calm, inspiring, and direct.
Missions:\n${missionsContext}
Calendar Events:\n${calendarContext}
Analytics:\n${analyticsContext}

Structure:
1. **Focus Window**: Suggest the absolute best times today for deep work.
2. **Primary Objective**: Highlight the ONE next action that must be taken.
3. **Risks**: Calmly warn about tight deadlines or schedule conflicts.
4. **Mindset check**: A brief, beautiful grounding sentence.`
      : `Generate an End-of-Day Review for the user.
Missions:\n${missionsContext}
Calendar Events:\n${calendarContext}
Analytics:\n${analyticsContext}

Structure:
1. **Completed Today**: Summarize milestones achieved.
2. **Postponements & Friction**: Highlight any delays and why they occurred.
3. **Calibration**: Offer 1-2 personalized tactical advice to improve tomorrow's start times.
4. **Tomorrow's Foundation**: Set up the single first task for tomorrow so they wake up with clarity.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are Momentum AI. Write in an elegant, editorial, minimalist style. Avoid exclamation points or generic hype.",
        temperature: 0.5,
      }
    });

    res.json({ brief: response.text });
  } catch (error: any) {
    console.log("Momentum Workspace Information: Briefing initialized fallback model.");
    const brief = getFallbackBrief(req.body.type || "morning", req.body.missions || [], req.body.calendarEvents || [], req.body.analytics);
    res.json({ brief });
  }
});

// --- VITE MIDDLEWARE & STATIC SERVING ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Momentum AI Full-Stack Server running on http://localhost:${PORT}`);
  });
}

startServer();
