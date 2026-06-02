import React from "react";

export default function EmptyState({ icon = "📭", title = "Data tidak ditemukan", description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-1">{title}</h3>
      {description && <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">{description}</p>}
      {action}
    </div>
  );
}