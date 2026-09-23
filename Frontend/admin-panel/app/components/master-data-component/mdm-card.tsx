"use client";

import React, { ReactNode } from "react";
import { RefreshCw } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/app/components/ui/card";
import { Button } from "@/app/components/ui/button";

export interface MdmPresetItem {
  label: string;
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
}

export interface MdmCardProps {
  title: string;
  icon?: ReactNode;
  badge?: ReactNode | string;
  badgeVariant?: "success" | "neutral" | "warning";
  isLoading?: boolean;
  hasChanges?: boolean;
  isSaving?: boolean;
  onSave?: () => void;
  onReset?: () => void;
  presets?: MdmPresetItem[];
  headerRight?: ReactNode;
  children: ReactNode;
  className?: string;
}

export default function MdmCard({
  title,
  icon,
  badge = "Active",
  badgeVariant = "success",
  isLoading = false,
  hasChanges = false,
  isSaving = false,
  onSave,
  onReset,
  presets,
  headerRight,
  children,
  className = "",
}: MdmCardProps) {
  const getBadgeStyle = () => {
    switch (badgeVariant) {
      case "warning":
        return "text-amber-700 bg-amber-50 border-amber-200/60";
      case "neutral":
        return "text-neutral-700 bg-neutral-100 border-neutral-200";
      case "success":
      default:
        return "text-emerald-700 bg-emerald-50 border-emerald-200/60";
    }
  };

  return (
    <Card className={`bg-[#f8f8fc] rounded-[5px] border border-[#E2E8F0] shadow-2xs hover:border-[#CBD5E1] transition-colors overflow-visible relative ${className}`}>
      {/* Header */}
      <CardHeader className="py-2.5 px-4 bg-[#F1F5F9]/70 border-b border-[#E2E8F0] flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-2">
          {icon && <span className="text-slate-700">{icon}</span>}
          <CardTitle className="text-xs font-semibold text-slate-900">
            {title}
          </CardTitle>
        </div>

        <div className="flex items-center gap-2">
          {isLoading && (
            <RefreshCw className="w-3 h-3 text-slate-400 animate-spin" />
          )}

          {headerRight}

          {badge && (
            typeof badge === "string" ? (
              <span
                className={`text-[10px] font-medium border px-1.5 py-0.2 rounded ${getBadgeStyle()}`}
              >
                {badge}
              </span>
            ) : (
              badge
            )
          )}
        </div>
      </CardHeader>

      {/* Body Content */}
      <CardContent className="p-3.5 space-y-3 overflow-visible">
        {children}

        {/* Footer: Presets and/or Action Buttons */}
        {((presets && presets.length > 0) || hasChanges) && (
          <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-1.5">
            {/* Presets */}
            {presets && presets.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] font-medium text-slate-500 mr-1">
                  Presets:
                </span>
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    disabled={preset.disabled || isLoading || isSaving}
                    onClick={preset.onClick}
                    className={`text-[10px] px-2 py-0.5 rounded border font-medium transition cursor-pointer disabled:opacity-50 ${
                      preset.isActive
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-[#CBD5E1] hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}

            {/* Action buttons on change */}
            {hasChanges && onSave && (
              <div className="flex items-center gap-1.5 ml-auto">
                {onReset && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={onReset}
                    disabled={isSaving}
                    className="h-6 text-[10px] px-2 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100"
                  >
                    Cancel
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  onClick={onSave}
                  disabled={isSaving || isLoading}
                  className="h-6 text-[10px] px-2.5 bg-neutral-900 text-white hover:bg-neutral-800"
                >
                  {isSaving ? "Saving..." : "Save"}
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
