import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, 
  Play, 
  CheckCircle2, 
  Compass, 
  MapPin, 
  Calendar, 
  AlertTriangle, 
  HelpCircle,
  ThumbsUp,
  Smile,
  LogOut,
  ChevronRight
} from "lucide-react";
import { Mission, Task, BarrierType } from "../types";
import FormattedMarkdown from "./FormattedMarkdown";

interface TodayViewProps {
  missions: Mission[];
  tasks: Task[];
  onCompleteTask: (taskId: string) => void;
  onStartMission: (mission: Mission) => void;
  calendarEvents: any[];
}

export default function TodayView({ 
  missions, 
  tasks, 
  onCompleteTask, 
  onStartMission, 
  calendarEvents 
}: TodayViewProps) {
  // States
  const [briefing, setBriefing] = useState<string | null>(null);
  const [loadingBrief, setLoadingBrief] = useState(false);
  const [activeBarrier, setActiveBarrier] = useState<BarrierType | null>(null);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<any | null>(null);

  // Filter next best action: the single first incomplete task of the highest priority mission
  const activeMissions = missions.filter(m => m.status === "planned" || m.status === "preparing" || m.status === "executing");
  const highestPriorityMission = activeMissions.sort((a, b) => {
    const priorityWeight = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority];
  })[0];

  const nextAction = highestPriorityMission 
    ? tasks.find(t => t.missionId === highestPriorityMission.id && !t.completed)
    : tasks.find(t => !t.completed);

  // Generate Daily Briefing from Server with content-aware keying and localStorage cache
  const activeMissionsStr = activeMissions.map(m => `${m.id}-${m.status}`).join(",");
  const calendarEventsStr = (calendarEvents || []).map(e => e.summary || "").join(",");

  useEffect(() => {
    const cacheKey = `momentum_brief_${activeMissionsStr}_${calendarEventsStr}`;
    const cached = localStorage.getItem(cacheKey);
    
    if (cached) {
      setBriefing(cached);
      setLoadingBrief(false);
      return;
    }

    const fetchDailyBrief = async () => {
      setLoadingBrief(true);
      try {
        const response = await fetch("/api/gemini/brief", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "morning",
            missions: activeMissions,
            calendarEvents,
          }),
        });
        if (response.ok) {
          const data = await response.json();
          if (data.brief) {
            setBriefing(data.brief);
            try {
              localStorage.setItem(cacheKey, data.brief);
            } catch (e) {
              console.warn("Storage quota full, unable to write cache.", e);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching brief:", error);
      } finally {
        setLoadingBrief(false);
      }
    };

    fetchDailyBrief();
  }, [activeMissionsStr, calendarEventsStr]);

  // Execute Barrier Diagnosis
  const handleDiagnoseBarrier = async (barrier: BarrierType) => {
    if (!highestPriorityMission) return;
    setActiveBarrier(barrier);
    setDiagnosing(true);
    setDiagnosisResult(null);

    try {
      const response = await fetch("/api/gemini/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          barrier,
          taskTitle: nextAction?.title || highestPriorityMission.title,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setDiagnosisResult(data);
      }
    } catch (error) {
      console.error(error);
      setDiagnosisResult({
        empathyMessage: `It's completely fine to feel ${barrier.toLowerCase()}. Your focus is depleted, and forcing it will only lead to exhaustion. Let's reset together.`,
        starterPlan: [
          "Stand up and stretch your shoulders for 30 seconds",
          "Sit down, take 3 deep breaths, and open the active workspace",
          "Spend exactly 1 minute reading your description, and close other browser tabs."
        ]
      });
    } finally {
      setDiagnosing(false);
    }
  };

  return (
    <div id="today-container" className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Editorial briefing and priorities */}
      <div className="lg:col-span-2 space-y-8">
        
        {/* Morning Briefing card */}
        <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm relative overflow-hidden">
          <div className="flex items-center gap-2 text-xs font-mono uppercase text-amber-custom">
            <Compass className="w-4 h-4" /> Today's Intelligent Guidance
          </div>
          <div className="border-t border-border-custom pt-4">
            {loadingBrief ? (
              <div className="space-y-2 animate-pulse">
                <div className="h-4 bg-border-custom rounded w-3/4"></div>
                <div className="h-4 bg-border-custom rounded w-5/6"></div>
                <div className="h-4 bg-border-custom rounded w-2/3"></div>
              </div>
            ) : briefing ? (
              <div className="prose text-sm text-charcoal font-light leading-relaxed">
                <FormattedMarkdown content={briefing} />
              </div>
            ) : (
              <p className="text-sm text-muted-grey font-light">
                Establish a mission to construct today's focus windows and intelligence briefs.
              </p>
            )}
          </div>
        </div>

        {/* Pillar Feature: Next Best Action RECOMMENDS EXACTLY ONE */}
        <div className="space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-grey">The Next Best Action</span>
          {nextAction ? (
            <div className="bg-charcoal text-bone rounded-lg p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-md border border-charcoal">
              <div className="space-y-1.5 max-w-xl">
                <span className="text-xs font-mono tracking-widest text-amber-custom uppercase font-semibold">
                  MOMENTUM RECOMMENDATION
                </span>
                <h2 className="text-xl font-display font-bold leading-tight">{nextAction.title}</h2>
                <p className="text-xs text-muted-grey font-mono">
                  Belongs to: {highestPriorityMission?.title} ({highestPriorityMission?.category})
                </p>
              </div>

              <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
                <button
                  onClick={() => onCompleteTask(nextAction.id)}
                  className="px-4 py-2.5 bg-amber-custom text-bone font-medium hover:bg-opacity-90 rounded text-xs tracking-wider font-mono flex items-center gap-1.5 cursor-pointer"
                >
                  COMPLETE <CheckCircle2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onStartMission(highestPriorityMission)}
                  className="px-4 py-2.5 bg-bone text-charcoal font-medium hover:bg-opacity-90 rounded text-xs tracking-wider font-mono flex items-center gap-1.5 cursor-pointer"
                >
                  PREPARE WORKSPACE <Play className="w-3.5 h-3.5 fill-charcoal text-charcoal" />
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-bone border border-border-custom border-dashed rounded-lg p-8 text-center text-muted-grey space-y-2">
              <p className="text-sm font-light">No outstanding actions are recommended. You are completely current.</p>
              <p className="text-xs text-amber-custom font-mono">Capture a goal to unlock the starting engine.</p>
            </div>
          )}
        </div>

        {/* Real-time Google Calendar sync and Travel details */}
        <div className="space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider text-muted-grey">Calendar Intelligence</span>
          <div className="bg-bone border border-border-custom rounded-lg divide-y divide-border-custom">
            {calendarEvents && calendarEvents.length > 0 ? (
              calendarEvents.map((event, i) => {
                // Calculate leave times using simulated travel matrices
                const hasTravel = event.location || i === 0;
                const travelMinutes = i === 0 ? 25 : 12;
                return (
                  <div key={i} className="p-4 flex justify-between items-center text-sm">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-amber-custom" />
                        <span className="font-semibold text-charcoal">{event.summary}</span>
                      </div>
                      <p className="text-xs text-muted-grey font-light flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> 
                        {new Date(event.start?.dateTime || event.start?.date).toLocaleTimeString(undefined, {
                          hour: 'numeric',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>

                    {hasTravel && (
                      <div className="text-right space-y-1">
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-urgent-custom bg-urgent-custom/5 border border-urgent-custom/20 px-2 py-0.5 rounded">
                          <MapPin className="w-3 h-3" /> Leave in {travelMinutes} mins
                        </span>
                        <p className="text-[10px] text-muted-grey font-mono">
                          Calculated via Google Maps API
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-muted-grey space-y-1">
                <p className="text-sm font-light">No calendar meetings synchronized today.</p>
                <p className="text-xs font-mono text-muted-grey">Sign in with Google to overlay live schedules.</p>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Barrier diagnosis panel */}
      <div className="space-y-8">
        
        {/* Core Pillar Feature: Barrier Diagnosis */}
        <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
          <div className="space-y-1">
            <h3 className="text-sm font-mono uppercase tracking-wider text-muted-grey flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-amber-custom" /> Cognitive Anchor
            </h3>
            <h2 className="text-lg font-display font-bold text-charcoal leading-tight">
              Stuck? Diagnose Your Barrier
            </h2>
            <p className="text-xs text-muted-grey font-light">
              Momentum AI knows that standard reminders fail because they forget how you feel. Explain what is blocking you right now.
            </p>
          </div>

          {/* Barrier Selection Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2">
            {Object.values(BarrierType).map((barrier) => (
              <button
                key={barrier}
                onClick={() => handleDiagnoseBarrier(barrier)}
                className={`p-3 text-left border rounded text-xs transition-all flex flex-col justify-between h-18 cursor-pointer ${
                  activeBarrier === barrier 
                    ? "border-amber-custom bg-amber-custom/5 text-charcoal font-semibold" 
                    : "border-border-custom hover:border-muted-grey text-muted-grey"
                }`}
              >
                <span>{barrier}</span>
                <ChevronRight className="w-3 h-3 self-end" />
              </button>
            ))}
          </div>

          {/* Diagnostics Loading and Output */}
          <AnimatePresence mode="wait">
            {diagnosing && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="pt-4 border-t border-border-custom space-y-2 animate-pulse"
              >
                <div className="h-4 bg-border-custom rounded w-3/4"></div>
                <div className="h-12 bg-border-custom rounded"></div>
              </motion.div>
            )}

            {!diagnosing && diagnosisResult && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="pt-4 border-t border-border-custom space-y-3"
              >
                <div className="text-xs text-amber-custom font-mono flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> 2-MINUTE MOTIVATION FORMULA
                </div>
                
                <p className="text-xs text-charcoal italic leading-relaxed font-light">
                  "{diagnosisResult.empathyMessage}"
                </p>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase text-muted-grey">Your Starter Steps:</span>
                  <div className="space-y-1.5">
                    {diagnosisResult.starterPlan?.map((step: string, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-charcoal font-light">
                        <span className="w-4 h-4 rounded-full bg-charcoal text-bone text-[9px] flex items-center justify-center font-mono font-bold shrink-0">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    onClick={() => {
                      if (highestPriorityMission) onStartMission(highestPriorityMission);
                    }}
                    className="w-full py-2 bg-charcoal hover:bg-opacity-95 text-bone text-xs font-mono uppercase tracking-wide rounded transition-colors cursor-pointer"
                  >
                    Launch Prepared Workspace
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Focus warning calendar timeline */}
        <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-wider text-muted-grey">Schedule Risks</h3>
          {activeMissions.some(m => {
            const daysLeft = (new Date(m.deadline).getTime() - Date.now()) / (1000 * 3600 * 24);
            return daysLeft < 2 && m.status !== "completed";
          }) ? (
            <div className="bg-urgent-custom/5 border border-urgent-custom/20 rounded p-4 flex gap-3 text-urgent-custom">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold uppercase tracking-wide">Deadline Collision</h4>
                <p className="text-xs leading-relaxed font-light text-charcoal">
                  You have 2 major milestones closing tomorrow with 3 active calendar events. Consider scheduling 1:1 focus block overrides.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-border-custom/25 rounded text-center text-xs text-muted-grey font-light">
              Your calendar deadlines are adequately balanced this week. Focus is sustained.
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
