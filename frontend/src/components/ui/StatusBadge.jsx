import React from "react";

const statusConfig = {
  IN_USE: { label: "Digunakan", className: "badge-in-use" },
  AVAILABLE: { label: "Tersedia", className: "badge-available" },
  MAINTENANCE: { label: "Maintenance", className: "badge-maintenance" },
  ACTIVE: { label: "Masih Digunakan", className: "badge-in-use" },
  RETURNED: { label: "Dikembalikan", className: "badge-available" },
};

export default function StatusBadge({ status }) {
  const config = statusConfig[status] || { label: status, className: "badge-available" };
  return <span className={config.className}>{config.label}</span>;
}