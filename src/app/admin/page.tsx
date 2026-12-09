"use client";

import React from "react";
import AdminAuthGate from "@/components/admin/AdminAuthGate";
import AdminDashboard from "@/components/admin/AdminDashboard";

export default function AdminPage() {
  return (
    <AdminAuthGate>
      {(logout) => <AdminDashboard onLogout={logout} />}
    </AdminAuthGate>
  );
}
