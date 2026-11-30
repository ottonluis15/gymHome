package br.com.gymhome.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.JsResult;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private static final String PAGE = "file:///android_asset/GymHome.html";
    private static final int IMPORT = 1, EXPORT = 2;
    private WebView web;
    private ValueCallback<Uri[]> chooser;
    private String pendingJson;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        web = new WebView(this);
        if (Build.VERSION.SDK_INT >= 30) {
            web.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets bars = insets.getInsets(android.view.WindowInsets.Type.systemBars() |
                    android.view.WindowInsets.Type.displayCutout());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return insets;
            });
        }
        setContentView(web);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowFileAccessFromFileURLs(false);
        web.getSettings().setAllowUniversalAccessFromFileURLs(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && "www.youtube.com".equals(uri.getHost())
                        && "/watch".equals(uri.getPath())) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (android.content.ActivityNotFoundException error) { message("Nenhum aplicativo para abrir o vídeo."); }
                    return true;
                }
                return !PAGE.equals(request.getUrl().buildUpon().fragment(null).build().toString());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onJsConfirm(WebView view, String url, String message, JsResult result) {
                new AlertDialog.Builder(MainActivity.this).setMessage(message)
                    .setPositiveButton("Confirmar", (d,w) -> result.confirm())
                    .setNegativeButton("Cancelar", (d,w) -> result.cancel())
                    .setOnCancelListener(d -> result.cancel()).show();
                return true;
            }
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                startActivityForResult(intent, IMPORT);
                return true;
            }
        });
        web.addJavascriptInterface(new Backup(), "GymHomeAndroid");
        web.loadUrl(PAGE);
    }

    public final class Backup {
        @JavascriptInterface public void exportProfile(String json, String date) {
            runOnUiThread(() -> {
                if (pendingJson != null) return;
                pendingJson = json;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE, "GymHome-perfil-" + date + ".json");
                startActivityForResult(intent, EXPORT);
            });
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (request == IMPORT && chooser != null) {
            chooser.onReceiveValue(uri == null ? null : new Uri[] {uri});
            chooser = null;
        }
        if (request == EXPORT) {
            String json = pendingJson;
            pendingJson = null;
            if (uri == null) return;
            if (json == null) { message("Exportação interrompida. Exporte o perfil novamente."); return; }
            try (OutputStream stream = getContentResolver().openOutputStream(uri, "wt")) {
                if (stream == null) throw new IOException();
                stream.write(json.getBytes(StandardCharsets.UTF_8));
            } catch (IOException | SecurityException error) { message("Falha ao salvar o backup."); return; }
            message("Backup salvo.");
        }
    }

    private void message(String text) { Toast.makeText(this, text, Toast.LENGTH_LONG).show(); }

    @Override public void onBackPressed() {
        web.evaluateJavascript("(()=>{const d=document.querySelector('dialog[open]');if(d){d.querySelector('[data-action=close]').click();return true}if(location.hash.startsWith('#/treino/')){location.hash='/treinos';return true}return false})()", handled -> {
            if ("true".equals(handled)) return;
            if (web.canGoBack()) web.goBack(); else finish();
        });
    }
}