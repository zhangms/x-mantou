package com.xserver.pinyin;

import android.content.res.AssetManager;
import android.util.Log;

import java.io.BufferedInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

final class PinyinAssetServer {
    private static final String TAG = "PinyinClassroom";
    private static final byte[] EMPTY = new byte[0];
    // Stable loopback origin so WebView localStorage (theme, progress) persists.
    private static final int FIXED_PORT = 49717;

    private final AssetManager assets;
    private final ServerSocket server;
    private final ExecutorService requests = Executors.newFixedThreadPool(4);
    private final Thread acceptor;

    PinyinAssetServer(AssetManager assets) throws IOException {
        this.assets = assets;
        ServerSocket socket = new ServerSocket();
        socket.setReuseAddress(true);
        java.net.InetAddress loopback = InetAddress.getByAddress(new byte[] {127, 0, 0, 1});
        try {
            socket.bind(new InetSocketAddress(loopback, FIXED_PORT));
        } catch (IOException error) {
            Log.w(TAG, "fixed port unavailable, falling back to ephemeral port", error);
            socket.close();
            socket = new ServerSocket();
            socket.setReuseAddress(true);
            socket.bind(new InetSocketAddress(loopback, 0));
        }
        server = socket;
        acceptor = new Thread(this::acceptLoop, "pinyin-asset-server");
        acceptor.setDaemon(true);
        acceptor.start();
    }

    int port() {
        return server.getLocalPort();
    }

    void close() {
        requests.shutdownNow();
        try {
            server.close();
        } catch (IOException error) {
            Log.w(TAG, "asset server close failed", error);
        }
    }

    private void acceptLoop() {
        while (!server.isClosed()) {
            try {
                Socket socket = server.accept();
                requests.execute(() -> handle(socket));
            } catch (IOException error) {
                if (!server.isClosed()) {
                    Log.w(TAG, "asset server accept failed", error);
                }
            }
        }
    }

    private void handle(Socket socket) {
        try (socket) {
            BufferedInputStream input = new BufferedInputStream(socket.getInputStream());
            String requestLine = readLine(input);
            if (requestLine == null) return;
            String[] parts = requestLine.split(" ");
            OutputStream output = socket.getOutputStream();
            if (parts.length < 2 || !"GET".equals(parts[0])) {
                respond(output, 405, "text/plain", EMPTY);
                return;
            }
            String header;
            while ((header = readLine(input)) != null && !header.isEmpty()) {
            }
            String target = parts[1];
            int query = target.indexOf('?');
            if (query >= 0) target = target.substring(0, query);
            String path = target.equals("/") ? "index.html" : target.substring(1);
            if (path.isEmpty() || path.startsWith("/") || path.contains("..")) {
                respond(output, 404, "text/plain", EMPTY);
                return;
            }
            byte[] body;
            try (InputStream stream = assets.open(path)) {
                body = readAll(stream);
            } catch (IOException error) {
                respond(output, 404, "text/plain", EMPTY);
                return;
            }
            respond(output, 200, contentType(path), body);
        } catch (Exception error) {
            Log.w(TAG, "asset request failed", error);
        }
    }

    private static void respond(
            OutputStream output, int status, String contentType, byte[] body)
            throws IOException {
        String reason = switch (status) {
            case 200 -> "OK";
            case 404 -> "Not Found";
            default -> "Method Not Allowed";
        };
        String header = "HTTP/1.1 " + status + " " + reason + "\r\n"
                + "Content-Type: " + contentType + "\r\n"
                + "Content-Length: " + body.length + "\r\n"
                + "Cache-Control: no-store\r\n"
                + "Connection: close\r\n\r\n";
        output.write(header.getBytes(StandardCharsets.UTF_8));
        output.write(body);
        output.flush();
    }

    private static String contentType(String path) {
        String lower = path.toLowerCase(Locale.ROOT);
        if (lower.endsWith(".html")) return "text/html; charset=utf-8";
        if (lower.endsWith(".js")) return "text/javascript; charset=utf-8";
        if (lower.endsWith(".css")) return "text/css; charset=utf-8";
        if (lower.endsWith(".json")) return "application/json; charset=utf-8";
        if (lower.endsWith(".svg")) return "image/svg+xml";
        if (lower.endsWith(".png")) return "image/png";
        if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
        if (lower.endsWith(".webp")) return "image/webp";
        if (lower.endsWith(".ico")) return "image/x-icon";
        if (lower.endsWith(".woff2")) return "font/woff2";
        if (lower.endsWith(".woff")) return "font/woff";
        if (lower.endsWith(".ttf")) return "font/ttf";
        if (lower.endsWith(".mp3")) return "audio/mpeg";
        if (lower.endsWith(".m4a")) return "audio/mp4";
        if (lower.endsWith(".wav")) return "audio/wav";
        if (lower.endsWith(".ogg")) return "audio/ogg";
        if (lower.endsWith(".glb")) return "model/gltf-binary";
        if (lower.endsWith(".wasm")) return "application/wasm";
        return "application/octet-stream";
    }

    private static String readLine(InputStream input) throws IOException {
        ByteArrayOutputStream line = new ByteArrayOutputStream(128);
        int value;
        while ((value = input.read()) != -1) {
            if (value == '\n') {
                byte[] bytes = line.toByteArray();
                int length = bytes.length;
                if (length > 0 && bytes[length - 1] == '\r') length -= 1;
                return new String(bytes, 0, length, StandardCharsets.UTF_8);
            }
            line.write(value);
        }
        if (line.size() == 0) return null;
        return new String(line.toByteArray(), StandardCharsets.UTF_8);
    }

    private static byte[] readAll(InputStream stream) throws IOException {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        byte[] chunk = new byte[64 * 1024];
        int read;
        while ((read = stream.read(chunk)) != -1) {
            buffer.write(chunk, 0, read);
        }
        return buffer.toByteArray();
    }
}
