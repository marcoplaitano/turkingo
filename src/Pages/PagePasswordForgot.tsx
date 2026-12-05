
import { useState, type FormEvent } from "react"
import Title from "../Elements/Title"
import { useToast } from "../context/Toast"

interface PropsPagePasswordForgot {
  setShowThis: (show: boolean) => void;
}

export default function PagePasswordForgot({ setShowThis }: PropsPagePasswordForgot) {
  const toast = useToast();
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    toast("Work in progress", "info");
    setLoading(false);
    return;

    // try {
    //   const { error } = await DB_CLIENT.auth.resetPasswordForEmail(
    //     email,
    //     {
    //       // TODO: redirect to a page to write the new password.
    //       redirectTo: `${window.location.origin}/`
    //     }
    //   );
    //   if (error) {
    //     console.log("PASSWORD RESET ERROR:", error);
    //     throw error;
    //   }
    //   setMessage("If an account exists for this email, a recovery link will be sent.");
    // } catch (err: unknown) {
    //   if (err instanceof Error) {
    //     console.log(err.message);
    //   }
    //   toast("Unexpected error.", "error");
    // } finally {
    //   setLoading(false);
    // }
  }

  return (
    <>
      <header>
        <Title streakNum={null} streakFrozen={null}></Title>
      </header>

      <div className="auth-container">
        <div className="auth-card">
          <p>Enter your email to receive a recovery link.</p>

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
              />
            </div>

            {error && <div className="auth-error">{error}</div>}
            {message && <div className="auth-success">{message}</div>}

            <button className="auth-submit" disabled={loading}>
              {loading ? "Sending..." : "Send recovery email"}
            </button>
          </form>

          <div className="auth-switch">
            <p>{"You remember it? "}
              <a
                onClick={() => {
                  setEmail("");
                  setShowThis(false);
                }}
                aria-disabled={loading}
                className={loading && "disabled" || ""}
              >
                Back to login
              </a>
            </p>
          </div>
        </div>
      </div >
    </>
  );
}
