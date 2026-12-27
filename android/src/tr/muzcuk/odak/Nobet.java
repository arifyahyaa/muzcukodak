package tr.muzcuk.odak;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.PixelFormat;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.Set;

/** Seans boyunca çalışır: seçilmiş bir uygulama öne gelirse üstünü maymunla kapatır. Seans bitince kendini kapatır. */
public class Nobet extends Service {
  static volatile boolean calisiyor;
  private static final String SESSIZ = "seans", SESLI = "bitti";
  private final Handler el = new Handler(Looper.getMainLooper());
  private Set<String> secili; private long son, soruldu; private String onde = "", ustu = ""; private LinearLayout perde; private TextView sure; private AudioFocusRequest odak;

  @Override public IBinder onBind(Intent i) { return null; }

  @Override public int onStartCommand(Intent i, int f, int n) {
    long yeni = Ayar.p(this).getLong("son", 0);
    NotificationManager m = getSystemService(NotificationManager.class);
    m.createNotificationChannel(new NotificationChannel(SESSIZ, "Süren seans", NotificationManager.IMPORTANCE_LOW));
    m.createNotificationChannel(new NotificationChannel(SESLI, "Seans bitti", NotificationManager.IMPORTANCE_DEFAULT));
    Notification b = new Notification.Builder(this, SESSIZ).setSmallIcon(R.drawable.bildirim).setColor(Color.parseColor("#447A3C")).setContentTitle("Seans sürüyor").setContentText("Seçtiğin uygulamalar kapalı").setUsesChronometer(true).setChronometerCountDown(true).setWhen(yeni).setShowWhen(true).setOngoing(true).setOnlyAlertOnce(true).setContentIntent(bize()).build();
    if (Build.VERSION.SDK_INT >= 34) startForeground(1, b, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE); else startForeground(1, b);
    if (son == 0) soruldu = System.currentTimeMillis() - 10000;
    son = yeni; secili = Ayar.secili(this); calisiyor = true; m.cancel(2);
    AlarmManager a = getSystemService(AlarmManager.class); // ekran kapalıyken de zamanında bitsin
    try { a.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, son, bitisIzni()); } catch (SecurityException e) { a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, son, bitisIzni()); }
    el.removeCallbacks(bak); el.post(bak);
    return START_STICKY;
  }

  private PendingIntent bize() { return PendingIntent.getActivity(this, 0, biz(), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT); }
  private Intent biz() { return new Intent(this, Ana.class).setAction(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); }
  private PendingIntent bitisIzni() { return PendingIntent.getService(this, 1, new Intent(this, Nobet.class), PendingIntent.FLAG_IMMUTABLE); }

  private final Runnable bak = new Runnable() {
    @Override public void run() {
      long t = System.currentTimeMillis();
      if (t >= son) { bitir(); return; }
      if (!Ayar.kullanim(Nobet.this) || !Ayar.ustte(Nobet.this)) { stopSelf(); return; } // izin geri alındı: artık korunmuyor
      if (getSystemService(PowerManager.class).isInteractive()) {
        onde = ondeki(t);
        if (secili.contains(onde)) kapat(onde); else kaldir();
        if (sure != null) { long k = (son - t + 999) / 1000; sure.setText(String.format(java.util.Locale.ROOT, "%d:%02d", k / 60, k % 60)); }
      }
      el.postDelayed(this, 400);
    }
  };

  private String ondeki(long t) {
    UsageEvents e = getSystemService(UsageStatsManager.class).queryEvents(soruldu, t + 1000); UsageEvents.Event x = new UsageEvents.Event(); String o = onde;
    while (e != null && e.hasNextEvent()) { e.getNextEvent(x); if (x.getEventType() == UsageEvents.Event.MOVE_TO_FOREGROUND) o = x.getPackageName(); }
    soruldu = t - 3000; return o;
  }

  private int dp(float n) { return Math.round(n * getResources().getDisplayMetrics().density); }
  private TextView yazi(String s, int boy, String renk, Typeface f) { TextView v = new TextView(this); v.setText(s); v.setTextSize(boy); v.setTextColor(Color.parseColor(renk)); v.setTypeface(f); v.setGravity(Gravity.CENTER); v.setIncludeFontPadding(false); return v; }
  private String adi(String p) { try { return getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(p, 0)).toString(); } catch (Exception e) { return "Bu uygulama"; } }

  private void kapat(String p) {
    if (perde != null && ustu.equals(p)) return; kaldir(); ustu = p;
    Typeface f; try { f = Typeface.createFromAsset(getAssets(), "baloo.ttf"); } catch (Exception e) { f = Typeface.DEFAULT_BOLD; }
    perde = new LinearLayout(this) { @Override public boolean dispatchKeyEvent(KeyEvent k) { if (k.getKeyCode() == KeyEvent.KEYCODE_BACK) { if (k.getAction() == KeyEvent.ACTION_UP) anaEkran(); return true; } return super.dispatchKeyEvent(k); } };
    perde.setOrientation(LinearLayout.VERTICAL); perde.setGravity(Gravity.CENTER); perde.setBackgroundColor(Color.parseColor("#FBF5EA")); perde.setPadding(dp(24), dp(40), dp(24), dp(32));
    ImageView r = new ImageView(this); Bitmap b = BitmapFactory.decodeFile(getFilesDir() + "/maymun.png"); if (b == null) try { b = BitmapFactory.decodeStream(getAssets().open("maymun.webp")); } catch (Exception e) { }
    r.setImageBitmap(b); r.setScaleType(ImageView.ScaleType.FIT_CENTER); perde.addView(r, new LinearLayout.LayoutParams(-1, 0, 1));
    perde.addView(yazi(adi(p) + " şu an kapalı", 25, "#4A3226", f), ara(20));
    perde.addView(yazi(Ayar.p(this).getString("ad", "Maymun") + " seninle çalışmak için bekliyor.", 17, "#7B6152", f), ara(8));
    perde.addView(sure = yazi("", 44, "#4A3226", f), ara(14));
    TextView d = yazi("Çalışmaya dön", 19, "#FFFFFF", f); GradientDrawable g = new GradientDrawable(); g.setColor(Color.parseColor("#447A3C")); g.setCornerRadius(dp(30)); d.setBackground(g); d.setOnClickListener(v -> startActivity(biz())); d.setContentDescription("Çalışmaya dön");
    LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(Math.min(dp(360), getResources().getDisplayMetrics().widthPixels - dp(48)), dp(58)); l.topMargin = dp(22); perde.addView(d, l);
    TextView h = yazi("Ana ekrana dön", 17, "#4A3226", f); h.setOnClickListener(v -> anaEkran()); l = new LinearLayout.LayoutParams(-2, dp(52)); l.topMargin = dp(6); h.setPadding(dp(20), 0, dp(20), 0); perde.addView(h, l);
    WindowManager.LayoutParams w = new WindowManager.LayoutParams(-1, -1, WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY, WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.OPAQUE);
    if (Build.VERSION.SDK_INT >= 28) w.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
    w.windowAnimations = android.R.style.Animation_Toast; w.setTitle("Muzcuk Odak");
    perde.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    try { getSystemService(WindowManager.class).addView(perde, w); } catch (Exception e) { perde = null; sure = null; return; }
    // arkada kalan video sussun
    odak = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build()).build(); getSystemService(AudioManager.class).requestAudioFocus(odak);
  }
  private LinearLayout.LayoutParams ara(int ust) { LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(-1, -2); l.topMargin = dp(ust); return l; }
  private void anaEkran() { startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
  private void kaldir() {
    if (perde != null) { try { getSystemService(WindowManager.class).removeView(perde); } catch (Exception e) { } perde = null; sure = null; }
    if (odak != null) { getSystemService(AudioManager.class).abandonAudioFocusRequest(odak); odak = null; }
  }

  private void bitir() {
    Ayar.p(this).edit().putLong("tamam", son).commit();
    if (!Ana.gorunur) getSystemService(NotificationManager.class).notify(2, new Notification.Builder(this, SESLI).setSmallIcon(R.drawable.bildirim).setColor(Color.parseColor("#447A3C")).setContentTitle("Seans bitti").setContentText("Çiçeğin hazır, gel bak.").setAutoCancel(true).setContentIntent(bize()).build());
    stopSelf();
  }

  @Override public void onDestroy() { calisiyor = false; son = 0; el.removeCallbacks(bak); kaldir(); getSystemService(AlarmManager.class).cancel(bitisIzni()); super.onDestroy(); }
}
