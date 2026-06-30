import React from "react";
import { 
  User, 
  Mail, 
  Calendar, 
  LogOut, 
  Database, 
  Sparkles,
  ShieldAlert,
  Sliders,
  LogIn
} from "lucide-react";
import { User as FirebaseUser } from "firebase/auth";

interface SettingsViewProps {
  user: FirebaseUser | null;
  onLogin: () => void;
  onLogout: () => void;
  onResetSeedData: () => void;
}

export default function SettingsView({ 
  user, 
  onLogin, 
  onLogout, 
  onResetSeedData 
}: SettingsViewProps) {

  return (
    <div id="settings-container" className="max-w-2xl mx-auto space-y-8">
      {/* Editorial Header */}
      <div className="space-y-1">
        <h1 className="text-3xl font-display font-bold text-charcoal tracking-tight">Preferences & Sync</h1>
        <p className="text-muted-grey text-sm font-light">
          Manage your cloud database profiles, Google Calendar sync authorizations, and seed parameters.
        </p>
      </div>

      {/* Profile details */}
      <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-6 shadow-sm">
        <h3 className="text-xs font-mono uppercase tracking-wider text-muted-grey flex items-center gap-1.5 border-b border-border-custom pb-3">
          <Sliders className="w-4 h-4 text-amber-custom" /> Accounts Connection
        </h3>

        {user ? (
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-charcoal text-bone rounded-full flex items-center justify-center border border-border-custom text-xl font-display font-bold shadow-sm">
                {user.displayName?.[0] || user.email?.[0] || "?"}
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-display font-bold text-charcoal">{user.displayName || "Active Workspace Operator"}</h4>
                <p className="text-xs text-muted-grey font-mono flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> {user.email}
                </p>
              </div>
            </div>

            <div className="bg-amber-custom/5 border border-amber-custom/10 rounded p-4 flex gap-3 text-xs">
              <Calendar className="w-5 h-5 text-amber-custom shrink-0 mt-0.5" />
              <div className="space-y-1 text-muted-grey">
                <h4 className="font-bold text-charcoal uppercase">Google Workspace Sync Active</h4>
                <p className="font-light leading-relaxed">
                  Momentum AI has connected to your Google Calendar. We automatically suggested free focus blocks, commute travel times, and analyze upcoming milestone collision risks.
                </p>
              </div>
            </div>

            <button
              onClick={onLogout}
              className="px-5 py-2.5 border border-border-custom text-charcoal hover:bg-border-custom/20 text-xs font-mono uppercase tracking-wide rounded flex items-center gap-1.5 transition-all cursor-pointer"
            >
              Sign out of Google <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-center py-6 space-y-3">
              <ShieldAlert className="w-12 h-12 text-muted-grey mx-auto" />
              <div className="space-y-1 max-w-sm mx-auto">
                <h3 className="text-sm font-display font-bold text-charcoal">Demo Workspace Active</h3>
                <p className="text-xs text-muted-grey font-light leading-relaxed">
                  You are currently operating in our seed preview environment. Authenticate with Google to synchronize your personal Calendar events and establish persistent Firestore database entries.
                </p>
              </div>
            </div>

            <button
              onClick={onLogin}
              className="w-full py-3 bg-amber-custom hover:bg-opacity-95 text-bone font-medium rounded text-sm tracking-tight flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              Sign in with Google <LogIn className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Diagnostics / Reset Panel */}
      <div className="bg-bone border border-border-custom rounded-lg p-6 space-y-4 shadow-sm">
        <h3 className="text-xs font-mono uppercase tracking-wider text-muted-grey flex items-center gap-1.5 border-b border-border-custom pb-3">
          <Database className="w-4 h-4 text-urgent-custom" /> Seed Diagnostics
        </h3>
        <p className="text-xs text-muted-grey font-light leading-relaxed">
          If you want to clear your current progress metrics and restore the mock missions and analytics to showcase a full workspace presentation, run the reset seed task.
        </p>

        <button
          onClick={onResetSeedData}
          className="px-4 py-2 border border-urgent-custom/30 text-urgent-custom hover:bg-urgent-custom/5 text-xs font-mono uppercase tracking-wide rounded transition-all cursor-pointer"
        >
          Reset and Load Seed Workspace
        </button>
      </div>
    </div>
  );
}
