package tr.muzcuk.odak;

import android.content.ClipData;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import java.io.ByteArrayOutputStream;
import java.io.FileOutputStream;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONObject;

/** Sitenin telefondan isteyebildikleri. Yalnızca kendi sitemiz yüklenebildiği için başkası çağıramaz. */
final class Kopru {
  private final Ana a;
  Kopru(Ana a) { this.a = a; }

  @JavascriptInterface public int surum() { return Yapi.SURUM; }

  @JavascriptInterface public String izinler() {
    try {
      return new JSONObject().put("kullanim", Ayar.kullanim(a)).put("ustte", Ayar.ustte(a))
        .put("pil", ((PowerManager) a.getSystemService(Context.POWER_SERVICE)).isIgnoringBatteryOptimizations(a.getPackageName()))
        .put("bildirim", Build.VERSION.SDK_INT < 33 || a.checkSelfPermission("android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED).toString();
    } catch (Exception e) { return "{}"; }
  }

  @JavascriptInterface public void izinAc(String ne) {
    a.runOnUiThread(() -> {
      Uri biz = Uri.parse("package:" + a.getPackageName());
      switch (ne) {
        case "kullanim": if (!ac(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS, biz))) ac(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)); break;
        case "ustte": if (!ac(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, biz))) ac(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION)); break;
        case "pil": if (!ac(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, biz))) ac(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)); break;
        case "bildirim": if (Build.VERSION.SDK_INT >= 33) a.requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 2); break;
        default: ac(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, biz));
      }
    });
  }
  private boolean ac(Intent i) { try { a.startActivity(i); return true; } catch (Exception e) { return false; } }

  /** Telefondaki uygulamalar. Liste telefondan çıkmaz, site hiçbir yere göndermez. */
  @JavascriptInterface public String uygulamalar() {
    PackageManager pm = a.getPackageManager(); JSONArray l = new JSONArray(); Set<String> var = new HashSet<>(), haric = new HashSet<>(), sec = Ayar.secili(a);
    haric.add(a.getPackageName());
    // telefon görüşmesi, ayarlar ve ana ekran hiçbir zaman kapatılamaz
    for (Intent i : new Intent[]{new Intent(Intent.ACTION_DIAL), new Intent(Settings.ACTION_SETTINGS), new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)}) { ResolveInfo r = pm.resolveActivity(i, PackageManager.MATCH_DEFAULT_ONLY); if (r != null) haric.add(r.activityInfo.packageName); }
    List<ResolveInfo> hepsi = pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0);
    for (ResolveInfo r : hepsi) {
      String p = r.activityInfo.packageName; if (haric.contains(p) || !var.add(p)) continue;
      try { int t = r.activityInfo.applicationInfo.category; l.put(new JSONObject().put("p", p).put("ad", r.activityInfo.applicationInfo.loadLabel(pm).toString()).put("sec", sec.contains(p)).put("cok", t == ApplicationInfo.CATEGORY_GAME || t == ApplicationInfo.CATEGORY_SOCIAL || t == ApplicationInfo.CATEGORY_VIDEO)); } catch (Exception e) { }
    }
    return l.toString();
  }

  @JavascriptInterface public String simge(String p) {
    try {
      Drawable d = a.getPackageManager().getApplicationIcon(p); Bitmap b = Bitmap.createBitmap(96, 96, Bitmap.Config.ARGB_8888); d.setBounds(0, 0, 96, 96); d.draw(new Canvas(b));
      ByteArrayOutputStream o = new ByteArrayOutputStream(); b.compress(Bitmap.CompressFormat.PNG, 100, o); return "data:image/png;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
    } catch (Exception e) { return ""; }
  }

  @JavascriptInterface public boolean sec(String json) {
    if (Nobet.calisiyor) return false; // seans sürerken liste değişmez
    try { JSONArray j = new JSONArray(json); Set<String> s = new HashSet<>(); for (int i = 0; i < j.length(); i++) s.add(j.getString(i)); Ayar.p(a).edit().putStringSet("secili", s).apply(); return true; } catch (Exception e) { return false; }
  }

  /** Engel ekranında görünecek maymun: sahibinin kendi maymunu. */
  @JavascriptInterface public void resim(String b64) {
    try (FileOutputStream f = a.openFileOutput("maymun.png", Context.MODE_PRIVATE)) { f.write(Base64.decode(b64, Base64.DEFAULT)); } catch (Exception e) { }
  }

  /** Seans başladı, süresi değişti (son: bitiş anı) ya da yarıda bitti (0). Engelleme kurulduysa true. */
  @JavascriptInterface public boolean seans(double son, String ad) {
    Intent i = new Intent(a, Nobet.class); long t = (long) son;
    if (t <= System.currentTimeMillis()) { a.stopService(i); return false; }
    if (!Ayar.hazir(a)) { a.stopService(i); return false; }
    Ayar.p(a).edit().putLong("son", t).putString("ad", ad).apply();
    try { a.startForegroundService(i); return true; } catch (Exception e) { return false; }
  }

  /** Bu seans boyunca nöbet tutuldu mu: tutulduysa uygulamadan çıkmak seansı bozmaz. */
  @JavascriptInterface public boolean korudu(double son) { long t = (long) son; return Nobet.calisiyor && Ayar.p(a).getLong("son", 0) == t || Ayar.p(a).getLong("tamam", 0) == t; }

  @JavascriptInterface public void ekran(boolean acik) { a.runOnUiThread(() -> { if (acik) a.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else a.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }); }
  @JavascriptInterface public void tarayici(String u) { a.runOnUiThread(() -> a.disarida(Uri.parse(u))); }
  @JavascriptInterface public void paylas(String yazi) { a.runOnUiThread(() -> ac(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, yazi), null))); }
}
