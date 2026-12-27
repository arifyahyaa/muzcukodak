package tr.muzcuk.odak;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkInfo;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** Siteyi uygulama gibi açar. Engelleme Nobet'te, sitenin telefona ulaşması Kopru'de. */
public class Ana extends Activity {
  WebView web;
  private ValueCallback<Uri[]> dosya;
  static volatile boolean gorunur; private static long cokus;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(Color.parseColor("#FBF5EA"));
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    setContentView(web);
    WebSettings a = web.getSettings();
    a.setJavaScriptEnabled(true); a.setDomStorageEnabled(true); a.setMediaPlaybackRequiresUserGesture(false);
    a.setAllowFileAccess(false); a.setAllowContentAccess(false);
    a.setTextZoom(Math.min(a.getTextZoom(), 115));
    web.addJavascriptInterface(new Kopru(this), "MuzcukTelefon");
    web.setWebViewClient(new WebViewClient() {
      // Köprüyü yalnızca kendi sitemiz görsün: başka her adres tarayıcıda açılır
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        if (bizim(r.getUrl())) return false;
        if (r.isForMainFrame()) disarida(r.getUrl());
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
        if (r.isForMainFrame()) v.loadDataWithBaseURL(null, "<meta name=viewport content='width=device-width'><body style='background:#FBF5EA;color:#4A3226;font:18px system-ui;display:grid;place-content:center;gap:18px;height:90vh;text-align:center;margin:24px'><b style='font-size:24px'>İnternet yok gibi</b>Bağlanınca maymunun burada olacak.<a href='" + Ayar.SITE + "' style='background:#447A3C;color:#fff;padding:15px 30px;border-radius:28px;text-decoration:none;font-weight:700'>Tekrar dene</a>", "text/html", "utf-8", null);
      }
      @Override public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) { if (System.currentTimeMillis() - cokus > 15000) { cokus = System.currentTimeMillis(); recreate(); } else finish(); return true; }
    });
    web.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
        if (dosya != null) dosya.onReceiveValue(null);
        dosya = c;
        try { startActivityForResult(p.createIntent(), 1); } catch (Exception e) { dosya = null; return false; }
        return true;
      }
    });
    if (!giris(getIntent())) yukle(Ayar.SITE);
  }

  static boolean bizim(Uri u) { Uri s = Uri.parse(Ayar.SITE); return s.getScheme().equals(u.getScheme()) && s.getAuthority().equals(u.getAuthority()) && u.getPath() != null && u.getPath().startsWith(s.getPath()) && !u.getPath().endsWith(".apk"); }

  void disarida(Uri u) {
    if (!"https".equals(u.getScheme())) return;
    try { startActivity(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE)); } catch (Exception e) { }
  }

  private void yukle(String u) {
    NetworkInfo n = ((ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE)).getActiveNetworkInfo();
    web.getSettings().setCacheMode(n != null && n.isConnected() ? WebSettings.LOAD_DEFAULT : WebSettings.LOAD_CACHE_ELSE_NETWORK);
    web.loadUrl(u);
  }

  /** Google girişi tarayıcıda yapılır, tek kullanımlık kodla buraya döner. */
  private boolean giris(Intent i) {
    Uri u = i == null ? null : i.getData();
    if (u == null || !"muzcuk".equals(u.getScheme())) return false;
    String k = u.getQueryParameter("code");
    if (k == null || !k.matches("[A-Za-z0-9._-]{8,200}")) return false;
    setIntent(new Intent());
    yukle(Ayar.SITE + "?code=" + k);
    return true;
  }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); giris(i); }
  @Override protected void onStart() { super.onStart(); gorunur = true; }
  @Override protected void onResume() { super.onResume(); web.evaluateJavascript("window.UYG&&UYG.dondu&&UYG.dondu()", null); }
  @Override protected void onStop() { super.onStop(); gorunur = false; }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  @Override protected void onActivityResult(int n, int s, Intent d) { if (n == 1 && dosya != null) { dosya.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(s, d)); dosya = null; } }
  @Override public void onBackPressed() { web.evaluateJavascript("!!(window.UYG&&UYG.geri&&UYG.geri())", v -> { if (!"true".equals(v)) moveTaskToBack(true); }); }
}
