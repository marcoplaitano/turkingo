import '../style/PageAuth.css'

import type { FormEvent } from "react";
import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import App from "../App"
import Title from "../Elements/Title";
import { usePage } from '../context/PageContext';
import { useToast } from '../context/Toast';
import { DB_CLIENT } from '../globals';
import PagePasswordForgot from './PagePasswordForgot';
import Loader from '../Elements/Loader';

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
  const [showPasswordForgot, setShowPasswordForgot] = useState(false);

  const { signUp, signIn } = useAuth();

  async function isUsernameAvailable(username: string): Promise<boolean> {
    const { data, error } = await DB_CLIENT.rpc(
      "is_username_available",
      { p_username: username }
    );
    if (error)
      throw error;
    return data;
  }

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
        const available = await isUsernameAvailable(username.trim());
        if (!available) {
          toast("Username already taken", "error");
          return;
        }
        const { data, error } = await signUp(email, password, username.trim());
        if (error) {
          console.log("SIGNUP ERROR:", error);
          throw error;
        }
        if (data.user && data.user.identities?.length === 0) {
          toast("Email already registered! Sign in.", "error");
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

  if (showPasswordForgot)
    return (
      <PagePasswordForgot setShowThis={setShowPasswordForgot} />
    );

  if (registrationDone)
    return (
      <>
        <header>
          <Title streakNum={null} streakFrozen={null}></Title>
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
        <Title streakNum={null} streakFrozen={null}></Title>
      </header>
      <div className="auth-container">

        <div className="text-rotator">
          <p>Learn Turkish. No subscription, no catch.</p>
          <p>Türkçe öğren. Abonelik yok, sürpriz yok.</p>
        </div>

        <div className="auth-card">

          {isRegister && (
            <div className="form-group">
              <input
                id="input-username"
                name="username"
                type="text"
                placeholder="Choose username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                minLength={3}
                maxLength={20}
                pattern="[a-zA-Z0-9_]+"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                required
                disabled={loading}
              />
            </div>
          )}

          <form onSubmit={handleSubmit}>

            <div className="form-group">
              <input
                id="input-email"
                name="email"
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
                name="password"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={8}
                maxLength={20}
                spellCheck={false}
                required
                disabled={loading}
              />
            </div>

            {isRegister && (
              <div className="form-group">
                <input
                  id="input-passwordConfirm"
                  name="passwordConfirm"
                  type="password"
                  placeholder="Confirm password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={20}
                  spellCheck={false}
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
                  onClick={() => { setShowPasswordForgot(true); }}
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
    return (
      <>
        <header>
          <Title streakNum={null} streakFrozen={null}></Title>
        </header>
        <Loader></Loader>
      </>
    );
  if (user)
    return <App />
  else {
    setCurrentPage("Exercise");
    return <AuthForm />
  }
}
