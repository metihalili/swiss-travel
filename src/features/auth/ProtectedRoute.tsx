import type { PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";
import { useAgency } from "../agency/context";

export default function ProtectedRoute({ children }: PropsWithChildren) {
  const { member, pending } = useAgency();
  if (pending) return <p className="status-line" role="status">Checking staff access…</p>;
  if (!member?.admin || member.suspended) return <Navigate to="/admin/login" replace />;
  return children;
}
