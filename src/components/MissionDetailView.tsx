import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  ArrowLeft, 
  Clock, 
  Calendar, 
  Play, 
  CheckSquare, 
  Square, 
  Plus, 
  X,
  FileText,
  Workflow
} from "lucide-react";
import { Mission, Task, Priority, MissionStatus } from "../types";

interface MissionDetailViewProps {
  mission: Mission;
  tasks: Task[];
  onBack: () => void;
  onToggleTask: (taskId: string) => void;
  onAddTask: (missionId: string, title: string) => void;
  onStartExecution: (mission: Mission) => void;
}

export default function MissionDetailView({
  mission,
  tasks,
  onBack,
  onToggleTask,
  onAddTask,
  onStartExecution
}: MissionDetailViewProps) {
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const missionTasks = tasks.filter(t => t.missionId === mission.id);

  const handleAddNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask(mission.id, newTaskTitle.trim());
    setNewTaskTitle("");
  };

  const completedTasksCount = missionTasks.filter(t => t.completed).length;
  const progressPercent = missionTasks.length > 0 
    ? Math.round((completedTasksCount / missionTasks.length) * 100) 
    : 0;

  return (
    <div id="mission-detail-container" className="space-y-8">
      {/* Back button and title bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-muted-grey hover:text-charcoal transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to board
        </button>
        
        <button
          onClick={() => onStartExecution(mission)}
          className="px-6 py-3 bg-amber-custom hover:bg-opacity-95 text-bone font-semibold text-sm tracking-tight rounded flex items-center gap-2 shadow-sm transition-all cursor-pointer"
        >
          Launch Prepared Workspace <Play className="w-4 h-4 fill-bone" />
        </button>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Core details column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-bone border border-border-custom rounded-lg p-8 space-y-6 shadow-sm">
            {/* Header Specs */}
            <div className="flex justify-between items-start pb-4 border-b border-border-custom">
              <div className="space-y-1">
                <span className="text-xs font-mono uppercase tracking-wider text-muted-grey">
                  {mission.category} Mission Roadmap
                </span>
                <h1 className="text-2xl md:text-3xl font-display font-bold text-charcoal tracking-tight">
                  {mission.title}
                </h1>
              </div>
              <span className={`px-2.5 py-1 text-xs font-mono rounded uppercase font-bold tracking-wide ${
                mission.priority === Priority.Urgent 
                  ? "bg-urgent-custom/10 text-urgent-custom" 
                  : "bg-amber-custom/10 text-amber-custom"
              }`}>
                {mission.priority}
              </span>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-muted-grey">Goal Objective</h3>
              <p className="text-sm font-light text-charcoal leading-relaxed">
                {mission.description}
              </p>
            </div>

            {/* AI Prioritizer Reasoning (Pillar Feature) */}
            <div className="bg-amber-custom/5 border-l-2 border-amber-custom p-5 rounded-r-md space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-wider text-charcoal flex items-center gap-1.5 font-bold">
                <Sparkles className="w-4 h-4 text-amber-custom" /> Priority Calibration Reason
              </h3>
              <p className="text-xs text-muted-grey leading-relaxed font-light">
                {mission.whyFirst}
              </p>
            </div>

            {/* Smart Milestones Progression */}
            <div className="space-y-4">
              <h3 className="text-xs font-mono uppercase tracking-wider text-muted-grey flex items-center gap-1.5">
                <Workflow className="w-4 h-4" /> AI Milestone Progression
              </h3>
              <div className="space-y-2.5">
                {mission.executionPlan?.map((planStep, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 bg-border-custom/25 rounded-md">
                    <span className="w-5 h-5 rounded-full bg-charcoal text-bone text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-xs text-charcoal leading-normal font-light">
                      {planStep}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar subtasks and resources */}
        <div className="space-y-6">
          {/* Progress gauge */}
          <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-3 shadow-sm">
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-grey">Execution Progress</h4>
            <div className="relative pt-1">
              <div className="flex mb-2 items-center justify-between text-xs font-mono">
                <span>{progressPercent}% Complete</span>
                <span>{completedTasksCount}/{missionTasks.length} Subtasks</span>
              </div>
              <div className="overflow-hidden h-1.5 text-xs flex rounded bg-border-custom">
                <div
                  style={{ width: `${progressPercent}%` }}
                  className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-amber-custom transition-all duration-500"
                />
              </div>
            </div>
          </div>

          {/* Subtasks checklists (Pillar Feature) */}
          <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-grey">Smart Action Checklist</h4>
            
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {missionTasks.map((task) => (
                <button
                  key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  className="w-full text-left flex items-start gap-2 text-xs p-1 hover:bg-border-custom/25 rounded transition-all cursor-pointer"
                >
                  {task.completed ? (
                    <CheckSquare className="w-4 h-4 text-amber-custom shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-border-custom shrink-0 mt-0.5" />
                  )}
                  <span className={`leading-tight font-light ${task.completed ? "line-through text-muted-grey" : "text-charcoal"}`}>
                    {task.title}
                  </span>
                </button>
              ))}

              {missionTasks.length === 0 && (
                <p className="text-xs text-muted-grey italic font-light">No micro-tasks assigned yet.</p>
              )}
            </div>

            {/* Add inline task form */}
            <form onSubmit={handleAddNewTask} className="flex gap-2 pt-2 border-t border-border-custom">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add subtask..."
                className="flex-1 bg-bone border border-border-custom rounded px-2.5 py-1.5 text-xs text-charcoal focus:ring-1 focus:ring-amber-custom focus:outline-none"
              />
              <button
                type="submit"
                className="px-3 bg-charcoal text-bone text-xs font-mono uppercase rounded hover:bg-opacity-95 cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>

          {/* Effort details and Resource cards */}
          <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-grey">Mission Parameters</h4>
            
            <div className="grid grid-cols-2 gap-4 border-b border-border-custom pb-4">
              <div className="space-y-1">
                <span className="text-[10px] text-muted-grey flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Duration
                </span>
                <p className="text-sm font-semibold text-charcoal">{mission.estimatedDuration} hrs</p>
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-muted-grey flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Deadline
                </span>
                <p className="text-sm font-semibold text-charcoal">
                  {new Date(mission.deadline).toLocaleDateString(undefined, { 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>

            {/* Resources list */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono uppercase tracking-wider text-muted-grey">Required workspace tools</span>
              <div className="flex flex-wrap gap-1.5">
                {mission.requiredResources?.map((res, i) => (
                  <span key={i} className="text-xs font-mono bg-border-custom/45 text-charcoal px-2 py-1 rounded">
                    {res}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
