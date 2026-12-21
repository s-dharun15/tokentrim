import React from "react";

export default function Logo() {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="34"
        height="34"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://w3.org"
        aria-hidden="true"
        className="shrink-0 shadow-xs rounded-lg"
      >
        <defs>
          <linearGradient
            id="tokenTrimNavGrad"
            x1="0"
            y1="0"
            x2="32"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#059669" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" fill="url(#tokenTrimNavGrad)" />
        <rect x="7" y="8" width="18" height="3.5" rx="1.75" fill="#ffffff" />
        <rect x="7" y="14.25" width="13" height="3.5" rx="1.75" fill="#ffffff" />
        <rect x="7" y="20.5" width="8" height="3.5" rx="1.75" fill="#ffffff" />
        <circle cx="19.5" cy="22.25" r="2" fill="#34d399" />
      </svg>

      <div className="flex items-center gap-2">
        <span className="text-xl font-extrabold tracking-tight text-slate-900">
          Token<span className="font-semibold text-slate-800">Trim</span>
        </span>
        <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
          by Meterline
        </span>
      </div>
    </div>
  );
}
