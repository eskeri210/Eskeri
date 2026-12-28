package com.ongozlu.taksi;

import android.app.Activity;
import android.graphics.Color;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

/** Oyunu uygulamanın içindeki dosyalardan tam ekran açar. İnternet kullanmaz. */
public class OyunActivity extends Activity {
    private static final String SAYFA = "file:///android_asset/index.html";
    private FrameLayout kok;
    private WebView web;

    @Override
    protected void onCreate(Bundle durum) {
        super.onCreate(durum);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        kok = new FrameLayout(this);
        kok.setBackgroundColor(Color.rgb(11, 14, 20));
        setContentView(kok);
        /* çentik düğmelerin üstüne gelmesin */
        kok.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                Insets c = in.getInsets(WindowInsets.Type.displayCutout());
                v.setPadding(c.left, c.top, c.right, c.bottom);
            } else if (Build.VERSION.SDK_INT >= 28 && in.getDisplayCutout() != null) {
                v.setPadding(in.getDisplayCutout().getSafeInsetLeft(), 0, in.getDisplayCutout().getSafeInsetRight(), 0);
            }
            return in;
        });
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::geri);
        }
        webKur();
    }

    private void webKur() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(11, 14, 20));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setHapticFeedbackEnabled(false);
        web.setOnLongClickListener(v -> true);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, true);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith("file:///android_asset/");
            }

            /* bellek yüzünden sayfa kapanırsa uygulama çökmez, oyun kaydıyla yeniden açılır */
            @Override
            public boolean onRenderProcessGone(WebView w, RenderProcessGoneDetail d) {
                kok.removeView(w);
                w.destroy();
                webKur();
                return true;
            }
        });
        kok.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        web.loadUrl(SAYFA);
    }

    private void tamEkran() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                c.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    private void geri() {
        web.evaluateJavascript("window.androidGeri?androidGeri():'cik'", c -> {
            if (c == null || c.contains("cik") || c.equals("null")) moveTaskToBack(true);
        });
    }

    @Override
    public void onBackPressed() {
        geri();
    }

    @Override
    public void onWindowFocusChanged(boolean odak) {
        super.onWindowFocusChanged(odak);
        if (odak) tamEkran();
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.androidDur&&androidDur()", null);
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        web.evaluateJavascript("window.androidDevam&&androidDevam()", null);
    }

    @Override
    protected void onDestroy() {
        kok.removeAllViews();
        web.destroy();
        super.onDestroy();
    }
}
