package uz.nailartistry.app.studio.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoFixHigh
import androidx.compose.material.icons.filled.Brush
import androidx.compose.material.icons.filled.Category
import androidx.compose.material.icons.filled.CenterFocusStrong
import androidx.compose.material.icons.filled.CleaningServices
import androidx.compose.material.icons.filled.DeleteSweep
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.LockOpen
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Tune
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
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
import uz.nailartistry.app.studio.data.model.NailArtStencil
import uz.nailartistry.app.studio.data.model.NailBaseColor
import uz.nailartistry.app.studio.data.model.NailDesignConfig
import uz.nailartistry.app.studio.data.model.NailShape
import uz.nailartistry.app.studio.data.model.PresetColors
import uz.nailartistry.app.studio.ui.theme.NailGoldAccent
import uz.nailartistry.app.studio.ui.theme.NailPlumDark
import uz.nailartistry.app.studio.ui.theme.NailPlumLight
import uz.nailartistry.app.studio.ui.theme.NailPlumMedium
import uz.nailartistry.app.studio.ui.theme.NailRoseGold

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NailControls(
    config: NailDesignConfig,
    isDrawingMode: Boolean,
    activeDrawColor: Color,
    activeStrokeWidth: Float,
    modifier: Modifier = Modifier,
    onConfigChange: (NailDesignConfig) -> Unit,
    onToggleDrawingMode: (Boolean) -> Unit,
    onDrawColorChange: (Color) -> Unit,
    onStrokeWidthChange: (Float) -> Unit,
    onClearStrokes: () -> Unit,
    onBrowseTemplatesClick: () -> Unit
) {
    var selectedTab by remember { mutableIntStateOf(0) }

    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer),
        elevation = CardDefaults.cardElevation(defaultElevation = 6.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            // Tab Selector: 0 = Форма & База, 1 = Шаблон рисунка, 2 = Кисть & Эскиз
            TabRow(
                selectedTabIndex = selectedTab,
                containerColor = Color.Transparent,
                contentColor = MaterialTheme.colorScheme.primary,
                divider = {}
            ) {
                Tab(
                    selected = selectedTab == 0,
                    onClick = {
                        selectedTab = 0
                        onToggleDrawingMode(false)
                    },
                    text = { Text("Форма & База", fontSize = 13.sp, fontWeight = FontWeight.Medium) },
                    icon = { Icon(Icons.Default.Palette, contentDescription = null, modifier = Modifier.size(18.dp)) }
                )
                Tab(
                    selected = selectedTab == 1,
                    onClick = {
                        selectedTab = 1
                        onToggleDrawingMode(false)
                    },
                    text = { Text("Шаблон", fontSize = 13.sp, fontWeight = FontWeight.Medium) },
                    icon = { Icon(Icons.Default.AutoFixHigh, contentDescription = null, modifier = Modifier.size(18.dp)) }
                )
                Tab(
                    selected = selectedTab == 2,
                    onClick = {
                        selectedTab = 2
                        onToggleDrawingMode(true)
                    },
                    text = { Text("Кисть", fontSize = 13.sp, fontWeight = FontWeight.Medium) },
                    icon = { Icon(Icons.Default.Brush, contentDescription = null, modifier = Modifier.size(18.dp)) }
                )
            }

            Spacer(modifier = Modifier.height(12.dp))

            when (selectedTab) {
                0 -> {
                    // Shape & Base Color Controls
                    Text("Форма ногтя:", style = MaterialTheme.typography.labelLarge, color = MaterialTheme.colorScheme.onSurface)
                    Spacer(modifier = Modifier.height(6.dp))
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        NailShape.values().forEach { shape ->
                            FilterChip(
                                selected = config.shape == shape,
                                onClick = { onConfigChange(config.copy(shape = shape)) },
                                label = { Text(shape.displayNameRu, fontSize = 13.sp) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = NailRoseGold,
                                    selectedLabelColor = NailPlumDark
                                )
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(10.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text("Длина ногтя:", style = MaterialTheme.typography.labelLarge)
                        Text(
                            text = when {
                                config.lengthRatio < 0.95f -> "Короткие"
                                config.lengthRatio < 1.3f -> "Средние"
                                config.lengthRatio < 1.6f -> "Длинные"
                                else -> "Экстра"
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.primary,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Slider(
                        value = config.lengthRatio,
                        onValueChange = { onConfigChange(config.copy(lengthRatio = it)) },
                        valueRange = 0.75f..1.85f,
                        colors = SliderDefaults.colors(thumbColor = NailRoseGold, activeTrackColor = NailRoseGold)
                    )

                    Spacer(modifier = Modifier.height(8.dp))
                    Text("Цвет покрытия (База / Гель):", style = MaterialTheme.typography.labelLarge)
                    Spacer(modifier = Modifier.height(8.dp))
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        PresetColors.all.forEach { baseColor ->
                            ColorSwatchItem(
                                color = baseColor.color,
                                isSelected = config.baseColor.id == baseColor.id,
                                tooltip = baseColor.name,
                                onClick = { onConfigChange(config.copy(baseColor = baseColor)) }
                            )
                        }
                    }
                }

                1 -> {
                    // Nail Art Stencil Controls
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = config.stencil?.name ?: "Шаблон не выбран",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onSurface
                            )
                            Text(
                                text = if (config.stencil != null) "Категория: ${config.stencil.category.titleRu}" else "Выберите рисунок из библиотеки",
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                        }
                        OutlinedButton(
                            onClick = onBrowseTemplatesClick,
                            modifier = Modifier.testTag("open_templates_catalog_btn")
                        ) {
                            Icon(Icons.Default.Category, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(modifier = Modifier.width(6.dp))
                            Text("Каталог", fontSize = 12.sp)
                        }
                    }

                    if (config.stencil != null) {
                        Spacer(modifier = Modifier.height(10.dp))

                        // Scale Lock & Reset bar
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Surface(
                                shape = RoundedCornerShape(12.dp),
                                color = if (config.isScaleLocked) Color(0xFF00C853).copy(alpha = 0.15f) else MaterialTheme.colorScheme.surface,
                                modifier = Modifier.clickable {
                                    onConfigChange(config.copy(isScaleLocked = !config.isScaleLocked))
                                }
                            ) {
                                Row(
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Icon(
                                        imageVector = if (config.isScaleLocked) Icons.Default.Lock else Icons.Default.LockOpen,
                                        contentDescription = null,
                                        tint = if (config.isScaleLocked) Color(0xFF00C853) else MaterialTheme.colorScheme.onSurface,
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = if (config.isScaleLocked) "Масштаб зафиксирован" else "Фиксация масштаба",
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = if (config.isScaleLocked) Color(0xFF00C853) else MaterialTheme.colorScheme.onSurface
                                    )
                                }
                            }

                            IconButton(
                                onClick = {
                                    onConfigChange(
                                        config.copy(
                                            stencilOffsetX = 0f,
                                            stencilOffsetY = 0f,
                                            stencilScale = 1.0f,
                                            stencilRotation = 0f
                                        )
                                    )
                                }
                            ) {
                                Icon(Icons.Default.CenterFocusStrong, contentDescription = "По центру", tint = MaterialTheme.colorScheme.primary)
                            }
                        }

                        // Stencil Opacity Slider
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Text("Прозрачность:", style = MaterialTheme.typography.bodySmall)
                            Text("${(config.stencilOpacity * 100).toInt()}%", style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Bold)
                        }
                        Slider(
                            value = config.stencilOpacity,
                            onValueChange = { onConfigChange(config.copy(stencilOpacity = it)) },
                            valueRange = 0.1f..1.0f,
                            colors = SliderDefaults.colors(thumbColor = NailRoseGold, activeTrackColor = NailRoseGold)
                        )

                        // Stencil Colors
                        Text("Цвет линий рисунка:", style = MaterialTheme.typography.labelSmall)
                        Spacer(modifier = Modifier.height(6.dp))
                        val stencilColors = listOf(
                            Color(0xFF1E1B1E) to "Черный",
                            Color(0xFFFFFFFF) to "Белый",
                            Color(0xFFD4AF37) to "Золото",
                            Color(0xFFC0C0C0) to "Серебро",
                            Color(0xFF900C3F) to "Бордо",
                            Color(0xFF1A5276) to "Индиго",
                            Color(0xFF196F3D) to "Изумруд",
                            Color(0xFFE84393) to "Розовый"
                        )
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            stencilColors.forEach { (col, name) ->
                                ColorSwatchItem(
                                    color = col,
                                    isSelected = config.stencilColor == col,
                                    tooltip = name,
                                    onClick = { onConfigChange(config.copy(stencilColor = col)) }
                                )
                            }
                        }
                    } else {
                        Spacer(modifier = Modifier.height(14.dp))
                        Text(
                            "Нажмите «Каталог», чтобы выбрать один из 20+ готовых маникюрных шаблонов или нарисуйте свой во вкладке «Кисть».",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }

                2 -> {
                    // Freehand Brush & Sketching Mode
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Режим свободного рисования эскиза",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold
                        )
                        IconButton(onClick = onClearStrokes) {
                            Icon(Icons.Default.DeleteSweep, contentDescription = "Очистить рисунок", tint = Color(0xFFD32F2F))
                        }
                    }
                    Text(
                        "Рисуйте прямо по ногтю в белом окне пальцем или стилусом:",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )

                    Spacer(modifier = Modifier.height(10.dp))
                    Text("Толщина кисти: ${activeStrokeWidth.toInt()} px", style = MaterialTheme.typography.bodySmall)
                    Slider(
                        value = activeStrokeWidth,
                        onValueChange = onStrokeWidthChange,
                        valueRange = 1.5f..16f,
                        colors = SliderDefaults.colors(thumbColor = NailRoseGold, activeTrackColor = NailRoseGold)
                    )

                    Spacer(modifier = Modifier.height(6.dp))
                    Text("Палитра кисти:", style = MaterialTheme.typography.labelSmall)
                    Spacer(modifier = Modifier.height(6.dp))
                    val drawColors = listOf(
                        Color.Black to "Черный",
                        Color.White to "Белый",
                        Color(0xFFD4AF37) to "Золото",
                        Color(0xFF900C3F) to "Рубин",
                        Color(0xFF2E86C1) to "Синий",
                        Color(0xFF27AE60) to "Зеленый",
                        Color(0xFFE91E63) to "Неон"
                    )
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        drawColors.forEach { (col, name) ->
                            ColorSwatchItem(
                                color = col,
                                isSelected = activeDrawColor == col,
                                tooltip = name,
                                onClick = { onDrawColorChange(col) }
                            )
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ColorSwatchItem(
    color: Color,
    isSelected: Boolean,
    tooltip: String,
    onClick: () -> Unit
) {
    Box(
        modifier = Modifier
            .size(38.dp)
            .clip(CircleShape)
            .background(color)
            .border(
                width = if (isSelected) 3.dp else 1.5.dp,
                color = if (isSelected) NailPlumMedium else Color(0x33000000),
                shape = CircleShape
            )
            .clickable(onClick = onClick)
            .testTag("color_swatch_${tooltip}"),
        contentAlignment = Alignment.Center
    ) {
        if (isSelected) {
            Box(
                modifier = Modifier
                    .size(10.dp)
                    .clip(CircleShape)
                    .background(if (color == Color.White) Color.Black else Color.White)
            )
        }
    }
}
