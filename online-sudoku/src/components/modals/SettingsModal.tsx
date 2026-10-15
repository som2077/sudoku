"use client";

import { useSudokuStore } from "@/store/useSudokuStore";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { analytics } from "@/lib/analytics";
import {
  Settings,
  ShieldAlert,
  CheckCircle2,
  Eye,
  Volume2,
  Clock,
  Sparkles,
  LayoutGrid,
  Columns,
} from "lucide-react";

export function SettingsModal() {
  const { activeModal, settings, closeModal, updateSettings } =
    useSudokuStore();
  const isOpen = activeModal === "settings";

  const options = [
    {
      key: "autoCheckMistakes" as const,
      label: "Auto-Check for Mistakes",
      desc: "Instantly highlight invalid placements in red.",
      icon: ShieldAlert,
    },
    {
      key: "mistakesLimit" as const,
      label: "3 Mistakes Limit",
      desc: "Game over after 3 mistakes. Turn off for unlimited free play.",
      icon: CheckCircle2,
    },
    {
      key: "highlightDuplicates" as const,
      label: "Highlight Duplicates",
      desc: "Highlight conflicting numbers in the same row, column, or block.",
      icon: Eye,
    },
    {
      key: "highlightArea" as const,
      label: "Highlight Row, Column & Block",
      desc: "Gently shade the relevant row, column, and 3x3 block.",
      icon: Eye,
    },
    {
      key: "highlightSameNumbers" as const,
      label: "Highlight Identical Numbers",
      desc: "Highlight all matching numbers across the board on selection.",
      icon: Sparkles,
    },
    {
      key: "autoRemoveNotes" as const,
      label: "Auto-Remove Candidate Notes",
      desc: "Automatically remove digits from pencil notes when a number is placed.",
      icon: Sparkles,
    },
    {
      key: "soundEnabled" as const,
      label: "Sound Effects",
      desc: "Crisp synthesizer tones for moves, erases, and victories.",
      icon: Volume2,
    },
    {
      key: "timerVisible" as const,
      label: "Timer Display",
      desc: "Display game elapsed timer in the top header.",
      icon: Clock,
    },
  ];

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeModal()}>
      <DialogContent className="max-h-[calc(100vh-3rem)] flex flex-col bg-white border border-slate-200/90 shadow-[0_25px_70px_rgba(0,0,0,0.18)] rounded-[28px] sm:max-w-[460px] p-6 sm:p-7">
        <DialogHeader className="space-y-1 pb-1 shrink-0 text-left">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-full bg-slate-100 flex items-center justify-center shadow-2xs shrink-0 border border-slate-200/60">
              <Settings className="h-4.5 w-4.5 text-slate-700" />
            </div>
            <DialogTitle className="text-xl font-bold text-slate-900 tracking-tight">
              Game Settings
            </DialogTitle>
          </div>
          <DialogDescription className="text-[13px] text-slate-500 font-normal leading-relaxed pt-0.5">
            Configure your gameplay layout, preferences, and visual aids.
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 flex flex-col gap-3.5 pt-2 pr-1.5 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:bg-slate-300 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent">
          {/* Layout Switcher (Popup vs Classic Side Panel) */}
          <div className="flex flex-col gap-2 p-3 bg-slate-50/80 rounded-2xl border border-slate-200/80 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                Control Layout
              </span>
              <span className="text-[11px] font-semibold text-blue-600">
                {settings.layoutMode === "sidebar"
                  ? "Classic Side Panel"
                  : "Cell Popup Keypad"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-200/70 rounded-xl">
              <button
                type="button"
                onClick={() => updateSettings({ layoutMode: "popup" })}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  settings.layoutMode !== "sidebar"
                    ? "bg-white text-slate-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                <span>Cell Popup</span>
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ layoutMode: "sidebar" })}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  settings.layoutMode === "sidebar"
                    ? "bg-white text-slate-950 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Columns className="h-3.5 w-3.5" />
                <span>Classic Side</span>
              </button>
            </div>
          </div>

          {/* Gameplay Preferences List */}
          <div className="flex flex-col divide-y divide-slate-100 pb-2">
            {options.map((opt) => {
              const Icon = opt.icon;
              const checked = settings[opt.key];

              return (
                <div
                  key={opt.key}
                  className="flex min-w-0 items-center justify-between gap-3 py-2.5 sm:py-3"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <Icon className="h-4 w-4 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-slate-900">
                        {opt.label}
                      </div>
                      <div className="text-[11.5px] text-slate-500 leading-snug font-normal mt-0.5">
                        {opt.desc}
                      </div>
                    </div>
                  </div>

                  <Switch
                    checked={checked}
                    onCheckedChange={(val) => {
                      updateSettings({ [opt.key]: val });
                      analytics.trackSettingsChanged(opt.key, val);
                    }}
                    className="shrink-0 cursor-pointer"
                  />
                </div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
