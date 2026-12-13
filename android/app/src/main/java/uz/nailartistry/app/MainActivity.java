package uz.nailartistry.app;

import android.content.res.Configuration;
import android.os.Bundle;
import android.view.View;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppThemePlugin.class);
        registerPlugin(NailStudioPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        // Страница всегда ниже строки состояния и выше панели навигации / клавиатуры —
        // не зависит от версии сайта. Полосы закрашиваются цветом фона (AppThemePlugin).
        WebView webView = bridge.getWebView();
        View parent = (View) webView.getParent();
        parent.setBackgroundColor(ContextCompat.getColor(this, R.color.app_bars));
        ViewCompat.setOnApplyWindowInsetsListener(parent, (v, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
            v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            return WindowInsetsCompat.CONSUMED;
        });

        // Значки строки состояния: тёмные на светлом фоне, светлые на тёмном (сайт потом уточняет по своей теме)
        webView.post(() -> {
            boolean night = (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
            WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
            bars.setAppearanceLightStatusBars(!night);
            bars.setAppearanceLightNavigationBars(!night);
        });

        // Встроенные на страницу окна (карта Яндекса) грузятся внутри страницы, а не открываются как внешние ссылки.
        // Внешние ссылки самой страницы (Telegram, звонок, маршрут) по-прежнему открываются в своих приложениях.
        bridge.setWebViewClient(new BridgeWebViewClient(bridge) {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) {
                    return false;
                }
                return super.shouldOverrideUrlLoading(view, request);
            }

            // Если система выгрузила движок страницы (нехватка памяти), перезапускаем экран, а не падаем
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                MainActivity.this.recreate();
                return true;
            }
        });
    }
}
