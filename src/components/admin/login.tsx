"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

export function AdminLogin() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    try {
      const { error: authError } = await createClient().auth.signInWithPassword({ email: String(data.get("email")), password: String(data.get("password")) });
      if (authError) { setError("Email atau kata sandi tidak dapat digunakan. Coba lagi."); return; }
      router.replace("/admin");
      router.refresh();
    } catch { setError("Layanan masuk belum tersedia. Coba lagi nanti."); }
    finally { setPending(false); }
  }
  return <form onSubmit={login} className="admin-login-form">{error && <p role="alert">{error}</p>}<label>Email<input name="email" type="email" autoComplete="username" required /></label><label>Kata sandi<input name="password" type="password" autoComplete="current-password" required /></label><button className="merch-button" disabled={pending}>{pending ? "Masuk…" : "Masuk"}</button></form>;
}
