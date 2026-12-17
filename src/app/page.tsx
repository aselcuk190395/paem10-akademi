import { createClient } from "@/lib/supabase/server";
import AuthPanel from "@/components/AuthPanel";
import Dashboard from "@/components/Dashboard";

export default async function Home() {
  let user = null;
  let profile = null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    user = data.user;
    if (user) {
      const { data: p } = await supabase.from("profiles").select("full_name, role").eq("id", user.id).maybeSingle();
      profile = p;
    }
  } catch { /* Missing env vars: show setup guidance instead of crashing. */ }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return <main className="setup"><div className="brand-mark">P</div><p className="eyebrow">PAEM10 AKADEMİ</p><h1>Kurulum bağlantısı bekleniyor</h1><p>Supabase projenizi oluşturup <code>.env.local</code> dosyasına proje URL ve anon key bilgilerini ekleyin.</p><p className="hint">Güvenlik: service_role anahtarını asla tarayıcıya veya bu dosyaya koymayın.</p></main>;
  }
  return user ? <Dashboard email={user.email ?? ""} name={profile?.full_name ?? "PAEM10 Adayı"} role={profile?.role ?? "student"} /> : <AuthPanel />;
}