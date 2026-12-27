# Maymunlu odak sayacı

Kurulum yok. Bu klasörün içindekileri bir GitHub deposuna yükle, sonra
Settings > Pages > Branch: main > Save. Birkaç dakika sonra link çalışır.

- iPhone/iPad: Safari'de aç, Paylaş > Ana Ekrana Ekle
- Android: Chrome'da aç, menü > Ana ekrana ekle

Dosyalar:
- `index.html` ekranlar, `stil.css` görünüm, `oyun.js` kurallar ve hareketler
- `oyun.js` başındaki KURAL muz ve süreleri, FIZIK sallanmayı, CICEK / SUS / AKS / YER marketi, SOZ hazır sözleri tutar
- Rabia hediyesi: `oyun.js` içindeki HEDIYE_KOD ve HEDIYE_NOT
- `okul.js` okul bölümü: ikimiz, grup, dolaplar, ortak bahçe, anılar (şimdilik internetsiz)
- Keman kayıtları: dosyayı `assets/` içine koy, adını `keman.js` içindeki KAYITLAR listesine ekle
- `keman.js` dinlenme bölümündeki keman sesi ve notalar
- `arka.js` oda, kütüphane, nefes ve bahçe arka planları
- `oyun.js` içindeki KURK ve GOZ maymunun renkleri, ESYA ve HALI oda eşyaları (yerleri `arka.js` içindeki ODA_YER)
- Maymunun söyledikleri `oyun.js` başındaki SOZ listesinde. Uygulamadan değiştirilemez.
- `assets/` görseller. Aynı adla yeni dosya koyarsan görsel değişir.

Kayıtlar tarayıcıda durur, Google ile giriş yapılınca hesaba da gider (`bulut.js`, veritabanı kurulumu `supabase/` içinde).

## Android uygulaması

`muzcuk-odak.apk`, siteyi içinde açar ve seans sürerken seçilen uygulamaların üstünü kapatır. Kaynağı `android/` klasöründe. Yeni sürümde `android/derle.sh` içindeki SURUM ile `uyg.js` içindeki EN_YENI birlikte artırılır. İmza anahtarı bu depoda tutulmaz.

## iPhone ve iPad

Kestirmeler uygulaması, seçilen uygulama açılınca `nobet` işlevine kişinin koduyla sorar; seans sürüyorsa `bekle.html` açılır. Veritabanı tarafı `supabase/3-nobet.sql`. Kurulumu `kestirme.js` adım adım yaptırır.

## Bildirimler

`supabase/4-bildirim.sql` on saniyede bir bakar ve haberi Web Push ile gönderir; imza anahtarını veritabanı kendisi üretir. Bildirim boş gider, yazısını `sw.js` cihaza özel kodla sorar. Ayarı `haber.js`. iPhone ve iPad'de yalnızca ana ekrana eklenen uygulamada çalışır.
