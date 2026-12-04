import '../style/PageAuth.css'

import type { FormEvent } from "react";
import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import App from "../App"
import Title from "../Elements/Title";
import { usePage } from '../context/PageContext';
import { useToast } from '../context/Toast';

export function AuthForm() {
  const toast = useToast();

  // Whether the page is showing form for login or register.
  const [isRegister, setIsRegister] = useState(false);
  // To show confirmation message instead of form.
  const [registrationDone, setRegistrationDone] = useState(false);

  // Form text input fields.
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // When true the input and buttons are disabled.
  const [loading, setLoading] = useState(false);

  const { signUp, signIn } = useAuth();

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();

    if (isRegister && password !== confirmPassword) {
      toast("Passwords do not match", "error");
      return;
    }

    if (password.length < 8) {
      toast("Password must contain at least 8 characters", "error");
      return;
    }

    setLoading(true);

    try {
      // SIGN UP
      if (isRegister) {
        const { data, error } = await signUp(email, password, username);
        if (error) {
          console.log("SIGNUP ERROR:", error);
          throw error;
        }
        if (data.user && data.user.identities?.length === 0) {
          toast("Account already exists.", "error");
          return;
        }
        if (!data.session)
          setRegistrationDone(true);
      }
      // SIGN IN
      else {
        const { error } = await signIn(email, password);
        if (error) {
          console.log("SIGNIN ERROR:", error);
          throw error;
        }
      }
    } catch (err: unknown) {
      if (err instanceof Error)
        console.log(err.message);
      toast("Unexpected error.", "error");
    } finally {
      setLoading(false);
    }
  }

  if (registrationDone)
    return (
      <>
        <header>
          <Title titleStreakNum={null} titleStreakFrozen={null}></Title>
        </header>
        <div className="auth-container">
          <p>Check your email to verify the account.</p>
          <p>Click on the link you find there.</p>
          <p>You can close this page.</p>
        </div>
      </>
    );

  return (
    <>
      <header>
        <Title titleStreakNum={null} titleStreakFrozen={null}></Title>
      </header>
      <div className="auth-container">

        <p>A no-subscription alternative to Duolingo for English–Turkish language exercises.</p>

        <div className="auth-card">

          <form onSubmit={handleSubmit}>

            {isRegister && (
              <div className="form-group">
                <input
                  id="input-username"
                  type="text"
                  placeholder="Choose username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  minLength={3}
                  required
                  disabled={loading}
                />
              </div>
            )}

            <div className="form-group">
              <input
                id="input-email"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <input
                id="input-password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={8}
                required
                disabled={loading}
              />
            </div>

            {isRegister && (
              <div className="form-group">
                <input
                  id="input-passwordConfirm"
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  required
                  disabled={loading}
                />
              </div>
            )}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "Please wait..." : isRegister ? "Sign up" : "Sign in"}
            </button>
          </form>


          <div className="auth-switch-mode">
            <p>{isRegister ? "Already have an account? " : "First time? "}
              <a onClick={() => {
                setIsRegister(!isRegister);
                setUsername("");
                setEmail("");
                setPassword("");
                setConfirmPassword("");
              }}
                aria-disabled={loading}
                className={loading && "disabled" || ""}
              >
                {isRegister ? "Sign in" : "Sign up"}
              </a>
            </p>
          </div>

          {!isRegister && (
            <div className="auth-forgot">
              <p>{"Forgot your password? "}
                <a
                  onClick={() => { console.log("IDK WHAT TO DO!!"); }}
                  aria-disabled={loading}
                  className={loading && "disabled" || ""}
                >
                  Reset it
                </a>
              </p>
            </div>
          )}
        </div>
      </div >
    </>
  );
}


export default function LoginPage() {
  const { user, loading } = useAuth();
  const { setCurrentPage } = usePage();

  if (loading)
    return <div className="loading">Loading...</div>
  if (user)
    return <App />
  else {
    setCurrentPage("Exercise");
    return <AuthForm />
  }
}
