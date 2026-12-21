import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Coffee, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../auth";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const signedInUser = await login(email, password);
      nav(signedInUser.role === "ADMIN" ? "/admin" : "/customer", { replace: true });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page"><form className="panel auth-card" onSubmit={submit}>
    <div className="auth-brand"><Coffee/><span>BREWPOINT</span></div>
    <span className="eyebrow">WELCOME BACK</span><h1>Sign in</h1><p>Access your Brewpoint account.</p>
    {error && <div className="alert">{error}</div>}
    <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email"/></label>
    <label>Password<div className="password-input-wrap"><input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} required autoComplete="current-password"/><button type="button" className="password-toggle" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></label>
    <button className="primary-btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    <small>New to Brewpoint? <Link to="/register">Create a user account</Link></small>
  </form></main>;
}
