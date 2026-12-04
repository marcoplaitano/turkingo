import '../style/PageAuth.css'

import type { FormEvent } from "react";
import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import App from "../App"
import Title from "../Elements/Title";

export function AuthForm() {
  const [isRegister, setIsRegister] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const { signUp, signIn } = useAuth();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (isRegister && password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      if (isRegister) {
        const { data, error } = await signUp(email, password)
        if (error)
          throw error;

        if (data.session) {
          console.log("WHAT TO DO NOW????");
        } else {
          setMessage("Check your email to verify your account. You can close this page.");
        }
      } else {
        const { error } = await signIn(email, password);

        if (error)
          throw error;
      }
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <header>
        <Title titleStreakNum={null} titleStreakFrozen={null}></Title>
      </header>
      <div className="auth-container">
        <div className="auth-card">

          <div className="auth-header">
            <h1>
              {isRegister ? "Create account" : "Sign in"}
            </h1>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              {/* <label htmlFor="email">Email address</label> */}
              <input
                id="email"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              {/* <label htmlFor="password">Password</label> */}
              <input
                id="password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  isRegister ? "new-password" : "current-password"
                }
                minLength={8}
                required
              />
            </div>

            {isRegister && (
              <div className="form-group">
                {/* <label htmlFor="confirmPassword">Confirm password</label> */}
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
            )}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {message && (
              <div className="auth-success" role="status">{message}</div>
            )}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"}
            </button>
          </form>

          <br />

          <div className="auth-switch-mode">
            <p>{isRegister ? "Already have an account? " : "First time? "}
              <a
                onClick={() => {
                  setIsRegister(!isRegister)
                  setError("")
                  setMessage("")
                }}
              >
                {isRegister ? "Sign in" : "Create account"}
              </a>.
            </p>
          </div>

          {!isRegister && (
            <div className="auth-forgot">
              <p>Forgot your password? <a
                onClick={() => { console.log("IDK WHAT TO DO!!"); }}
              >Reset it</a>.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}


export default function LoginPage() {
  const { user, loading } = useAuth();

  if (loading)
    return <div className="loading">Loading...</div>
  if (user)
    // return <AuthForm />
    return <App />
  return <AuthForm />
}
