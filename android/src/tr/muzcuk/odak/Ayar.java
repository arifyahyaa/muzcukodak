package tr.muzcuk.odak;

import android.app.AppOpsManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Process;
import android.provider.Settings;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

/** Telefonda saklananlar ve izinler. */
final class Ayar {
  static final String SITE = Yapi.SITE;

  static SharedPreferences p(Context c) { return c.getSharedPreferences("nobet", Context.MODE_PRIVATE); }
  static Set<String> secili(Context c) { return new HashSet<>(p(c).getStringSet("secili", Collections.emptySet())); }

  static boolean kullanim(Context c) {
    AppOpsManager a = (AppOpsManager) c.getSystemService(Context.APP_OPS_SERVICE);
    return a.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.getPackageName()) == AppOpsManager.MODE_ALLOWED;
  }
  static boolean ustte(Context c) { return Settings.canDrawOverlays(c); }
  static boolean hazir(Context c) { return kullanim(c) && ustte(c) && !secili(c).isEmpty(); }
}
