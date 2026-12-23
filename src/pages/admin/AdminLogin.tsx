import { Navigate } from "react-router-dom";
import SignIn from "../../components/SignIn";
import { useAgency } from "../../features/agency/context";

export default function AdminLogin() {
  const { member } = useAgency();
  return member?.admin && !member.suspended ? <Navigate to="/admin" replace /> : <SignIn staff />;
}
