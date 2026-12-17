# PAEM10 Akademi

Next.js + Supabase başlangıç projesi. Vercel'e yayınlanabilir.

## 1. Gerekenler
- Node.js 20 veya üzeri
- GitHub hesabı
- Supabase hesabı
- Vercel hesabı

## 2. Supabase
1. https://supabase.com adresinden yeni proje oluşturun.
2. SQL Editor > New query bölümüne girin.
3. `supabase/schema.sql` içeriğini yapıştırıp çalıştırın.
4. Project Settings > API bölümünden Project URL ve `anon` / publishable key değerini alın.
5. Proje kökünde `.env.local` dosyası oluşturun:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://....supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
6. Authentication > URL Configuration bölümünde yerel geliştirme için `http://localhost:3000` ekleyin.
7. E-posta doğrulaması kullanacaksanız SMTP ve e-posta şablonlarını üretim için yapılandırın.

## 3. Yerelde çalıştırma
```bash
npm install
npm run dev
```
Tarayıcıda http://localhost:3000 açın.

## 4. Vercel'e yayınlama
1. Projeyi GitHub'da yeni ve private bir depoya yükleyin.
2. https://vercel.com adresinde GitHub ile giriş yapıp Add New > Project seçin.
3. Depoyu içe aktarın.
4. Environment Variables bölümüne `.env.local` içindeki iki değişkeni ekleyin.
5. Deploy'a basın.
6. Vercel proje ayarlarında Domains bölümünden alan adınızı ekleyin. DNS değerlerini Vercel'in ekranda verdiği değerlerle DomainQ DNS paneline girin; tahmin ederek kayıt eklemeyin.
7. Supabase Authentication > URL Configuration içinde Vercel URL'nizi ve sonrasında `https://paem10akademi.com` adresini Site URL / Redirect URLs alanlarına ekleyin.

## Güvenlik ve kapsam notları
- `service_role` anahtarını asla `NEXT_PUBLIC_` değişkeni olarak kullanmayın ve GitHub'a yüklemeyin.
- İlk kayıt olan kullanıcı otomatik olarak admin olmaz. Admin rolünü güvenli biçimde SQL Editor'da, doğrulanmış kullanıcı UUID'si için atayın.
- Bu iskelet başlangıç sürümüdür. Yönetici soru ekleme arayüzü, süre kontrolünün sunucu tarafında doğrulanması, güvenli sonuç hesaplama RPC'si, KVKK/gizlilik ve kullanım koşulları tamamlanmadan yüksek riskli/ücretli gerçek sınav operasyonunda kullanmayın.
- Demo sınav içerikleri eklenmemiştir. Yalnızca kullanım hakkınız olan içerikleri yükleyin.
