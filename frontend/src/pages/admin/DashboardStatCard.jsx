// src/pages/admin/DashboardStatCard.jsx
import React from "react";

/**
 * tone: "brand" | "success" | "warning" | "danger" | "info"
 * Giao diện lấy từ token (.va-card, .va-chip-icon, .va-stat) nên tự đổi theo light/dark.
 */
const DashboardStatCard = ({ title, value, icon, tone = "brand" }) => (
  <div className="va-card">
    <div className="va-stat">
      <div className="va-chip-icon" data-tone={tone} aria-hidden="true">
        {icon}
      </div>
      <div>
        <div className="va-stat__label">{title}</div>
        <div className="va-stat__value">{value}</div>
      </div>
    </div>
  </div>
);

export default DashboardStatCard;
