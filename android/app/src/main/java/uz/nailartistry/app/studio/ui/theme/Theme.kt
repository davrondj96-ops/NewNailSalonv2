package uz.nailartistry.app.studio.ui.theme

import android.app.Activity
import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

private val DarkColorScheme = darkColorScheme(
    primary = NailRoseGold,
    onPrimary = NailPlumDark,
    primaryContainer = NailPlumMedium,
    onPrimaryContainer = NailBlush,
    secondary = NailChampagne,
    onSecondary = NailPlumDark,
    secondaryContainer = NailPlumLight,
    onSecondaryContainer = NailChampagne,
    tertiary = NailGoldAccent,
    background = DarkSurface,
    onBackground = LightSurface,
    surface = DarkSurface,
    onSurface = LightSurface,
    surfaceContainer = DarkSurfaceContainer,
    surfaceVariant = NailPlumMedium,
    onSurfaceVariant = NailBlush
)

private val LightColorScheme = lightColorScheme(
    primary = Purple40,
    onPrimary = LightSurface,
    primaryContainer = NailBlush,
    onPrimaryContainer = NailPlumDark,
    secondary = PurpleGrey40,
    onSecondary = LightSurface,
    secondaryContainer = LightSurfaceContainer,
    onSecondaryContainer = NailPlumDark,
    tertiary = NailRoseGoldDark,
    background = LightSurface,
    onBackground = DarkSurface,
    surface = LightSurface,
    onSurface = DarkSurface,
    surfaceContainer = LightSurfaceContainer,
    surfaceVariant = LightSurfaceContainer,
    onSurfaceVariant = NailPlumDark
)

@Composable
fun NailTraceTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    dynamicColor: Boolean = false, // Keep branded luxury palette
    content: @Composable () -> Unit
) {
    val colorScheme = when {
        dynamicColor && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            val context = LocalContext.current
            if (darkTheme) dynamicDarkColorScheme(context) else dynamicLightColorScheme(context)
        }
        darkTheme -> DarkColorScheme
        else -> LightColorScheme
    }

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as? Activity)?.window
            if (window != null) {
                window.statusBarColor = colorScheme.background.toArgb()
                WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = !darkTheme
            }
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
