package uz.nailartistry.app.studio

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoFixHigh
import androidx.compose.material.icons.filled.Brush
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Collections
import androidx.compose.material.icons.outlined.AutoFixHigh
import androidx.compose.material.icons.outlined.Brush
import androidx.compose.material.icons.outlined.CameraAlt
import androidx.compose.material.icons.outlined.Collections
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import uz.nailartistry.app.studio.ui.screens.CollageStudioScreen
import uz.nailartistry.app.studio.ui.screens.PhotoFittingScreen
import uz.nailartistry.app.studio.ui.screens.SavedGalleryScreen
import uz.nailartistry.app.studio.ui.screens.StudioScreen
import uz.nailartistry.app.studio.ui.screens.TemplatesCatalogScreen
import uz.nailartistry.app.studio.ui.theme.NailPlumDark
import uz.nailartistry.app.studio.ui.theme.NailRoseGold
import uz.nailartistry.app.studio.ui.theme.NailTraceTheme
import uz.nailartistry.app.studio.ui.viewmodel.NailTraceViewModel

/**
 * «Студия дизайна» (бывшее приложение NailTrace) внутри приложения NailArtistry.
 * Открывается из меню сайта (плагин NailStudio) или долгим нажатием на значок.
 * Кнопка «Назад» со вкладки «Студия» возвращает в салон.
 */
class StudioActivity : ComponentActivity() {

    companion object {
        const val EXTRA_DARK = "dark"
        private const val PREFS = "nail_studio"
    }

    private val viewModel: NailTraceViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        // Тема как в приложении салона: сайт передаёт свою тему, запоминаем её для ярлыка на значке
        val prefs = getSharedPreferences(PREFS, MODE_PRIVATE)
        if (intent.hasExtra(EXTRA_DARK)) {
            prefs.edit().putBoolean(EXTRA_DARK, intent.getBooleanExtra(EXTRA_DARK, false)).apply()
        }
        val savedDark: Boolean? = if (prefs.contains(EXTRA_DARK)) prefs.getBoolean(EXTRA_DARK, false) else null

        setContent {
            NailTraceTheme(darkTheme = savedDark ?: isSystemInDarkTheme()) {
                val selectedTab by viewModel.selectedTab.collectAsState()
                var isViewingSavedGallery by remember { mutableStateOf(false) }

                BackHandler(enabled = isViewingSavedGallery || selectedTab != 1) {
                    if (isViewingSavedGallery) {
                        isViewingSavedGallery = false
                    } else if (selectedTab != 1) {
                        viewModel.setSelectedTab(1)
                    }
                }

                Scaffold(
                    modifier = Modifier.fillMaxSize(),
                    contentWindowInsets = WindowInsets.safeDrawing,
                    bottomBar = {
                        if (!isViewingSavedGallery) {
                            NavigationBar(
                                containerColor = MaterialTheme.colorScheme.surfaceContainer,
                                modifier = Modifier
                                    .windowInsetsPadding(WindowInsets.navigationBars)
                                    .testTag("main_navigation_bar")
                            ) {
                                NavigationBarItem(
                                    selected = selectedTab == 0,
                                    onClick = { viewModel.setSelectedTab(0) },
                                    icon = {
                                        Icon(
                                            if (selectedTab == 0) Icons.Filled.AutoFixHigh else Icons.Outlined.AutoFixHigh,
                                            contentDescription = "Шаблоны"
                                        )
                                    },
                                    label = { Text("Шаблоны", fontSize = 11.sp, fontWeight = if (selectedTab == 0) FontWeight.Bold else FontWeight.Normal) },
                                    colors = NavigationBarItemDefaults.colors(
                                        selectedIconColor = NailPlumDark,
                                        indicatorColor = NailRoseGold
                                    ),
                                    modifier = Modifier.testTag("nav_tab_templates")
                                )

                                NavigationBarItem(
                                    selected = selectedTab == 1,
                                    onClick = { viewModel.setSelectedTab(1) },
                                    icon = {
                                        Icon(
                                            if (selectedTab == 1) Icons.Filled.Brush else Icons.Outlined.Brush,
                                            contentDescription = "Студия"
                                        )
                                    },
                                    label = { Text("Студия", fontSize = 11.sp, fontWeight = if (selectedTab == 1) FontWeight.Bold else FontWeight.Normal) },
                                    colors = NavigationBarItemDefaults.colors(
                                        selectedIconColor = NailPlumDark,
                                        indicatorColor = NailRoseGold
                                    ),
                                    modifier = Modifier.testTag("nav_tab_studio")
                                )

                                NavigationBarItem(
                                    selected = selectedTab == 2,
                                    onClick = { viewModel.setSelectedTab(2) },
                                    icon = {
                                        Icon(
                                            if (selectedTab == 2) Icons.Filled.CameraAlt else Icons.Outlined.CameraAlt,
                                            contentDescription = "Примерка"
                                        )
                                    },
                                    label = { Text("Примерка", fontSize = 11.sp, fontWeight = if (selectedTab == 2) FontWeight.Bold else FontWeight.Normal) },
                                    colors = NavigationBarItemDefaults.colors(
                                        selectedIconColor = NailPlumDark,
                                        indicatorColor = NailRoseGold
                                    ),
                                    modifier = Modifier.testTag("nav_tab_tryon")
                                )

                                NavigationBarItem(
                                    selected = selectedTab == 3,
                                    onClick = { viewModel.setSelectedTab(3) },
                                    icon = {
                                        Icon(
                                            if (selectedTab == 3) Icons.Filled.Collections else Icons.Outlined.Collections,
                                            contentDescription = "Коллажи"
                                        )
                                    },
                                    label = { Text("Коллажи", fontSize = 11.sp, fontWeight = if (selectedTab == 3) FontWeight.Bold else FontWeight.Normal) },
                                    colors = NavigationBarItemDefaults.colors(
                                        selectedIconColor = NailPlumDark,
                                        indicatorColor = NailRoseGold
                                    ),
                                    modifier = Modifier.testTag("nav_tab_collages")
                                )
                            }
                        }
                    }
                ) { innerPadding ->
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(innerPadding)
                    ) {
                        if (isViewingSavedGallery) {
                            SavedGalleryScreen(
                                viewModel = viewModel,
                                onBackClick = { isViewingSavedGallery = false }
                            )
                        } else {
                            AnimatedContent(
                                targetState = selectedTab,
                                transitionSpec = { fadeIn() togetherWith fadeOut() },
                                label = "TabTransition"
                            ) { tab ->
                                when (tab) {
                                    0 -> TemplatesCatalogScreen(viewModel = viewModel)
                                    1 -> StudioScreen(
                                        viewModel = viewModel,
                                        onNavigateToTryOn = { viewModel.setSelectedTab(2) },
                                        onNavigateToCollage = { viewModel.setSelectedTab(3) },
                                        onNavigateToCatalog = { viewModel.setSelectedTab(0) }
                                    )
                                    2 -> PhotoFittingScreen(
                                        viewModel = viewModel,
                                        onNavigateToCollage = { viewModel.setSelectedTab(3) }
                                    )
                                    3 -> CollageStudioScreen(
                                        viewModel = viewModel,
                                        onNavigateToSavedGallery = { isViewingSavedGallery = true }
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
