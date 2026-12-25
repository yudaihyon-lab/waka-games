package io.github.yudaihyonlab.origamihime.test;

import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import java.io.*;
import java.util.*;
import java.util.regex.*;

public final class MainActivity extends Activity {
    private static final String ROOT = "https://appassets.androidplatform.net/";
    private static final Pattern RANGE = Pattern.compile("bytes=(\\d+)-(\\d*)");
    private WebView game;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        game = new WebView(this);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith(ROOT);
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                if (r.getUrl().toString().startsWith(ROOT)) {
                    String file = r.getUrl().getPath().substring(1);
                    if (file.endsWith("/")) file += "index.html";
                    if (!file.contains("..")) {
                        try { return asset(file, r.getRequestHeaders()); }
                        catch (IOException | NumberFormatException ignored) {}
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Missing",
                    null, new ByteArrayInputStream(new byte[0]));
            }
        });
        setContentView(game);
        game.loadUrl(ROOT + "origami-room/index.html");
    }

    private WebResourceResponse asset(String file, Map<String,String> request) throws IOException {
        String ext = file.substring(file.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        if (ext.equals("js")) mime = "text/javascript";
        if (ext.equals("webmanifest")) mime = "application/manifest+json";
        if (ext.equals("m4a")) mime = "audio/mp4";
        if (mime == null) mime = "application/octet-stream";
        if (!mime.startsWith("audio/")) {
            return new WebResourceResponse(mime, mime.startsWith("text/") ? "UTF-8" : null,
                getAssets().open(file));
        }
        Map<String,String> headers = new HashMap<>();
        headers.put("Accept-Ranges", "bytes");
        String range = "";
        for (Map.Entry<String,String> h : request.entrySet())
            if ("Range".equalsIgnoreCase(h.getKey())) range = h.getValue();
        Matcher match = RANGE.matcher(range);
        // AssetInputStream.available() reports remaining bytes for a packaged asset.
        InputStream stream = getAssets().open(file);
        try {
            int n = stream.available();
            if (match.matches()) {
                int start = Integer.parseInt(match.group(1));
                int end = match.group(2).isEmpty() ? n-1 : Math.min(n-1,Integer.parseInt(match.group(2)));
                if (start > end || stream.skip(start) != start) throw new IOException();
                int count = end-start+1;
                headers.put("Content-Range", "bytes "+start+"-"+end+"/"+n);
                headers.put("Content-Length", Integer.toString(count));
                return new WebResourceResponse(mime,null,206,"Partial Content",headers,
                    new Slice(stream,count));
            }
            headers.put("Content-Length", Integer.toString(n));
            return new WebResourceResponse(mime,null,200,"OK",headers,stream);
        } catch (IOException | RuntimeException e) {
            stream.close();
            throw e;
        }
    }

    private static class Slice extends FilterInputStream {
        int left;
        Slice(InputStream in, int length) { super(in); left = length; }
        @Override public int read() throws IOException {
            if (left == 0) return -1;
            left--;
            return in.read();
        }
        @Override public int read(byte[] b, int off, int len) throws IOException {
            if (left == 0) return -1;
            int n = in.read(b,off,Math.min(len,left));
            if (n > 0) left -= n;
            return n;
        }
        @Override public int available() { return left; }
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }
    @Override public void onPause() { game.onPause(); super.onPause(); }
    @Override public void onResume() { super.onResume(); game.onResume(); }
    @Override public void onDestroy() { game.destroy(); super.onDestroy(); }
    @Override public void onBackPressed() { moveTaskToBack(true); }
}
