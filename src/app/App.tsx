import AgencyProvider from "../features/agency/AgencyProvider";
import { Routes } from "react-router-dom";
import AppRoutes from "./routes";

export default function App() {
  return <AgencyProvider><Routes>{AppRoutes}</Routes></AgencyProvider>;
}
