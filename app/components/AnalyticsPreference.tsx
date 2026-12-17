"use client";

import { useEffect, useState } from "react";

const preferenceKey = "invlyra_analytics_optout";

export default function AnalyticsPreference() {
  const [disabled, setDisabled] = useState(false);
  useEffect(() => {
    try { setDisabled(localStorage.getItem(preferenceKey) === "true"); }
    catch { setDisabled(true); }
  }, []);

  function toggle() {
    const next = !disabled;
    if (next) {
      localStorage.setItem(preferenceKey, "true");
      localStorage.removeItem("invlyra_analytics_visitor");
      localStorage.removeItem("invlyra_analytics_pending");
    } else {
      localStorage.removeItem(preferenceKey);
    }
    setDisabled(next);
  }

  return <div className="mx-auto my-8 max-w-3xl rounded-2xl border border-black/[.08] bg-white p-5 text-[#18241b] dark:border-white/[.1] dark:bg-[#101612] dark:text-white"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-sm font-semibold">Anonymous site analytics</h2><p className="mt-1 max-w-xl text-xs leading-5 text-black/55 dark:text-white/55">{disabled ? "Analytics is disabled in this browser." : "Analytics is enabled in this browser. You can turn it off at any time."}</p></div><button type="button" onClick={toggle} className="min-h-10 rounded-xl border border-black/10 px-4 text-xs font-semibold dark:border-white/15">{disabled ? "Enable analytics" : "Disable analytics"}</button></div></div>;
}
