package uz.nailartistry.app.studio.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Brush
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Collections
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.FitScreen
import androidx.compose.material.icons.filled.Fullscreen
import androidx.compose.material.icons.filled.FullscreenExit
import androidx.compose.material.icons.filled.GridView
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.LockOpen
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.PhotoLibrary
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import uz.nailartistry.app.studio.data.local.PresetTemplates
import uz.nailartistry.app.studio.data.model.FingerType
import uz.nailartistry.app.studio.data.model.NailShape
import uz.nailartistry.app.studio.data.model.PresetColors
import uz.nailartistry.app.studio.ui.components.NailCanvas
import uz.nailartistry.app.studio.ui.components.NailControls
import uz.nailartistry.app.studio.ui.theme.NailGoldAccent
import uz.nailartistry.app.studio.ui.theme.NailPlumDark
import uz.nailartistry.app.studio.ui.theme.NailPlumMedium
import uz.nailartistry.app.studio.ui.theme.NailRoseGold
import uz.nailartistry.app.studio.ui.viewmodel.NailTraceViewModel

enum class StudioSizeMode(val titleRu: String, val descRu: String) {
    HALF_SCREEN("50% (Половина экрана)", "Белое окно на пол-экрана + панель настроек"),
    FULL_SCREEN("100% (Во весь экран)", "Максимальное белое окно на весь экран")
}

@Composable
fun StudioScreen(
    viewModel: NailTraceViewModel,
    onNavigateToTryOn: () -> Unit,
    onNavigateToCollage: () -> Unit,
    onNavigateToCatalog: () -> Unit
) {
    val config by viewModel.designConfig.collectAsState()
    val activeFinger by viewModel.activeFinger.collectAsState()
    val isDrawingMode by viewModel.isDrawingMode.collectAsState()
    val activeDrawColor by viewModel.activeDrawColor.collectAsState()
    val activeStrokeWidth by viewModel.activeStrokeWidth.collectAsState()

    // Mode state: Default = HALF_SCREEN (exactly 50% split) with toggle to FULL_SCREEN (100%)
    var sizeMode by remember { mutableStateOf(StudioSizeMode.HALF_SCREEN) }
    var showQuickTemplatePicker by remember { mutableStateOf(false) }
    var showQuickShapePicker by remember { mutableStateOf(false) }
    var showQuickColorPicker by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .testTag("studio_screen")
    ) {
        if (sizeMode == StudioSizeMode.HALF_SCREEN) {
            // ================= 1. HALF SCREEN MODE (50% / 50% SPLIT) =================
            Column(modifier = Modifier.fillMaxSize()) {
                // Top Action & Status Bar
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 6.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Студия дизайна",
                            style = MaterialTheme.typography.titleMedium,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = "50% экрана • 1:1",
                            style = MaterialTheme.typography.bodySmall,
                            fontSize = 11.sp,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }

                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        // Switch to Fullscreen button
                        FilledTonalButton(
                            onClick = { sizeMode = StudioSizeMode.FULL_SCREEN },
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.filledTonalButtonColors(
                                containerColor = NailRoseGold.copy(alpha = 0.3f),
                                contentColor = MaterialTheme.colorScheme.onSurface
                            ),
                            modifier = Modifier.testTag("toggle_fullscreen_btn")
                        ) {
                            Icon(Icons.Default.Fullscreen, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Во весь экран", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                        }

                        Button(
                            onClick = onNavigateToTryOn,
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary, contentColor = MaterialTheme.colorScheme.onPrimary),
                            modifier = Modifier.testTag("goto_tryon_btn")
                        ) {
                            Icon(Icons.Default.CameraAlt, contentDescription = null, modifier = Modifier.size(15.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("Примерка", fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }

                // 5-Finger Selector Row
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 14.dp, vertical = 2.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Палец:", fontSize = 12.sp, fontWeight = FontWeight.Bold)

                        FingerType.values().forEach { finger ->
                            val isSelected = activeFinger == finger
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = if (isSelected) NailRoseGold else MaterialTheme.colorScheme.surfaceContainer,
                                modifier = Modifier
                                    .clickable { viewModel.selectFinger(finger) }
                                    .testTag("finger_tab_${finger.name}")
                            ) {
                                Text(
                                    text = "${finger.shortNameRu} ${finger.titleRu.take(3)}",
                                    fontSize = 11.sp,
                                    fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
                                    color = if (isSelected) NailPlumDark else MaterialTheme.colorScheme.onSurface,
                                    modifier = Modifier.padding(horizontal = 6.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }

                    IconButton(
                        onClick = { viewModel.applyDesignToAllFingers() },
                        modifier = Modifier.size(28.dp).testTag("apply_all_fingers_btn")
                    ) {
                        Icon(
                            Icons.Default.ContentCopy,
                            contentDescription = "Применить на все 5 пальцев",
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }

                // TOP HALF: The "Белое окно" Canvas (EXACT 50% OF SCREEN)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f)
                        .padding(horizontal = 12.dp, vertical = 4.dp),
                    contentAlignment = Alignment.Center
                ) {
                    NailCanvas(
                        config = config,
                        modifier = Modifier.fillMaxSize(),
                        isDrawingMode = isDrawingMode,
                        activeDrawColor = activeDrawColor,
                        activeStrokeWidth = activeStrokeWidth,
                        onConfigChange = { viewModel.updateDesignConfig(it) },
                        onAddStroke = { viewModel.addStroke(it) }
                    )
                }

                // BOTTOM HALF: Controls Bottom Panel (EXACT 50% OF SCREEN)
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f)
                ) {
                    NailControls(
                        config = config,
                        isDrawingMode = isDrawingMode,
                        activeDrawColor = activeDrawColor,
                        activeStrokeWidth = activeStrokeWidth,
                        modifier = Modifier.fillMaxSize(),
                        onConfigChange = { viewModel.updateDesignConfig(it) },
                        onToggleDrawingMode = { viewModel.toggleDrawingMode(it) },
                        onDrawColorChange = { viewModel.setDrawColor(it) },
                        onStrokeWidthChange = { viewModel.setStrokeWidth(it) },
                        onClearStrokes = { viewModel.clearStrokes() },
                        onBrowseTemplatesClick = onNavigateToCatalog
                    )
                }
            }
        } else {
            // ================= 2. FULL SCREEN MODE (100% MAXIMIZED WINDOW) =================
            Box(modifier = Modifier.fillMaxSize()) {
                // Full Screen White Window Canvas
                NailCanvas(
                    config = config,
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(6.dp),
                    isDrawingMode = isDrawingMode,
                    activeDrawColor = activeDrawColor,
                    activeStrokeWidth = activeStrokeWidth,
                    onConfigChange = { viewModel.updateDesignConfig(it) },
                    onAddStroke = { viewModel.addStroke(it) }
                )

                // Top Floating Header Overlay
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 12.dp)
                        .align(Alignment.TopCenter),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // Finger Selector Bar Floating
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = NailPlumDark.copy(alpha = 0.85f),
                        contentColor = Color.White,
                        shadowElevation = 6.dp
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            FingerType.values().forEach { finger ->
                                val isSelected = activeFinger == finger
                                Surface(
                                    shape = RoundedCornerShape(12.dp),
                                    color = if (isSelected) NailRoseGold else Color.Transparent,
                                    modifier = Modifier.clickable { viewModel.selectFinger(finger) }
                                ) {
                                    Text(
                                        text = "${finger.shortNameRu}",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (isSelected) NailPlumDark else Color.White,
                                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                    )
                                }
                            }
                        }
                    }

                    // Return to 50% Half Screen Button
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = Color.White.copy(alpha = 0.92f),
                        shadowElevation = 6.dp,
                        modifier = Modifier.clickable { sizeMode = StudioSizeMode.HALF_SCREEN }.testTag("exit_fullscreen_btn")
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(Icons.Default.FullscreenExit, contentDescription = null, tint = NailPlumDark, modifier = Modifier.size(18.dp))
                            Spacer(modifier = Modifier.width(4.dp))
                            Text("1/2 экрана", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = NailPlumDark)
                        }
                    }
                }

                // Bottom Floating Control Bar (Glassmorphic Toolbar)
                Surface(
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .padding(bottom = 16.dp, start = 12.dp, end = 12.dp),
                    shape = RoundedCornerShape(24.dp),
                    color = NailPlumDark.copy(alpha = 0.9f),
                    contentColor = Color.White,
                    shadowElevation = 10.dp
                ) {
                    Row(
                        modifier = Modifier
                            .padding(horizontal = 10.dp, vertical = 6.dp)
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        // 1. Templates Catalog Button
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = NailRoseGold,
                            modifier = Modifier.clickable { onNavigateToCatalog() }.testTag("fullscreen_open_catalog")
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.GridView, contentDescription = null, tint = NailPlumDark, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Шаблоны", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = NailPlumDark)
                            }
                        }

                        // 2. Shape Selector Quick Button
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color.White.copy(alpha = 0.15f),
                            modifier = Modifier.clickable { showQuickShapePicker = !showQuickShapePicker }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("Форма: ${config.shape.displayNameRu}", fontSize = 12.sp, color = Color.White)
                            }
                        }

                        // 3. Color Palette Quick Button
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = Color.White.copy(alpha = 0.15f),
                            modifier = Modifier.clickable { showQuickColorPicker = !showQuickColorPicker }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(14.dp)
                                        .clip(CircleShape)
                                        .background(config.baseColor.color)
                                )
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(config.baseColor.name, fontSize = 12.sp, color = Color.White)
                            }
                        }

                        // 4. Scale Lock Toggle
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = if (config.isScaleLocked) Color(0xFF00C853) else Color.White.copy(alpha = 0.15f),
                            modifier = Modifier.clickable {
                                viewModel.updateDesignConfig(config.copy(isScaleLocked = !config.isScaleLocked))
                            }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    if (config.isScaleLocked) Icons.Default.Lock else Icons.Default.LockOpen,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(16.dp)
                                )
                                Spacer(modifier = Modifier.width(4.dp))
                                Text(
                                    if (config.isScaleLocked) "1:1 Замок" else "Масштаб",
                                    fontSize = 12.sp,
                                    color = Color.White
                                )
                            }
                        }

                        // 5. Drawing Mode Toggle
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = if (isDrawingMode) NailGoldAccent else Color.White.copy(alpha = 0.15f),
                            modifier = Modifier.clickable { viewModel.toggleDrawingMode(!isDrawingMode) }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.Brush, contentDescription = null, tint = if (isDrawingMode) NailPlumDark else Color.White, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Кисть", fontSize = 12.sp, color = if (isDrawingMode) NailPlumDark else Color.White)
                            }
                        }

                        // 6. Lightbox Tracing Mode Toggle
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = if (config.isLightboxTracingMode) NailGoldAccent else Color.White.copy(alpha = 0.15f),
                            modifier = Modifier.clickable {
                                viewModel.updateDesignConfig(config.copy(isLightboxTracingMode = !config.isLightboxTracingMode))
                            }
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.WbSunny, contentDescription = null, tint = if (config.isLightboxTracingMode) NailPlumDark else Color.White, modifier = Modifier.size(16.dp))
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Калька", fontSize = 12.sp, color = if (config.isLightboxTracingMode) NailPlumDark else Color.White)
                            }
                        }
                    }
                }

                // Quick Shape Picker Popover Modal
                if (showQuickShapePicker) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color.Black.copy(alpha = 0.4f))
                            .clickable { showQuickShapePicker = false },
                        contentAlignment = Alignment.Center
                    ) {
                        Card(
                            modifier = Modifier
                                .padding(24.dp)
                                .clickable(enabled = false) {},
                            shape = RoundedCornerShape(20.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Text("Выберите форму ногтя", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                                Spacer(modifier = Modifier.height(12.dp))
                                NailShape.values().forEach { shape ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(if (config.shape == shape) NailRoseGold.copy(alpha = 0.25f) else Color.Transparent)
                                            .clickable {
                                                viewModel.setShape(shape)
                                                showQuickShapePicker = false
                                            }
                                            .padding(12.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column {
                                            Text(shape.displayNameRu, fontWeight = FontWeight.SemiBold)
                                            Text(shape.descriptionRu, fontSize = 11.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                // Quick Color Picker Popover Modal
                if (showQuickColorPicker) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color.Black.copy(alpha = 0.4f))
                            .clickable { showQuickColorPicker = false },
                        contentAlignment = Alignment.Center
                    ) {
                        Card(
                            modifier = Modifier
                                .padding(24.dp)
                                .clickable(enabled = false) {},
                            shape = RoundedCornerShape(20.dp),
                            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface)
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Text("Базовый цвет покрытия", fontWeight = FontWeight.Bold, fontSize = 16.sp)
                                Spacer(modifier = Modifier.height(12.dp))
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .horizontalScroll(rememberScrollState()),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                                ) {
                                    PresetColors.all.forEach { colorItem ->
                                        Column(
                                            horizontalAlignment = Alignment.CenterHorizontally,
                                            modifier = Modifier.clickable {
                                                viewModel.setBaseColor(colorItem)
                                                showQuickColorPicker = false
                                            }
                                        ) {
                                            Box(
                                                modifier = Modifier
                                                    .size(36.dp)
                                                    .clip(CircleShape)
                                                    .background(colorItem.color)
                                            )
                                            Spacer(modifier = Modifier.height(4.dp))
                                            Text(colorItem.name.take(6), fontSize = 10.sp)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
