package uz.nailartistry.app;

import android.graphics.Color;
import android.view.View;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Цвет полос под строкой состояния и панелью навигации — в тон текущей теме сайта. */
@CapacitorPlugin(name = "AppTheme")
public class AppThemePlugin extends Plugin {

    @PluginMethod
    public void setBackground(PluginCall call) {
        String color = call.getString("color");
        if (color == null) {
            call.reject("color is required");
            return;
        }
        final int parsed;
        try {
            parsed = Color.parseColor(color.trim());
        } catch (IllegalArgumentException e) {
            call.reject("bad color");
            return;
        }
        getActivity().runOnUiThread(() -> {
            View parent = (View) getBridge().getWebView().getParent();
            parent.setBackgroundColor(parsed);
            getActivity().getWindow().getDecorView().setBackgroundColor(parsed);
        });
        call.resolve(new JSObject());
    }
}
