package uz.nailartistry.app;

import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // Встроенные на страницу окна (карта Яндекса и т.п.) грузятся внутри страницы.
        // Capacitor по умолчанию перехватывает и их как «внешние ссылки» — тогда карта не показывается.
        // Внешние ссылки самой страницы (Telegram, звонок, маршрут) по-прежнему открываются в своих приложениях.
        bridge.setWebViewClient(new BridgeWebViewClient(bridge) {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) {
                    return false;
                }
                return super.shouldOverrideUrlLoading(view, request);
            }
        });
    }
}
