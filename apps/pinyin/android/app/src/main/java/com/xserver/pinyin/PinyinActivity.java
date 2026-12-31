package com.xserver.pinyin;

import android.app.Activity;

import android.content.pm.ApplicationInfo;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.DisplayCutout;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;

import java.io.IOException;

public class PinyinActivity extends Activity {
    private static final String TAG = "PinyinClassroom";
    private static final int PAGE_BACKGROUND = Color.rgb(255, 248, 240);

    private WebView webView;
    private PinyinAssetServer server;
    private boolean handlingBack;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true);
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams params = getWindow().getAttributes();
            params.layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(params);
        }
        try {
            server = new PinyinAssetServer(getAssets());
        } catch (IOException error) {
            Log.w(TAG, "asset server start failed", error);
            showFailure();
            return;
        }
        showPage();
    }

    @SuppressWarnings("SetJavaScriptEnabled")
    private void showPage() {
        webView = new WebView(this);
        webView.setBackgroundColor(PAGE_BACKGROUND);
        webView.setAlpha(0f);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setTextZoom(100);
        settings.setLoadWithOverviewMode(false);
        settings.setUseWideViewPort(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSaveFormData(false);
        webView.setVerticalScrollBarEnabled(false);
        webView.setHorizontalScrollBarEnabled(false);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.setLongClickable(false);
        webView.setOnLongClickListener(view -> true);
        webView.setHapticFeedbackEnabled(false);
        setContentView(webView);
        keepWindowFullHeight();
        hideSystemBars();
        webView.setFocusable(true);
        webView.setFocusableInTouchMode(true);
        webView.requestFocus();
        webView.setOnApplyWindowInsetsListener((view, insets) -> {
            applySafeAreaInsets(insets);
            return insets;
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                view.requestApplyInsets();
                applySafeAreaInsets(view.getRootWindowInsets());
                if (view.getAlpha() < 1f) {
                    view.animate().cancel();
                    view.animate().alpha(1f).setDuration(200).start();
                }
            }
        });
        webView.postDelayed(() -> {
            if (webView != null && webView.getAlpha() < 1f) {
                webView.animate().cancel();
                webView.animate().alpha(1f).setDuration(140).start();
            }
        }, 2400);
        webView.loadUrl("http://127.0.0.1:" + server.port() + "/index.html");
    }

    private void applySafeAreaInsets(WindowInsets insets) {
        if (webView == null || insets == null) return;
        int top = 0;
        int right = 0;
        int bottom = 0;
        int left = 0;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            android.graphics.Insets cutout = insets.getInsets(
                    WindowInsets.Type.displayCutout());
            top = cutout.top;
            right = cutout.right;
            bottom = cutout.bottom;
            left = cutout.left;
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            DisplayCutout cutout = insets.getDisplayCutout();
            if (cutout != null) {
                top = cutout.getSafeInsetTop();
                right = cutout.getSafeInsetRight();
                bottom = cutout.getSafeInsetBottom();
                left = cutout.getSafeInsetLeft();
            }
        }
        float density = getResources().getDisplayMetrics().density;
        int cssTop = Math.round(top / density);
        int cssRight = Math.round(right / density);
        int cssBottom = Math.round(bottom / density);
        int cssLeft = Math.round(left / density);
        String script = "if (document.documentElement) {"
                + "document.documentElement.style.setProperty("
                + "'--android-safe-area-top','" + cssTop + "px');"
                + "document.documentElement.style.setProperty("
                + "'--android-safe-area-right','" + cssRight + "px');"
                + "document.documentElement.style.setProperty("
                + "'--android-safe-area-bottom','" + cssBottom + "px');"
                + "document.documentElement.style.setProperty("
                + "'--android-safe-area-left','" + cssLeft + "px');"
                + "}";
        webView.evaluateJavascript(script, null);
    }

    private void showFailure() {
        TextView text = new TextView(this);
        text.setText(R.string.load_failed);
        text.setTextColor(Color.rgb(58, 43, 32));
        text.setGravity(Gravity.CENTER);
        text.setBackgroundColor(PAGE_BACKGROUND);
        setContentView(text);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && webView != null) {
            hideSystemBars();
        }
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (webView == null || server == null || handlingBack) {
            if (webView == null) super.onBackPressed();
            return;
        }
        handlingBack = true;
        webView.evaluateJavascript(
                "(function(){try{return !!(window.__pinyinHandleBack && window.__pinyinHandleBack());}catch(e){return false;}})()",
                value -> {
                    handlingBack = false;
                    if (!"true".equals(value) && webView != null) {
                        finish();
                    }
                });
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) {
            webView.onResume();
        }
    }

    @Override
    protected void onPause() {
        if (webView != null) {
            webView.onPause();
        }
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (server != null) {
            server.close();
            server = null;
        }
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    private void keepWindowFullHeight() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
        }
    }

    @SuppressWarnings("deprecation")
    private void hideSystemBars() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.hide(WindowInsets.Type.systemBars());
                controller.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
            return;
        }
        getWindow().getDecorView().setSystemUiVisibility(
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                        | View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                        | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                        | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
}
