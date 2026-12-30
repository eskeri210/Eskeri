package com.tozralli.oyun;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;

/** Oyunu uygulamanın içindeki dosyalardan açar; internete hiç çıkmaz. */
public class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView web;
    private FrameLayout kok;
    private TextToSpeech ses;
    private volatile boolean sesHazir = false;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        kok = new FrameLayout(this);
        kok.setBackgroundColor(Color.rgb(16, 24, 27));
        // Kamera çentiği düğmelerin üstüne gelmesin
        kok.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets c = in.getInsets(WindowInsets.Type.displayCutout());
                v.setPadding(c.left, c.top, c.right, c.bottom);
            } else if (Build.VERSION.SDK_INT >= 28 && in.getDisplayCutout() != null) {
                v.setPadding(in.getDisplayCutout().getSafeInsetLeft(), 0, in.getDisplayCutout().getSafeInsetRight(), 0);
            }
            return in;
        });
        setContentView(kok);
        webKur();
        ses = new TextToSpeech(getApplicationContext(), durum -> {
            if (durum == TextToSpeech.SUCCESS && ses != null) {
                int r = ses.setLanguage(new Locale("tr", "TR"));
                ses.setSpeechRate(1.3f);
                sesHazir = r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED;
            }
        });
    }

    private void webKur() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(16, 24, 27));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);               // puan, garaj ve plakalar burada saklanır
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Kopru(), "TozAndroid");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest istek) {
                Uri u = istek.getUrl();
                if (HOST.equals(u.getHost()) && u.getPath() != null) {
                    try {
                        InputStream in = getAssets().open("oyun" + u.getPath());
                        return new WebResourceResponse(tur(u.getPath()), "utf-8", in);
                    } catch (IOException yok) { /* aşağıda boş yanıt */ }
                }
                return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", null, new ByteArrayInputStream(new byte[0]));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest istek) {
                return !HOST.equals(istek.getUrl().getHost());
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                kok.removeView(v);
                v.destroy();
                webKur();
                return true;
            }
        });
        kok.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT));
        web.loadUrl("https://" + HOST + "/index.html");
    }

    private static String tur(String yol) {
        if (yol.endsWith(".html")) return "text/html";
        if (yol.endsWith(".js")) return "text/javascript";
        if (yol.endsWith(".ttf")) return "font/ttf";
        return "application/octet-stream";
    }

    /** Oyunun Android'den kullandığı tek şey: kopilotun konuşması. */
    private class Kopru {
        @JavascriptInterface
        public void say(String metin) {
            if (sesHazir && ses != null && metin != null) ses.speak(metin, TextToSpeech.QUEUE_FLUSH, null, "not");
        }
    }

    private void tamEkran() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean odak) {
        super.onWindowFocusChanged(odak);
        if (odak) tamEkran();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        web.evaluateJavascript("(window.gameBack ? gameBack() : false)", sonuc -> {
            if (!"true".equals(sonuc)) finish();
        });
    }

    @Override
    protected void onPause() {
        if (ses != null) ses.stop();
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (ses != null) { ses.shutdown(); ses = null; }
        kok.removeAllViews();
        web.destroy();
        super.onDestroy();
    }
}
