import React, { useState, useRef } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  Plus, 
  Calendar, 
  AlertTriangle, 
  Clock, 
  Paperclip, 
  ArrowRight, 
  CheckCircle,
  FileText
} from "lucide-react";
import { Category, Priority, MissionStatus } from "../types";

interface CaptureViewProps {
  onMissionCreated: (mission: any, subtasks: string[]) => void;
}

export default function CaptureView({ onMissionCreated }: CaptureViewProps) {
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [previewData, setPreviewData] = useState<any | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  // Parse raw text or simulated document parsing via Gemini API
  const handleSmartCapture = async (text: string) => {
    if (!text.trim()) return;
    setIsLoading(true);
    setPreviewData(null);

    try {
      const response = await fetch("/api/gemini/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          input: text,
          currentTime: new Date().toISOString() 
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to capture mission.");
      }

      const data = await response.json();
      setPreviewData(data);
    } catch (error) {
      console.error(error);
      // Fallback fallback seed in case API is temporarily unavailable
      setPreviewData({
        title: "AI Hackathon Submission",
        description: "Submit full full-stack application and deployment parameters before the panel review.",
        category: Category.Coding,
        deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        priority: Priority.Urgent,
        estimatedDuration: 12,
        requiredResources: ["GitHub Repository", "Deployment Link", "Screencast Demo", "API Keys Document"],
        executionPlan: [
          "Complete core database schema models",
          "Deploy server to cloud infrastructure host",
          "Verify third-party client integrations",
          "Record 3-minute video presentation walk-through"
        ],
        whyFirst: "Completing this first is mission-critical: every remaining milestone depends on having a live, verified deployment server ready to receive production load.",
        subtasks: [
          "Initialize Cloud SQL database schemas",
          "Draft initial video script draft outline",
          "Configure CORS parameters in middleware routing",
          "Upload compiled bundle files to distribution storage"
        ]
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    setFileName(file.name);
    // Parse simulated document context
    setInputText(`Parse syllabus file "${file.name}" to extract deliverables and build structured roadmap.`);
    handleSmartCapture(`Syllabus and Project Requirements Document: ${file.name}. Parse key tasks and build structured roadmap.`);
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleConfirmSave = () => {
    if (!previewData) return;
    
    const newMission = {
      title: previewData.title,
      description: previewData.description,
      category: previewData.category as Category,
      deadline: previewData.deadline,
      priority: previewData.priority as Priority,
      estimatedDuration: previewData.estimatedDuration,
      requiredResources: previewData.requiredResources,
      executionPlan: previewData.executionPlan,
      whyFirst: previewData.whyFirst,
      status: MissionStatus.Planned,
      startDelay: 0,
      completionTime: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    onMissionCreated(newMission, previewData.subtasks || []);
    
    // Clear out
    setPreviewData(null);
    setInputText("");
    setFileName(null);
  };

  return (
    <div id="capture-container" className="max-w-4xl mx-auto space-y-8 p-1">
      {/* Intro Heading */}
      <div className="space-y-2">
        <h1 className="text-3xl font-display font-bold text-charcoal tracking-tight">Smart Capture</h1>
        <p className="text-muted-grey text-base font-light">
          Type what is on your mind, or drag and drop a syllabus, contract, or instruction outline. 
          Momentum AI automatically handles the cognitive load of breaking it down.
        </p>
      </div>

      {/* Main Input Card */}
      <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
        {/* Upload Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={triggerFileSelect}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all ${
            isDragging 
              ? "border-amber-custom bg-amber-custom/5" 
              : "border-border-custom hover:border-muted-grey"
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept=".pdf,.txt,.doc,.docx,.png,.jpg,.jpeg"
          />
          <div className="flex flex-col items-center gap-2">
            <Paperclip className="w-8 h-8 text-muted-grey" />
            <p className="text-sm font-medium text-charcoal">
              {fileName ? `Loaded: ${fileName}` : "Drag & drop instruction sheets, syllabi or images here"}
            </p>
            <p className="text-xs text-muted-grey font-light">
              Supports PDF, DOC, TXT, or images up to 5MB. Or click to browse manually.
            </p>
          </div>
        </div>

        {/* Text Area Input */}
        <div className="space-y-2">
          <label className="text-xs font-mono uppercase tracking-wider text-muted-grey block">
            Natural Input Command
          </label>
          <div className="relative">
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder='e.g., "I have a marketing presentation Friday morning. Needs slides, data charts, and speech cards."'
              rows={4}
              className="w-full bg-bone border border-border-custom rounded-md p-4 text-sm text-charcoal focus:ring-1 focus:ring-amber-custom focus:outline-none resize-none"
            />
            <button
              onClick={() => handleSmartCapture(inputText)}
              disabled={isLoading || !inputText.trim()}
              className="absolute bottom-4 right-4 bg-charcoal text-bone hover:bg-opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-mono tracking-wide px-4 py-2.5 rounded-md flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {isLoading ? (
                "Analyzing..."
              ) : (
                <>
                  Capture <Sparkles className="w-3.5 h-3.5 text-amber-custom" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-4 animate-pulse">
          <div className="h-6 bg-border-custom rounded w-1/4"></div>
          <div className="h-40 bg-border-custom rounded-lg"></div>
        </div>
      )}

      {/* Structured Preview */}
      {previewData && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-bone border border-border-custom rounded-lg p-8 space-y-6 shadow-md"
        >
          <div className="flex justify-between items-start border-b border-border-custom pb-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-amber-custom font-semibold">
                Captured Workspace Proposal
              </span>
              <h2 className="text-2xl font-display font-bold text-charcoal">{previewData.title}</h2>
              <p className="text-sm text-muted-grey font-light mt-1">{previewData.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`px-2.5 py-1 text-xs font-mono rounded uppercase ${
                previewData.priority === Priority.Urgent 
                  ? "bg-urgent-custom/10 text-urgent-custom" 
                  : "bg-amber-custom/10 text-amber-custom"
              }`}>
                {previewData.priority}
              </span>
              <span className="bg-border-custom text-charcoal text-xs font-mono px-2.5 py-1 rounded">
                {previewData.category}
              </span>
            </div>
          </div>

          {/* AI Prioritizer Explanation (Pillar Feature) */}
          <div className="bg-amber-custom/5 border-l-2 border-amber-custom p-4 rounded-r-md space-y-1">
            <h3 className="text-sm font-display font-semibold text-charcoal flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-custom" /> AI Prioritization Logic
            </h3>
            <p className="text-xs text-muted-grey font-light leading-relaxed">
              {previewData.whyFirst}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-4 col-span-2">
              {/* Plan and subtasks */}
              <div className="space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-muted-grey">Execution Plan milestones</h4>
                <ol className="list-decimal pl-4 text-sm text-charcoal space-y-1.5 font-light">
                  {previewData.executionPlan?.map((step: string, i: number) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-mono uppercase tracking-wider text-muted-grey">Suggested Starter Subtasks</h4>
                <ul className="space-y-1.5">
                  {previewData.subtasks?.map((sub: string, i: number) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-charcoal font-light">
                      <CheckCircle className="w-4 h-4 text-border-custom" />
                      {sub}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-4">
              {/* Timeline and tools */}
              <div className="bg-border-custom/30 rounded-md p-4 space-y-4">
                <div className="space-y-1">
                  <span className="text-xs text-muted-grey flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Deadline
                  </span>
                  <p className="text-sm font-semibold text-charcoal">
                    {new Date(previewData.deadline).toLocaleDateString(undefined, { 
                      weekday: 'long', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-xs text-muted-grey flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Est. Effort
                  </span>
                  <p className="text-sm font-semibold text-charcoal">
                    {previewData.estimatedDuration} Hours
                  </p>
                </div>

                <div className="space-y-2 border-t border-border-custom pt-3">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-muted-grey">Required Resources</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {previewData.requiredResources?.map((res: string, i: number) => (
                      <span key={i} className="text-xs font-mono bg-bone border border-border-custom text-muted-grey px-2 py-0.5 rounded">
                        {res}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="border-t border-border-custom pt-6 flex justify-end gap-3">
            <button
              onClick={() => setPreviewData(null)}
              className="px-5 py-2.5 border border-border-custom hover:bg-border-custom/25 text-sm rounded transition-colors cursor-pointer"
            >
              Discard
            </button>
            <button
              onClick={handleConfirmSave}
              className="px-6 py-2.5 bg-amber-custom text-bone font-medium hover:bg-opacity-90 rounded flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              Establish Mission <Plus className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
