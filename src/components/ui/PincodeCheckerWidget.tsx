"use client";

import React, { useState } from "react";
import { CheckCircle2, MapPin, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface PincodeCheckerWidgetProps {
  variant?: "dark" | "light";
  className?: string;
  onVerified?: (pincode: string, area: string, extraFee: number) => void;
}

export function PincodeCheckerWidget({
  variant = "light",
  className,
  onVerified,
}: PincodeCheckerWidgetProps) {
  const [pincode, setPincode] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    serviceable: boolean;
    message: string;
    area?: string;
  } | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = pincode.replace(/\D/g, "").slice(0, 6);
    if (clean.length !== 6) {
      setResult({
        serviceable: false,
        message: "Please enter a valid 6-digit Indian pincode (e.g. 395007 for Surat, or any pan-India pincode).",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/pincodes/check?pincode=${clean}`);
      const data = await res.json();
      setResult({
        serviceable: Boolean(data.serviceable),
        message: data.message,
        area: data.zone?.area,
      });
      if (data.serviceable && data.zone && onVerified) {
        onVerified(data.zone.pincode, data.zone.area, data.zone.extraFee || 0);
      }
    } catch {
      setResult({
        serviceable: false,
        message: "Could not check pincode right now. Try 560038.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <form
        onSubmit={handleCheck}
        className={cn(
          "flex items-center gap-2 rounded-full border p-1.5 transition",
          variant === "dark"
            ? "border-cream-50/25 bg-charcoal-900/55 text-cream-50 backdrop-blur-md"
            : "border-charcoal-900/15 bg-cream-50 text-charcoal-900 shadow-sm"
        )}
      >
        <MapPin
          className={cn(
            "ml-3 h-4 w-4 shrink-0",
            variant === "dark" ? "text-gold-400" : "text-rose-deep"
          )}
        />
        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={pincode}
          onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter any Indian pincode (e.g. 395007)"
          aria-label="Check delivery area pincode"
          className={cn(
            "min-w-0 flex-1 bg-transparent text-xs sm:text-sm focus:outline-none",
            variant === "dark"
              ? "text-cream-50 placeholder:text-cream-200/60"
              : "text-charcoal-900 placeholder:text-charcoal-500"
          )}
        />
        <button
          type="submit"
          disabled={loading}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-xs font-medium transition",
            variant === "dark"
              ? "bg-gold-400 text-charcoal-900 hover:bg-gold-200"
              : "bg-charcoal-900 text-cream-50 hover:bg-rose-deep"
          )}
        >
          {loading ? "Checking..." : "Check"}
        </button>
      </form>

      {result && (
        <p
          className={cn(
            "mt-2 flex items-start gap-1.5 px-2 text-xs",
            result.serviceable
              ? variant === "dark"
                ? "text-sage-200"
                : "text-sage-700"
              : variant === "dark"
              ? "text-blush-200"
              : "text-rose-deep"
          )}
        >
          {result.serviceable ? (
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          ) : (
            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          )}
          <span>{result.message}</span>
        </p>
      )}
    </div>
  );
}
