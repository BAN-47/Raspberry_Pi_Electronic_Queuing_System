"use client";

import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export default function HomePage() {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!supabase) return undefined;

    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  function switchMode(nextMode) {
    setMode(nextMode);
    setNotice(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setNotice(null);

    if (!supabase) {
      setNotice({ type: "error", text: "Add your Supabase URL and key to .env.local to enable sign in." });
      return;
    }

    setBusy(true);
    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;

        if (!data.session) {
          setNotice({
            type: "success",
            text: "Account created. Check your email for the confirmation link, then come back to sign in.",
          });
          setMode("login");
          setPassword("");
        } else {
          setNotice({ type: "success", text: "Your account is ready." });
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        setNotice({ type: "success", text: "You are signed in." });
      }
    } catch (error) {
      setNotice({ type: "error", text: error.message || "Something went wrong. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.auth.signOut();
    setNotice(error
      ? { type: "error", text: error.message }
      : { type: "success", text: "You have signed out." });
    setBusy(false);
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="CTU Naga Queue Portal home">
          <span className="brand-mark" aria-hidden="true"><span>Q</span></span>
          <span className="brand-copy"><strong>CTU NAGA</strong><small>QUEUE PORTAL</small></span>
        </a>
        <span className="topbar-note"><span className="status-dot" /> Student services</span>
      </header>

      <section className="auth-layout" aria-label="Queue portal account access">
        <div className="welcome-panel">
          <div className="eyebrow"><span className="eyebrow-line" /> CENTRAL VISAYAS</div>
          <h1>Your next step,<br /><em>made simpler.</em></h1>
          <p>Join the queue online and spend less time waiting. Sign in to continue to CTU Naga student services.</p>
          <div className="queue-preview" aria-label="Queue preview">
            <div className="preview-top"><span className="mini-pulse" /> NOW SERVING <span className="preview-live">LIVE</span></div>
            <div className="preview-number">Q-123</div>
            <div className="preview-bottom"><span>Window 01</span><span className="preview-arrow">↗</span></div>
          </div>
          <div className="welcome-foot"><span className="foot-star">✳</span> Clear steps. Better service.</div>
        </div>

        <div className="form-side">
          <div className="form-card">
            {user ? (
              <div className="signed-in-view">
                <div className="success-icon" aria-hidden="true">✓</div>
                <p className="form-kicker">ACCOUNT READY</p>
                <h2>You’re signed in.</h2>
                <p className="form-intro">Your queue portal session is active for <strong>{user.email}</strong>.</p>
                <div className="account-summary"><span className="summary-icon">@</span><span><small>Signed in as</small><strong>{user.email}</strong></span></div>
                <button className="primary-button" onClick={handleSignOut} disabled={busy}>
                  {busy ? "Signing out…" : "Sign out"}<span aria-hidden="true">↗</span>
                </button>
              </div>
            ) : (
              <>
                <div className="form-heading">
                  <div className="small-seal" aria-hidden="true">C<span>✳</span></div>
                  <p className="form-kicker">WELCOME TO CTU NAGA</p>
                  <h2>{mode === "login" ? "Good to see you." : "Create your account."}</h2>
                  <p className="form-intro">{mode === "login" ? "Sign in to access student services." : "Register to join the queue online."}</p>
                </div>

                <div className="mode-switch" role="tablist" aria-label="Account access">
                  <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "active" : ""} onClick={() => switchMode("login")}>Log in</button>
                  <button type="button" role="tab" aria-selected={mode === "register"} className={mode === "register" ? "active" : ""} onClick={() => switchMode("register")}>Register</button>
                </div>

                <form onSubmit={handleSubmit}>
                  {mode === "register" && (
                    <label className="field-label" htmlFor="full-name">
                      Full name
                      <input id="full-name" name="name" type="text" autoComplete="name" placeholder="Your name" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
                    </label>
                  )}
                  <label className="field-label" htmlFor="email">
                    Email address
                    <input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required />
                  </label>
                  <label className="field-label" htmlFor="password">
                    Password
                    <input id="password" name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder={mode === "login" ? "Enter your password" : "At least 8 characters"} minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
                  </label>
                  {notice && <p className={`notice ${notice.type}`} role="status">{notice.text}</p>}
                  <button className="primary-button" type="submit" disabled={busy}>
                    {busy ? "Please wait…" : mode === "login" ? "Log in to your account" : "Create account"}
                    {!busy && <span aria-hidden="true">↗</span>}
                  </button>
                </form>

                <p className="switch-copy">
                  {mode === "login" ? "New to the queue portal?" : "Already have an account?"}{" "}
                  <button type="button" onClick={() => switchMode(mode === "login" ? "register" : "login")}>
                    {mode === "login" ? "Register here" : "Log in"}
                  </button>
                </p>
                {!isSupabaseConfigured && <p className="config-hint">Supabase isn’t connected yet. Add the two environment values from <code>.env.example</code>.</p>}
              </>
            )}
          </div>
          <p className="form-foot">By continuing, you agree to use this portal for CTU Naga student services.</p>
        </div>
      </section>

      <footer className="page-footer"><span>© CTU Naga Queue Portal</span><span>Student services <b>·</b> Online</span></footer>
    </main>
  );
}
