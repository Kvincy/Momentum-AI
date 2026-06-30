import React from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  Clock, 
  Calendar, 
  ArrowUpRight, 
  Plus, 
  Grid, 
  ListTodo,
  CheckCircle2
} from "lucide-react";
import { Mission, Category, Priority, MissionStatus } from "../types";

interface MissionsViewProps {
  missions: Mission[];
  onSelectMission: (missionId: string) => void;
  onNavigateToCapture: () => void;
}

export default function MissionsView({ 
  missions, 
  onSelectMission, 
  onNavigateToCapture 
}: MissionsViewProps) {

  // Sort missions: highest priority and urgent items first, then explain via AI
  const sortedMissions = [...missions].sort((a, b) => {
    const priorityWeight = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
    return priorityWeight[b.priority] - priorityWeight[a.priority];
  });

  return (
    <div id="missions-container" className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold text-charcoal tracking-tight">Mission Board</h1>
          <p className="text-muted-grey text-sm font-light">
            Sovereign planning without the clutter. Sorted intelligently by immediate leverage, not random queues.
          </p>
        </div>
        <button
          onClick={onNavigateToCapture}
          className="px-5 py-2.5 bg-amber-custom hover:bg-opacity-95 text-bone font-medium text-sm rounded flex items-center gap-2 shadow-sm transition-all cursor-pointer"
        >
          New Mission <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* AI Prioritizer Banner (Core Feature) */}
      <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-3 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-custom">
          <Sparkles className="w-4 h-4" /> AI Prioritizer Engine
        </div>
        <div className="border-t border-border-custom pt-3">
          <p className="text-sm text-charcoal font-light leading-relaxed">
            Unlike static lists that organize by timestamp, Momentum sorts your workspace by **leverage**. We highlight tasks where completion unlock other bottlenecks or where start-friction represents psychological resistance.
          </p>
        </div>
      </div>

      {/* List / Cards Layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedMissions.map((mission) => {
          const isUrgent = mission.priority === Priority.Urgent;
          return (
            <motion.div
              key={mission.id}
              whileHover={{ y: -3 }}
              className="bg-bone border border-border-custom hover:border-muted-grey rounded-lg p-6 flex flex-col justify-between h-72 shadow-sm transition-all"
            >
              <div className="space-y-4">
                {/* Meta details */}
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono bg-border-custom text-charcoal px-2.5 py-0.5 rounded">
                    {mission.category}
                  </span>
                  <span className={`text-[10px] font-mono font-bold uppercase tracking-wide px-2.5 py-0.5 rounded ${
                    isUrgent 
                      ? "bg-urgent-custom/10 text-urgent-custom" 
                      : "bg-amber-custom/10 text-amber-custom"
                  }`}>
                    {mission.priority}
                  </span>
                </div>

                {/* Title & desc */}
                <div className="space-y-1.5">
                  <h3 className="text-lg font-display font-bold text-charcoal tracking-tight leading-snug line-clamp-2">
                    {mission.title}
                  </h3>
                  <p className="text-xs text-muted-grey font-light line-clamp-3 leading-relaxed">
                    {mission.description}
                  </p>
                </div>
              </div>

              {/* Footer specs */}
              <div className="border-t border-border-custom pt-4 mt-4 space-y-3">
                <div className="flex justify-between items-center text-xs font-mono text-muted-grey">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {mission.estimatedDuration} Hrs
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> 
                    {new Date(mission.deadline).toLocaleDateString(undefined, { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className={`text-xs font-mono uppercase ${
                    mission.status === MissionStatus.Completed 
                      ? "text-charcoal font-semibold flex items-center gap-1" 
                      : "text-muted-grey font-light"
                  }`}>
                    {mission.status === MissionStatus.Completed && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-charcoal" />
                    )}
                    {mission.status}
                  </span>
                  
                  <button
                    onClick={() => onSelectMission(mission.id)}
                    className="text-xs font-mono text-amber-custom hover:text-charcoal flex items-center gap-0.5 transition-colors cursor-pointer"
                  >
                    Open Roadmap <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}

        {sortedMissions.length === 0 && (
          <div className="col-span-full bg-bone border border-border-custom border-dashed rounded-lg p-12 text-center text-muted-grey space-y-3">
            <ListTodo className="w-12 h-12 text-border-custom mx-auto" />
            <h3 className="text-lg font-display font-semibold text-charcoal">No current missions</h3>
            <p className="text-sm font-light max-w-sm mx-auto leading-relaxed">
              Eliminate task stress right now. Type or drag a project requirement document into our Smart Capture module to prepare.
            </p>
            <div className="pt-2">
              <button
                onClick={onNavigateToCapture}
                className="px-4 py-2 bg-charcoal text-bone text-xs font-mono uppercase tracking-wide rounded hover:bg-opacity-90 transition-colors cursor-pointer"
              >
                Launch Smart Capture
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
