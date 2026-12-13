package uz.nailartistry.app;

import android.content.Intent;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import uz.nailartistry.app.studio.StudioActivity;

/** Открывает «Студию дизайна» (NailTrace) из сайта: NailStudio.open({ dark }) */
@CapacitorPlugin(name = "NailStudio")
public class NailStudioPlugin extends Plugin {

    @PluginMethod
    public void open(PluginCall call) {
        Intent intent = new Intent(getContext(), StudioActivity.class);
        Boolean dark = call.getBoolean("dark");
        if (dark != null) {
            intent.putExtra(StudioActivity.EXTRA_DARK, dark.booleanValue());
        }
        getActivity().startActivity(intent);
        call.resolve();
    }
}
