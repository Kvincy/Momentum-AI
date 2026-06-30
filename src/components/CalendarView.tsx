import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Sparkles, 
  Calendar, 
  Clock, 
  MapPin, 
  Compass, 
  CheckCircle, 
  AlertTriangle,
  ArrowRight
} from "lucide-react";

interface CalendarViewProps {
  calendarEvents: any[];
  onAddFocusBlock: (summary: string, startTime: string, endTime: string) => void;
}

export default function CalendarView({ calendarEvents, onAddFocusBlock }: CalendarViewProps) {
  const [synced, setSynced] = useState(true);

  // Suggested Focus blocks (Pillar Feature: Calendar Intelligence)
  const suggestedFocusBlocks = [
    {
      summary: "AI Focus: Draft Project Spec",
      start: "2026-06-30T13:00:00-07:00",
      end: "2026-06-30T15:00:00-07:00",
      reason: "This 2-hour window contains zero meeting overlaps and aligns with your highest productive hours."
    },
    {
      summary: "AI Focus: Refactor Middlewares",
      start: "2026-06-30T16:00:00-07:00",
      end: "2026-06-30T17:30:00-07:00",
      reason: "Post-lunch window is open. Blocked to avoid late-afternoon distraction inertia."
    }
  ];

  const handleBookBlock = (block: any) => {
    onAddFocusBlock(block.summary, block.start, block.end);
    alert(`Focus block booked: ${block.summary}! Syncing to Google Calendar API...`);
  };

  return (
    <div id="calendar-container" className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-display font-bold text-charcoal tracking-tight">Calendar Intelligence</h1>
          <p className="text-muted-grey text-sm font-light">
            We overlay your Google Calendar schedule with empty focus blocks and calculate travel coordinates using Maps APIs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Real-time Schedule */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
            <h3 className="text-xs font-mono uppercase tracking-wider text-muted-grey flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-amber-custom" /> Live Agenda Overlay
            </h3>

            <div className="divide-y divide-border-custom">
              {calendarEvents.map((event, i) => {
                const isMeeting = event.summary.toLowerCase().includes("meet") || event.summary.toLowerCase().includes("synch");
                return (
                  <div key={i} className="py-4 flex justify-between items-start">
                    <div className="space-y-1">
                      <h4 className="text-sm font-display font-bold text-charcoal">{event.summary}</h4>
                      <p className="text-xs text-muted-grey font-mono flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> 
                        {new Date(event.start?.dateTime || event.start?.date).toLocaleTimeString(undefined, {
                          hour: "numeric",
                          minute: "2-digit"
                        })} - {new Date(event.end?.dateTime || event.end?.date).toLocaleTimeString(undefined, {
                          hour: "numeric",
                          minute: "2-digit"
                        })}
                      </p>
                    </div>

                    {isMeeting && (
                      <span className="text-[10px] font-mono uppercase tracking-wider text-amber-custom bg-amber-custom/5 border border-amber-custom/25 px-2 py-0.5 rounded">
                        Interactive Synch
                      </span>
                    )}
                  </div>
                );
              })}

              {calendarEvents.length === 0 && (
                <p className="text-sm text-muted-grey italic font-light text-center py-8">
                  No scheduled events found. Connect your Google Workspace Account.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Focus Blocks Recommender Sidebar */}
        <div className="space-y-6">
          <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase text-muted-grey">Calendar AI Suggestions</span>
              <h3 className="text-base font-display font-bold text-charcoal">Suggested Free Focus Zones</h3>
              <p className="text-xs text-muted-grey font-light leading-relaxed">
                Momentum tracks meeting layouts and proposes designated blocks in your open schedule.
              </p>
            </div>

            <div className="space-y-4">
              {suggestedFocusBlocks.map((block, i) => (
                <div key={i} className="bg-amber-custom/5 border border-amber-custom/20 rounded p-4 space-y-3">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-charcoal">{block.summary}</h4>
                    <p className="text-[10px] text-muted-grey font-mono">
                      {new Date(block.start).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })} - 
                      {new Date(block.end).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
                    </p>
                  </div>
                  <p className="text-xs text-muted-grey font-light leading-normal">
                    {block.reason}
                  </p>
                  <button
                    onClick={() => handleBookBlock(block)}
                    className="w-full py-1.5 bg-charcoal hover:bg-opacity-95 text-bone text-xs font-mono uppercase tracking-wider rounded transition-all cursor-pointer"
                  >
                    Hold Focus Block
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Maps calculations card */}
          <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-3 shadow-sm">
            <h4 className="text-xs font-mono uppercase tracking-wider text-muted-grey flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-urgent-custom" /> Maps Travel Estimator
            </h4>
            <div className="p-3 bg-urgent-custom/5 rounded border border-urgent-custom/20 text-xs text-charcoal font-light leading-relaxed">
              Your next meeting location requires **25 minutes commute time** in heavy traffic. Momentum AI will proactively nudge you at **12:35 PM** to make leave coordinates without delay.
            </div>
            <p className="text-[9px] text-muted-grey font-mono text-center">
              Powered by Google Maps Routes API
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
