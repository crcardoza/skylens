import com.sun.net.httpserver.*;
import java.io.*;
import java.net.*;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.*;
import static java.nio.charset.StandardCharsets.UTF_8;

/** Loopback-only demo host. */
public final class Labs {
    public static void main(String[] args) throws Exception {
        int port = args.length == 0 ? 8090 : Integer.parseInt(args[0]);
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1",port),32);
        server.createContext("/", x -> {
            try(x) {
                String base="127.0.0.1:"+port;
                if (!base.equals(x.getRequestHeaders().getFirst("Host"))) { status(x,403); return; }
                serve(x,Path.of("."),"skylens",x.getRequestURI().getPath().substring(1),"http://"+base);
            }
        });
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.start();
        System.out.println("http://127.0.0.1:"+port+"/");
    }

    static void status(HttpExchange x,int code) throws IOException {
        x.sendResponseHeaders(code,-1);
    }

    static void serve(HttpExchange x,Path dir,String app,String file,String origin) throws IOException {
        var headers=x.getResponseHeaders();
        headers.set("Cache-Control","no-store");
        headers.set("X-Content-Type-Options","nosniff");
        headers.set("Referrer-Policy","no-referrer");
        headers.set("Content-Security-Policy","default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'; style-src 'self' 'unsafe-inline'; connect-src 'self'"+(app.equals("skylens")?" https://api.open-meteo.com":""));
        if(file.isEmpty()) file="index.html";
        String mime=switch(file) {
            case "index.html" -> "text/html";
            case "app.js" -> "text/javascript";
            case "style.css" -> "text/css";
            case "model.json" -> "application/json";
            default -> "";
        };
        if(mime.isEmpty() || !Files.isRegularFile(dir.resolve(file))) { status(x,404); return; }
        if(!Set.of("GET","HEAD").contains(x.getRequestMethod())) { status(x,405); return; }
        headers.set("Content-Type",mime+"; charset=utf-8");
        if(x.getRequestMethod().equals("HEAD")) { status(x,200); return; }
        byte[] bytes=Files.readAllBytes(dir.resolve(file));
        x.sendResponseHeaders(200,bytes.length);
        x.getResponseBody().write(bytes);
    }

}
