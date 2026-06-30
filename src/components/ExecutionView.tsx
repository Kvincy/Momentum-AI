import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowLeft, 
  Clock, 
  Play, 
  Pause, 
  Square, 
  ExternalLink, 
  CheckCircle, 
  AlertCircle, 
  Settings, 
  Terminal,
  Compass,
  Sparkles,
  Layers,
  Monitor
} from "lucide-react";
import { Mission, Task, Category, MissionStatus } from "../types";

interface ExecutionViewProps {
  mission: Mission;
  tasks: Task[];
  onBack: () => void;
  onCompleteTask: (taskId: string) => void;
  onStopSession: (missionId: string, elapsedSeconds: number, delaySeconds: number) => void;
}

export default function ExecutionView({
  mission,
  tasks,
  onBack,
  onCompleteTask,
  onStopSession
}: ExecutionViewProps) {
  // Timer state
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [hasLaunched, setHasLaunched] = useState(false);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Filter tasks specific to this mission
  const missionTasks = tasks.filter(t => t.missionId === mission.id && !t.completed);

  // Time tracker
  useEffect(() => {
    if (isActive) {
      timerRef.current = setInterval(() => {
        setSeconds(s => s + 1);
      }, 1000);
    } else if (!isActive && timerRef.current) {
      clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive]);

  // Launch prepared workspace based on Category
  const getPreparedWorkspace = (category: Category) => {
    switch (category) {
      case Category.Coding:
        return [
          { name: "VS Code Editor", url: "vscode://", desc: "Local editor project workspace launcher" },
          { name: "GitHub Repository", url: "https://github.com", desc: "Source control issue tracker" },
          { name: "Figma UI Mockup", url: "https://figma.com", desc: "Product specifications and canvas design" },
          { name: "MDN Web Docs", url: "https://developer.mozilla.org", desc: "Technical standards API documentation" }
        ];
      case Category.Research:
        return [
          { name: "Google Docs Draft", url: "https://docs.google.com", desc: "Research outline draft and documentation" },
          { name: "Wikipedia Resource", url: "https://wikipedia.org", desc: "General knowledge directory search" },
          { name: "Miro Mind Map", url: "https://miro.com", desc: "Collaborative whiteboard outline" }
        ];
      case Category.Meeting:
        return [
          { name: "Google Meet Portal", url: "https://meet.google.com", desc: "Video conferencing meeting link" },
          { name: "Google Calendar Event", url: "https://calendar.google.com", desc: "Detailed schedule and notes description" },
          { name: "Meeting Notes Doc", url: "https://docs.google.com", desc: "Collaborative real-time notes outline" }
        ];
      case Category.Interview:
        return [
          { name: "Google Meet Room", url: "https://meet.google.com", desc: "Interview video call environment" },
          { name: "CoderPad Sandbox", url: "https://coderpad.io", desc: "Interactive programming whiteboard" },
          { name: "Resume Viewer", url: "https://docs.google.com", desc: "Candidate experience portfolio doc" }
        ];
      case Category.Email:
      case Category.Presentation:
        return [
          { name: "Gmail Draft Box", url: "https://mail.google.com", desc: "Email composer portal" },
          { name: "Google Slides Template", url: "https://slides.google.com", desc: "Slidedeck presentation builder" },
          { name: "Grammarly Assistant", url: "https://grammarly.com", desc: "Proofreading spelling check tools" }
        ];
      default:
        return [
          { name: "Google Drive folder", url: "https://drive.google.com", desc: "General cloud file storage" },
          { name: "Notion Scratchpad", url: "https://notion.so", desc: "Notes and documentation outline" }
        ];
    }
  };

  const tools = getPreparedWorkspace(mission.category);

  // Honest Launcher Attempt
  const handleLaunchWorkspace = () => {
    setHasLaunched(true);
    let blockedCount = 0;

    tools.forEach((tool, i) => {
      // Small timeout to circumvent quick browser popup blocking
      setTimeout(() => {
        try {
          const win = window.open(tool.url, "_blank");
          if (!win || win.closed || typeof win.closed === "undefined") {
            blockedCount++;
          }
        } catch (e) {
          blockedCount++;
        }
        
        if (i === tools.length - 1 && blockedCount > 0) {
          setPopupBlocked(true);
        }
      }, i * 150);
    });
  };

  // Stop session
  const handleStopAndSave = () => {
    // Calculate delays: seconds since mission creation
    const createdTime = new Date(mission.createdAt).getTime();
    const delaySeconds = Math.max(0, Math.round((Date.now() - createdTime) / 1000));
    
    setIsActive(false);
    onStopSession(mission.id, seconds, delaySeconds);
  };

  // Convert seconds to readable stopwatch
  const formatTime = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div id="execution-container" className="space-y-8">
      {/* Header Back Button */}
      <div className="flex justify-between items-center border-b border-border-custom pb-4">
        <button
          onClick={handleStopAndSave}
          className="flex items-center gap-2 text-sm text-muted-grey hover:text-charcoal transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Pause & Exit Execution Mode
        </button>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-custom animate-pulse" />
          <span className="text-xs font-mono uppercase tracking-wider text-charcoal">
            Active: {mission.title}
          </span>
        </div>
      </div>

      {/* Main Execution Split Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Core focus workspace tools */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-charcoal text-bone rounded-lg p-8 space-y-6 border border-charcoal shadow-xl relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono tracking-widest text-amber-custom uppercase font-semibold">
                EXECUTION COMMAND DECK
              </span>
              <Terminal className="w-4 h-4 text-muted-grey" />
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-display font-bold leading-tight">
                Preparing Workspace Environment...
              </h1>
              <p className="text-sm text-muted-grey font-light max-w-xl">
                We generate precise launcher manifests for your required files, codes, repositories, and notes so you face zero friction.
              </p>
            </div>

            {/* Launch button */}
            <div className="pt-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
              <button
                onClick={handleLaunchWorkspace}
                className="px-6 py-3 bg-amber-custom text-bone hover:bg-opacity-95 font-medium rounded text-sm font-mono tracking-wider flex items-center gap-2 cursor-pointer shadow-md"
              >
                LAUNCH PREPARED WORKSPACE <Play className="w-4 h-4 fill-bone" />
              </button>

              <p className="text-xs text-muted-grey font-mono">
                Category: {mission.category} • {tools.length} Tools compiled
              </p>
            </div>

            {/* Honest Browser Popup Notification */}
            <AnimatePresence>
              {hasLaunched && popupBlocked && (
                <motion.div
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  className="bg-urgent-custom/10 border border-urgent-custom/30 text-bone p-4 rounded-md flex gap-3 text-xs"
                >
                  <AlertCircle className="w-5 h-5 text-urgent-custom shrink-0 mt-0.5" />
                  <div className="space-y-1 text-muted-grey">
                    <h4 className="font-bold text-urgent-custom uppercase">Iframe Popup Restrictions Detected</h4>
                    <p className="font-light">
                      The browser blocked automatic pop-ups due to sandbox permissions. Rest assured, this is standard secure behaviour. Please use the direct workspace anchors listed below.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Compiled workspace links anchors */}
          <div className="space-y-3">
            <span className="text-xs font-mono uppercase tracking-wider text-muted-grey">Workspace anchors</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tools.map((tool, i) => (
                <a
                  key={i}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-bone border border-border-custom hover:border-amber-custom p-4 rounded-md flex justify-between items-start transition-all"
                >
                  <div className="space-y-1 pr-4">
                    <h4 className="text-sm font-display font-semibold text-charcoal">{tool.name}</h4>
                    <p className="text-xs text-muted-grey font-light leading-normal">{tool.desc}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted-grey shrink-0 mt-0.5" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Stopwatch Sidebar */}
        <div className="space-y-6">
          {/* Real-time Focus Timer card */}
          <div className="bg-bone border border-border-custom rounded-lg p-6 text-center space-y-6 shadow-sm">
            <span className="text-xs font-mono uppercase text-muted-grey block tracking-widest">
              Focus Stopwatch
            </span>

            <div className="text-5xl font-mono font-bold text-charcoal tracking-widest">
              {formatTime(seconds)}
            </div>

            {/* Timers controllers */}
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setIsActive(!isActive)}
                className="p-3 border border-border-custom hover:bg-border-custom/20 rounded-full transition-colors cursor-pointer"
              >
                {isActive ? <Pause className="w-4 h-4 text-charcoal" /> : <Play className="w-4 h-4 text-charcoal fill-charcoal" />}
              </button>

              <button
                onClick={handleStopAndSave}
                className="p-3 bg-urgent-custom text-bone hover:bg-opacity-95 rounded-full transition-colors cursor-pointer"
              >
                <Square className="w-4 h-4" />
              </button>
            </div>

            <p className="text-[10px] text-muted-grey font-mono leading-normal font-light">
              Stop and save will log your completion and elapsed stats directly into the Adaptive Learning metrics logs.
            </p>
          </div>

          {/* Active Starter Checklist */}
          <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
            <div className="space-y-1">
              <h4 className="text-xs font-mono uppercase tracking-wider text-muted-grey">Active Steps</h4>
              <p className="text-[10px] text-muted-grey font-light">
                Complete these micro-tasks first to lock in momentum.
              </p>
            </div>

            <div className="space-y-3">
              {missionTasks.slice(0, 4).map((task) => (
                <button
                  key={task.id}
                  onClick={() => onCompleteTask(task.id)}
                  className="w-full text-left flex items-start gap-2.5 text-xs p-2 hover:bg-border-custom/20 rounded border border-border-custom/40 transition-all cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4 text-border-custom shrink-0 mt-0.5" />
                  <span className="leading-tight text-charcoal font-light">{task.title}</span>
                </button>
              ))}

              {missionTasks.length === 0 && (
                <div className="p-4 bg-border-custom/25 rounded text-center text-xs text-muted-grey italic font-light">
                  All start tasks are complete! You are making exceptional speed.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
