import { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import { auth } from "../../features/auth/auth.store";

export default function AdminLogin() {
  // useNavigate is used to redirect after successful login
  const nav = useNavigate();

  // useLocation gets the current URL (used for query params like ?next=...)
  const loc = useLocation();

  // nextPath determines where to redirect after login
  const nextPath = useMemo(() => {
    const sp = new URLSearchParams(loc.search);
    const next = sp.get("next");
    return next?.startsWith("/admin/offers?") ? next : "/admin/offers";
  }, [loc.search]);

  // state to store password input value
  const [password, setPassword] = useState("");

  // state to store error message
  const [error, setError] = useState<string | null>(null);

  // function triggered when form is submitted
  function onSubmit(e: React.FormEvent) {
    e.preventDefault(); // prevent page refresh
    setError(null); // reset error message

    // check admin password (can be changed)
    const ok = auth.login(password, "swiss123");

    // if password is incorrect
    if (!ok) {
      setError("Wrong password. Try again.");
      return;
    }

    // if login successful → redirect
    nav(nextPath);
  }

  return (
    <div className="mx-auto grid max-w-md gap-6 py-10">
      <div>
        <h1 className="text-2xl font-bold">Admin login</h1>
      </div>

      {/* login form */}
      <form
        onSubmit={onSubmit}
        className="max-w-md rounded-2xl border bg-white p-6"
      >
        <label htmlFor="password" className="text-sm font-semibold">Password</label>

        <div className="mt-2">
          <Input id="password" autoComplete="current-password" required
            value={password}
            onChange={(e) => setPassword(e.target.value)} // update state
            placeholder="Enter admin password"
            type="password"
          />
        </div>

        {/* show error message if exists */}
        {error ? (
          <p className="mt-3 text-sm text-red-600 font-semibold">{error}</p>
        ) : null}

        <div className="mt-5">
          <Button type="submit" className="w-full">
            Login
          </Button>
        </div>
      </form>
    </div>
  );
}