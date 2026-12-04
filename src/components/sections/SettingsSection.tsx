import React, { useState } from "react";
import {
  Sun,
  Moon,
  RotateCcw,
  Save,
  CheckCircle2,
  Bell,
  Shield,
} from "lucide-react";
import { ThemeMode } from "../../types/dashboard";
import { FormInput } from "../ui/FormInput";

interface SettingsSectionProps {
  theme: ThemeMode;
  onThemeChange: (theme: ThemeMode) => void;
  onResetDemoData: () => void;
}

export const SettingsSection: React.FC<SettingsSectionProps> = React.memo(
  ({ theme, onThemeChange, onResetDemoData }) => {
    const [workspaceName, setWorkspaceName] = useState("Vanguard Enterprise OS");
    const [adminEmail, setAdminEmail] = useState("alex.morgan@vanguard.os");
    const [timezone, setTimezone] = useState("UTC-05:00 (America/New_York)");
    const [emailAlerts, setEmailAlerts] = useState(true);
    const [slaWarnings, setSlaWarnings] = useState(true);
    const [savedBanner, setSavedBanner] = useState<string | null>(null);

    const handleSaveSettings = (e: React.FormEvent) => {
      e.preventDefault();
      setSavedBanner("Workspace settings saved and synchronized.");
      window.setTimeout(() => setSavedBanner(null), 3500);
    };

    const handleReset = () => {
      onResetDemoData();
      setSavedBanner(
        "Demo dataset restored to initial enterprise defaults."
      );
      window.setTimeout(() => setSavedBanner(null), 3500);
    };

    return (
      <section
        aria-labelledby="settings-heading"
        className="space-y-6"
      >
        <div className="bg-white dark:bg-[#111827] rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xs p-6">
          <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
            <h2
              id="settings-heading"
              className="text-lg font-bold text-slate-900 dark:text-slate-50"
            >
              Workspace &amp; Interface Settings
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Configure organization metadata, appearance preferences, alert rules, and local storage persistence.
            </p>
          </div>

          {savedBanner && (
            <div
              role="status"
              aria-live="polite"
              className="mt-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center gap-2 text-xs font-medium text-emerald-900 dark:text-emerald-200"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{savedBanner}</span>
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Organization Form */}
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Shield
                  className="w-4 h-4 text-blue-600 dark:text-blue-400"
                  aria-hidden="true"
                />
                <span>Organization Profile</span>
              </h3>

              <FormInput
                id="settings-workspace-name"
                label="Workspace Name"
                required
                value={workspaceName}
                onChange={setWorkspaceName}
              />

              <FormInput
                id="settings-admin-email"
                type="email"
                label="Primary Administrator Email"
                required
                value={adminEmail}
                onChange={setAdminEmail}
              />

              <FormInput
                id="settings-timezone"
                as="select"
                label="Reporting Timezone"
                value={timezone}
                onChange={setTimezone}
                options={[
                  {
                    label: "UTC-08:00 (America/Los_Angeles)",
                    value: "UTC-08:00 (America/Los_Angeles)",
                  },
                  {
                    label: "UTC-05:00 (America/New_York)",
                    value: "UTC-05:00 (America/New_York)",
                  },
                  {
                    label: "UTC+00:00 (Europe/London)",
                    value: "UTC+00:00 (Europe/London)",
                  },
                  {
                    label: "UTC+01:00 (Europe/Zurich)",
                    value: "UTC+01:00 (Europe/Zurich)",
                  },
                  {
                    label: "UTC+09:00 (Asia/Tokyo)",
                    value: "UTC+09:00 (Asia/Tokyo)",
                  },
                ]}
              />

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-2xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Save Organization Profile</span>
              </button>
            </form>

            {/* Theme & Data Management */}
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Appearance &amp; Theme Mode
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  Select your preferred interface color scheme. Changes persist across browser sessions.
                </p>

                <div
                  role="group"
                  aria-label="Color theme mode"
                  className="mt-3 grid grid-cols-2 gap-3"
                >
                  <button
                    type="button"
                    onClick={() => onThemeChange("light")}
                    aria-pressed={theme === "light"}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      theme === "light"
                        ? "border-blue-600 bg-blue-50/70 text-blue-950 dark:bg-blue-950/40 dark:text-blue-200 dark:border-blue-500"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                    }`}
                  >
                    <Sun
                      className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold">Light Mode</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        Alabaster slate &amp; crisp white
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => onThemeChange("dark")}
                    aria-pressed={theme === "dark"}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      theme === "dark"
                        ? "border-blue-500 bg-blue-950/60 text-blue-100"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300 hover:border-slate-300"
                    }`}
                  >
                    <Moon
                      className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs font-semibold">Dark Mode</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        Deep obsidian navy
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Bell
                    className="w-4 h-4 text-blue-600 dark:text-blue-400"
                    aria-hidden="true"
                  />
                  <span>Automated Alert Rules</span>
                </h3>

                <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 cursor-pointer">
                  <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    Notify when project status transitions to At Risk
                  </span>
                  <input
                    type="checkbox"
                    checked={slaWarnings}
                    onChange={(e) => setSlaWarnings(e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 cursor-pointer">
                  <span className="text-xs font-medium text-slate-800 dark:text-slate-200">
                    Send weekly executive revenue &amp; client digest
                  </span>
                  <input
                    type="checkbox"
                    checked={emailAlerts}
                    onChange={(e) => setEmailAlerts(e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                  />
                </label>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    Reset Workspace Demo State
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Restore all modified clients, projects, and tasks to their initial state.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset Demo Data</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);

SettingsSection.displayName = "SettingsSection";
