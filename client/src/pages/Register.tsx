import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Coffee, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../auth";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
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
      const newUser = await register(name, email, password);
      nav(newUser.role === "ADMIN" ? "/admin" : "/customer", { replace: true });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-page"><form className="panel auth-card" onSubmit={submit}>
    <div className="auth-brand"><Coffee/><span>BREWPOINT</span></div>
    <span className="eyebrow">JOIN BREWPOINT</span><h1>Create account</h1><p>Register as a customer to browse and preorder.</p>
    {error && <div className="alert">{error}</div>}
    <label>Full name<input value={name} onChange={e => setName(e.target.value)} required minLength={2}/></label>
    <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} required/></label>
    <label>Password<div className="password-input-wrap"><input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} required minLength={8}/><button type="button" className="password-toggle" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>{showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}</button></div></label>
    <button className="primary-btn" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
    <small>Already registered? <Link to="/login">Sign in</Link></small>
  </form></main>;
}
