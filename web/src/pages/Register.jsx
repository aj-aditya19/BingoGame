import { useState } from "react";
import { api } from "../services/api";
import MiniBoard from "../components/MiniBoard";
import { DEMO, cellsAt } from "../utils/demoCard";
import "../styles/Auth.css";

export default function Register({ onRegister, onLogin }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.password) {
      alert("Password is required");
      return;
    }

    if (form.password !== confirm) {
      setError("Passwords do not match");
      return;
    }

    try {
      const res = await api.register(form);
      if (res.success) {
        if (onRegister) onRegister(res.user || res.data?.user);
      } else {
        alert(res.message || "Registration failed");
      }
    } catch (err) {
      console.error("Registration error:", err);
      alert("Error registering. Check console for details.");
    }
  };

  return (
    <main className="page auth">
      <section>
        <p className="cap">Create account</p>
        <h1 className="auth-title dp">Take a seat.</h1>
        <div className="auth-art" aria-hidden="true">
          <MiniBoard
            size="sm"
            numbers={DEMO}
            marked={cellsAt([5, 6, 7, 8, 9, 3, 13])}
            decorative
          />
        </div>
      </section>

      <form className="auth-form" onSubmit={handleRegister}>
        <label className="auth-label" htmlFor="reg-name">
          Name
        </label>
        <input
          id="reg-name"
          className="auth-input"
          name="name"
          autoComplete="name"
          placeholder="Your name"
          onChange={handleChange}
          required
        />

        <label className="auth-label" htmlFor="reg-email">
          Email
        </label>
        <input
          id="reg-email"
          className="auth-input"
          name="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          onChange={handleChange}
          required
        />

        <label className="auth-label" htmlFor="reg-password">
          Password
        </label>
        <input
          id="reg-password"
          className="auth-input"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          onChange={handleChange}
          required
        />

        <label className="auth-label" htmlFor="reg-confirm">
          Confirm password
        </label>
        <input
          id="reg-confirm"
          className="auth-input"
          type="password"
          autoComplete="new-password"
          placeholder="Type it again"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
        />

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="btn btn--block">
          Create account
        </button>

        <p className="auth-alt">
          Have an account?{" "}
          <button
            type="button"
            className="link-ul auth-linkbtn"
            onClick={onLogin}
          >
            Log in
          </button>
        </p>
      </form>
    </main>
  );
}
