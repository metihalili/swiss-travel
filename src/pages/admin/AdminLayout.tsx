import { Link, Outlet } from "react-router-dom";
import Brand from "../../components/layout/Brand";

export default function AdminLayout() {
  return (
    <div className="admin">
      <header className="site-header">
        <div className="wrap nav-row">
          <Brand />
          <Link to="/admin/offers">Manage offers</Link>
          <Link to="/">View site</Link>
        </div>
      </header>
      <main className="wrap py-10">
        <Outlet />
      </main>
    </div>
  );
}
