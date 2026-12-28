# Kurulum ve başlatma

Otomasyon kurulu ama **kapalı**. Aşağıdakiler bitmeden hiçbir şey yayınlanmaz.
Anahtarları yalnızca GitHub'a gir; sohbete, dosyaya veya PR'a yazma.

Gizli bilgilerin yeri: depo → Settings → Environments → `publish` → Environment secrets.
Ayarların yeri: depo → Settings → Secrets and variables → Actions → Variables.

## 1. Hesaplar
Instagram (Ayarlar → Hesap türü → **Profesyonel**), YouTube kanalı ve TikTok.
Profil bağlantısı şimdilik tanıtım sayfasına gitsin. Uygulama Google Play'de herkese
açılınca Play Store bağlantısını koy ve `config.json` içinde `stage` değerini `live` yap.

## 2. Instagram
Hesap herkese açık ve profesyonel (İçerik Üretici veya İşletme) olmalı. Facebook sayfası gerekmez.
1. developers.facebook.com adresinde geliştirici olarak kaydol → **My Apps → Create App**.
   Instagram için bir kullanım senaryosu görünüyorsa onu, yoksa **Other → Business** seç.
2. Uygulamanın içinde **Instagram → API setup with Instagram login** bölümünü aç, kendi
   hesabını ekle. İzinler: `instagram_business_basic` ve `instagram_business_content_publish`.
   Yalnızca kendi hesabın kullanıldığı için uygulama incelemesi (App Review) gerekmez.
3. Hesabın yanındaki **Generate token** ile anahtarı üret, `IG_ACCESS_TOKEN` adıyla kaydet.
4. Anahtar 60 günde biter. Kendiliğinden yenilenmesi için: GitHub → Settings →
   Developer settings → Fine-grained tokens → yalnızca bu depo, **Environments: Read
   and write** ve **Secrets: Read and write** → `SECRETS_PAT` adıyla kaydet.

## 3. YouTube
1. console.cloud.google.com → yeni proje → **YouTube Data API v3** aç.
2. OAuth consent screen: External, durumunu **In production** yap ("Testing"de
   kalırsa giriş 7 günde bir düşer).
3. Credentials → OAuth client ID → **Desktop app**.
4. Bu klasörde PowerShell'de:
   ```
   $env:YT_CLIENT_ID="..."; $env:YT_CLIENT_SECRET="..."; npm run youtube-auth
   ```
   Açılan sayfada kanalı seç. Üç anahtar GitHub'a kendiliğinden kaydedilir.

## 4. Ayarlar
| Değişken | Değer | Anlamı |
|---|---|---|
| `PUBLISH_PLATFORMS` | `instagram,youtube` | Boşsa hiçbir yere yüklenmez |
| `YT_PRIVACY` | önce `private`, sonra `public` | Boşsa `private` |

## 5. İlk deneme
Actions → **Publish** → Run workflow:
- `dry_run` işaretli: videoyu üretir, yüklemez.
- `dry_run` işaretsiz: sıradaki videoyu **gerçekten yayınlar**.

YouTube denetlenmemiş projelerin videolarını gizliye kilitleyebilir. İlk
yüklemeden sonra videoyu YouTube Studio'da herkese açık yapmayı dene; olmuyorsa
Google'ın denetim formunu doldurmak gerekir.

## 6. Başlatma
```
gh workflow enable schedule.yml
gh workflow enable refresh-token.yml
```
Pazartesi, çarşamba ve cuma 19:17'de sıradaki onaylı video yayınlanır.
Haftalık içerik için claude.ai/code üzerinde bu depoya haftalık bir görev aç ve
`prompts/weekly.md` dosyasını izlemesini söyle.

Durdurmak için: `gh workflow disable schedule.yml`

## TikTok
Kendi hesabına yükleme yapan araçları kabul etmediği için elle. Her yayında
Releases altında video ve metin hazır olur; telefondan indirip paylaş.

## Bir şey ters giderse
GitHub'da bir issue açılır. `content/published.json` içinde `started` kalmış bir
kayıt varsa yükleme sonucu bilinmiyor demektir: hesaba bak, video yayındaysa
kaydı `done` yap ve bağlantısını ekle, değilse kaydı sil. O zamana kadar yeni
video yayınlanmaz.
