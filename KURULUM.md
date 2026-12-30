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
1. developers.facebook.com → **My Apps → Create App** → kullanım amacı **Manage messaging
   & content on Instagram**. Uygulama bir işletme portföyüne bağlı olmalı; portföyün
   doğrulanması ve uygulama incelemesi (App Review) kendi hesabın için gerekmez.
2. **Permissions and features** → `instagram_basic` ve `instagram_content_publish` izinlerini ekle.
3. **Facebook Login for Business → Configurations → Create configuration**: System-user
   access token, süre **Never**, yalnızca Instagram hesabı ve yukarıdaki iki izin.
   Hazır şablonu kullanma; reklam ve mesaj yetkisi de ister.
4. **App roles → Add People → Instagram Tester** ile hesabı davet et, daveti Instagram'da
   Ayarlar → Uygulamalar ve İnternet Siteleri bölümünden kabul et.
5. **API setup with Unified login → Generate token** ile anahtarı üret, `IG_ACCESS_TOKEN`
   adıyla kaydet. Süresi dolmaz; uygulama veya hesap portföyden çıkarılırsa çalışmaz.
6. Actions → **Check Instagram access** anahtarın hangi hesaba ulaştığını gösterir, bir şey yayınlamaz.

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
```
Pazartesi, çarşamba ve cuma 19:23'te sıradaki onaylı video hazırlanır ve yayınlanır.
GitHub o saati atlarsa 21:23 ve 23:23'te yeniden dener; o gün video çıktıysa bir şey yapmaz.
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
