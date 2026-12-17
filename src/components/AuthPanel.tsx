"use client";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AuthPanel() {
  const [mode, setMode] = useState<"login"|"register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase = createClient();
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { full_name: name }, emailRedirectTo: `${location.origin}/auth/callback` }
        });
        if (error) throw error;
        setMessage("Kayıt isteğiniz alındı. E-posta doğrulaması açıksa gelen kutunuzu kontrol edin.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        location.reload();
      }
    } catch (err) { setMessage(err instanceof Error ? err.message : "İşlem tamamlanamadı."); }
    finally { setBusy(false); }
  }
  return <main className="auth-shell">
    <section className="hero">
      <div className="brand"><span className="brand-mark">P</span><span>PAEM10 <b>AKADEMİ</b></span></div>
      <p className="eyebrow">HEDEFİNE BİR ADIM DAHA YAKLAŞ</p>
      <h1>Başarı, doğru hazırlıkla başlar.</h1>
      <p className="hero-copy">Deneme sınavları, soru bankası ve gelişimini takip edebileceğin kişisel çalışma alanın.</p>
      <div className="hero-points"><span>✓ Süreli denemeler</span><span>✓ Net ve sonuç takibi</span><span>✓ Kişisel öğrenci paneli</span></div>
    </section>
    <section className="auth-card">
      <div className="tabs"><button className={mode==="register"?"selected":""} onClick={()=>setMode("register")}>Hesap oluştur</button><button className={mode==="login"?"selected":""} onClick={()=>setMode("login")}>Giriş yap</button></div>
      <h2>{mode==="register"?"Aramıza katıl":"Tekrar hoş geldin"}</h2><p className="muted">PAEM10 Akademi hesabına güvenli şekilde eriş.</p>
      <form onSubmit={submit}>
        {mode==="register" && <label>Ad soyad<input value={name} onChange={e=>setName(e.target.value)} required minLength={2} placeholder="Adınız soyadınız"/></label>}
        <label>E-posta<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="ornek@mail.com"/></label>
        <label>Şifre<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength={8} placeholder="En az 8 karakter"/></label>
        <button className="primary full" disabled={busy}>{busy?"İşleniyor...":mode==="register"?"Ücretsiz hesap oluştur":"Giriş yap"}</button>
      </form>
      {message && <p className="notice" role="status">{message}</p>}
      <p className="fine">Hesap oluşturarak kullanım koşullarını ve gizlilik politikasını kabul etmiş olursunuz. Yayına almadan önce bu metinler işletme bilgilerinize göre tamamlanmalıdır.</p>
    </section>
  </main>;
}