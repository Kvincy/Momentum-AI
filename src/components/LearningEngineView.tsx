import React from "react";
import { 
  Sparkles, 
  BarChart, 
  Clock, 
  Calendar, 
  Percent, 
  AlertTriangle,
  Flame,
  LayoutGrid
} from "lucide-react";
import { ResponsiveContainer, BarChart as RechartsBarChart, Bar, XAxis, YAxis, Tooltip, AreaChart, Area } from "recharts";
import { LearningAnalytics } from "../types";

interface LearningEngineViewProps {
  analytics: LearningAnalytics | null;
}

export default function LearningEngineView({ analytics }: LearningEngineViewProps) {
  // Check if history actually exists or if we should show the honest empty state
  const hasHistory = analytics && 
    analytics.startDelays.length > 0 && 
    analytics.completionTimes.length > 0;

  // Render beautiful charts if data is present
  const delayChartData = hasHistory ? analytics.startDelays.map((val, idx) => ({
    name: `Task ${idx + 1}`,
    delay: Math.round(val / 60) // minutes
  })) : [];

  const hourChartData = hasHistory ? analytics.productiveHours.map((count, hour) => ({
    hour: `${hour}:00`,
    completions: count
  })) : [];

  return (
    <div id="analytics-container" className="space-y-8">
      {/* Editorial Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-display font-bold text-charcoal tracking-tight">Adaptive Learning Engine</h1>
        <p className="text-muted-grey text-sm font-light">
          Momentum studies your execution habits—start delays, estimation accuracy, and productivity windows—to continually optimize your planning.
        </p>
      </div>

      {!hasHistory ? (
        /* Honest empty state as requested */
        <div className="border border-border-custom bg-bone rounded-lg p-12 text-center max-w-xl mx-auto space-y-4 shadow-sm">
          <AlertTriangle className="w-12 h-12 text-amber-custom mx-auto" />
          <div className="space-y-1">
            <h3 className="text-lg font-display font-bold text-charcoal">Not enough history yet</h3>
            <p className="text-sm text-muted-grey font-light leading-relaxed">
              To calibrate charts and trend reports, the Learning Engine requires active history log events. Complete 1 or 2 missions to activate the intelligence reports.
            </p>
          </div>
          <div className="pt-2">
            <div className="inline-block px-3 py-1 bg-border-custom text-charcoal text-xs font-mono rounded">
              Awaiting active workspace metrics
            </div>
          </div>
        </div>
      ) : (
        /* Rich dashboard populated by actual tracked events */
        <div className="space-y-8">
          
          {/* Key Stat Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-bone border border-border-custom rounded-lg p-5 space-y-1.5 shadow-sm">
              <span className="text-[10px] text-muted-grey uppercase tracking-widest font-mono flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> Start Inertia Delay
              </span>
              <p className="text-2xl font-display font-bold text-charcoal">
                {Math.round(analytics.startDelays.reduce((a,b)=>a+b, 0) / analytics.startDelays.length / 60)} Mins
              </p>
              <p className="text-[10px] text-muted-grey font-light">Average delay before clicking 'Start'</p>
            </div>

            <div className="bg-bone border border-border-custom rounded-lg p-5 space-y-1.5 shadow-sm">
              <span className="text-[10px] text-muted-grey uppercase tracking-widest font-mono flex items-center gap-1">
                <Percent className="w-3.5 h-3.5" /> Success Rate
              </span>
              <p className="text-2xl font-display font-bold text-charcoal">
                {analytics.executionSuccessRate}%
              </p>
              <p className="text-[10px] text-muted-grey font-light">Completed vs abandoned missions</p>
            </div>

            <div className="bg-bone border border-border-custom rounded-lg p-5 space-y-1.5 shadow-sm">
              <span className="text-[10px] text-muted-grey uppercase tracking-widest font-mono flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-custom" /> Launch Kit usage
              </span>
              <p className="text-2xl font-display font-bold text-charcoal">
                {analytics.launchKitUsage} Sessions
              </p>
              <p className="text-[10px] text-muted-grey font-light">Missions launched in Execution Mode</p>
            </div>

            <div className="bg-bone border border-border-custom rounded-lg p-5 space-y-1.5 shadow-sm">
              <span className="text-[10px] text-muted-grey uppercase tracking-widest font-mono flex items-center gap-1">
                <BarChart className="w-3.5 h-3.5 text-urgent-custom" /> Estimation accuracy
              </span>
              <p className="text-2xl font-display font-bold text-charcoal">
                {analytics.estimationErrors.length > 0 
                  ? `${Math.abs(Math.round(analytics.estimationErrors.reduce((a,b)=>a+b,0) / analytics.estimationErrors.length * 10)) / 10}h error`
                  : "Calibrating..."}
              </p>
              <p className="text-[10px] text-muted-grey font-light">Average variation from planned budget</p>
            </div>
          </div>

          {/* Graphical Analytics Blocks */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Start Inertia Trend */}
            <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
              <div className="space-y-1">
                <h3 className="text-sm font-display font-bold text-charcoal">Start Delay Trend (Minutes)</h3>
                <p className="text-xs text-muted-grey font-light">Tracks the reduction of starting friction across historical attempts.</p>
              </div>

              <div className="h-48 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={delayChartData}>
                    <defs>
                      <linearGradient id="colorDelay" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C8762A" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#C8762A" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#6B6864" fontSize={9} />
                    <YAxis stroke="#6B6864" fontSize={9} />
                    <Tooltip contentStyle={{ background: "#F7F5F1", borderColor: "#E4E1DA", fontSize: 11 }} />
                    <Area type="monotone" dataKey="delay" stroke="#C8762A" strokeWidth={1.5} fillOpacity={1} fill="url(#colorDelay)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Hourly Completion map */}
            <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
              <div className="space-y-1">
                <h3 className="text-sm font-display font-bold text-charcoal">Hourly Completion Heatmap</h3>
                <p className="text-xs text-muted-grey font-light">Highlights the exact hours of the day when execution density peaks.</p>
              </div>

              <div className="h-48 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsBarChart data={hourChartData}>
                    <XAxis dataKey="hour" stroke="#6B6864" fontSize={9} />
                    <YAxis stroke="#6B6864" fontSize={9} />
                    <Tooltip contentStyle={{ background: "#F7F5F1", borderColor: "#E4E1DA", fontSize: 11 }} />
                    <Bar dataKey="completions" fill="#1B1B1D" radius={[2, 2, 0, 0]} />
                  </RechartsBarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Behavior trends bullet points */}
          <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
            <h3 className="text-sm font-display font-bold text-charcoal flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-custom" /> Calibrated Habit Patterns
            </h3>
            <div className="divide-y divide-border-custom">
              {analytics.habitPatterns.map((trend, i) => (
                <div key={i} className="py-3 text-sm font-light text-charcoal flex gap-2 items-center">
                  <span className="w-1.5 h-1.5 bg-amber-custom rounded-full" />
                  {trend}
                </div>
              ))}

              {analytics.postponedCategories.length > 0 && (
                <div className="py-3 text-sm font-light text-charcoal flex gap-2 items-center">
                  <span className="w-1.5 h-1.5 bg-urgent-custom rounded-full" />
                  High postponement risk detected on Category: <strong className="font-semibold text-urgent-custom">{analytics.postponedCategories.join(", ")}</strong>. We recommend capturing these tasks as micro-actions under 5 minutes.
                </div>
              )}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
