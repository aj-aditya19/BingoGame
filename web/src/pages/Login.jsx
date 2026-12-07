import React, { useState } from "react";
import { api } from "../services/api";
import MiniBoard from "../components/MiniBoard";
import { DEMO, cellsAt } from "../utils/demoCard";
import "../styles/Auth.css";

const Login = ({ onLogin, onRegister, onForgotPassword }) => {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    const res = await api.login(form);
    if (res.success) {
      onLogin(res.user || res.data?.user);
    }
  };

  return (
    <main className="page auth">
      <section>
        <p className="cap">Log in</p>
        <h1 className="auth-title dp">Welcome back.</h1>
        <div className="auth-art" aria-hidden="true">
          <MiniBoard
            size="sm"
            numbers={DEMO}
            marked={cellsAt([5, 6, 7, 8, 9, 3, 13])}
            decorative
          />
        </div>
      </section>

      <form className="auth-form" onSubmit={handleLogin}>
        <label className="auth-label" htmlFor="login-email">
          Email
        </label>
        <input
          id="login-email"
          className="auth-input"
          name="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
        />

        <label className="auth-label" htmlFor="login-password">
          Password
        </label>
        <input
          id="login-password"
          className="auth-input"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={form.password}
          onChange={handleChange}
        />

        <p className="auth-note">
          In case login failed: enter email as password. For example: if email
          is "john@example.com", use "john" as the password.
        </p>

        <div className="auth-row">
          <button
            type="button"
            className="link-ul link-ul--sm"
            onClick={onForgotPassword}
          >
            Forgot password?
          </button>
        </div>

        <button type="submit" className="btn btn--block">
          Log in
        </button>

        <p className="auth-alt">
          New here?{" "}
          <button
            type="button"
            className="link-ul auth-linkbtn"
            onClick={onRegister}
          >
            Create account
          </button>
        </p>
      </form>
    </main>
  );
};

export default Login;
