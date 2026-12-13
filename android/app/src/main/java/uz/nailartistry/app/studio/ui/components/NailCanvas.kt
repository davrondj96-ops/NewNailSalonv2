package uz.nailartistry.app.studio.ui.components

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Grid4x4
import androidx.compose.material.icons.filled.GridOff
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.LockOpen
import androidx.compose.material.icons.filled.WbSunny
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import uz.nailartistry.app.studio.data.model.DrawingStroke
import uz.nailartistry.app.studio.data.model.NailDesignConfig
import uz.nailartistry.app.studio.ui.theme.NailCanvasWhite
import uz.nailartistry.app.studio.ui.theme.NailGoldAccent
import uz.nailartistry.app.studio.ui.theme.NailGridLine
import uz.nailartistry.app.studio.ui.theme.NailPlumDark
import uz.nailartistry.app.studio.ui.theme.NailRoseGold

@Composable
fun NailCanvas(
    config: NailDesignConfig,
    modifier: Modifier = Modifier,
    isDrawingMode: Boolean = false,
    activeDrawColor: Color = Color.Black,
    activeStrokeWidth: Float = 4f,
    onConfigChange: (NailDesignConfig) -> Unit = {},
    onAddStroke: (DrawingStroke) -> Unit = {}
) {
    var currentStrokePoints = remember { mutableStateListOf<Offset>() }

    // White Studio Box ("Белое окно")
    Card(
        modifier = modifier
            .testTag("white_studio_window")
            .shadow(12.dp, RoundedCornerShape(28.dp)),
        shape = RoundedCornerShape(28.dp),
        colors = CardDefaults.cardColors(containerColor = NailCanvasWhite),
        elevation = CardDefaults.cardElevation(defaultElevation = 8.dp)
    ) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .clipToBounds()
                .then(
                    if (isDrawingMode) {
                        Modifier.pointerInput(isDrawingMode, activeDrawColor, activeStrokeWidth) {
                            detectDragGestures(
                                onDragStart = { offset ->
                                    currentStrokePoints.clear()
                                    currentStrokePoints.add(offset)
                                },
                                onDrag = { change, _ ->
                                    change.consume()
                                    currentStrokePoints.add(change.position)
                                },
                                onDragEnd = {
                                    if (currentStrokePoints.isNotEmpty()) {
                                        onAddStroke(
                                            DrawingStroke(
                                                points = currentStrokePoints.toList(),
                                                color = activeDrawColor.value.toLong(),
                                                strokeWidth = activeStrokeWidth
                                            )
                                        )
                                        currentStrokePoints.clear()
                                    }
                                }
                            )
                        }
                    } else if (!config.isScaleLocked) {
                        Modifier.pointerInput(config.isScaleLocked) {
                            detectTransformGestures { _, pan, zoom, rotation ->
                                onConfigChange(
                                    config.copy(
                                        stencilScale = (config.stencilScale * zoom).coerceIn(0.25f, 3.5f),
                                        stencilRotation = (config.stencilRotation + rotation) % 360f,
                                        stencilOffsetX = config.stencilOffsetX + pan.x,
                                        stencilOffsetY = config.stencilOffsetY + pan.y
                                    )
                                )
                            }
                        }
                    } else {
                        Modifier
                    }
                )
        ) {
            Canvas(modifier = Modifier.fillMaxSize().testTag("nail_canvas_surface")) {
                val canvasWidth = size.width
                val canvasHeight = size.height
                val centerX = canvasWidth / 2f
                val centerY = canvasHeight * 0.48f

                // Millimeter / Grid Calibration Background in White Window
                if (config.showGrid && !config.isLightboxTracingMode) {
                    val gridStep = 40f
                    var x = 0f
                    while (x < canvasWidth) {
                        drawLine(
                            color = NailGridLine,
                            start = Offset(x, 0f),
                            end = Offset(x, canvasHeight),
                            strokeWidth = 1f,
                            pathEffect = PathEffect.dashPathEffect(floatArrayOf(4f, 8f))
                        )
                        x += gridStep
                    }
                    var y = 0f
                    while (y < canvasHeight) {
                        drawLine(
                            color = NailGridLine,
                            start = Offset(0f, y),
                            end = Offset(canvasWidth, y),
                            strokeWidth = 1f,
                            pathEffect = PathEffect.dashPathEffect(floatArrayOf(4f, 8f))
                        )
                        y += gridStep
                    }

                    // Center Axis
                    drawLine(
                        color = Color(0x66E89BA6),
                        start = Offset(centerX, 0f),
                        end = Offset(centerX, canvasHeight),
                        strokeWidth = 1.5f
                    )
                }

                // Calculate Nail Plate Bounds - ENLARGED FOR COMFORTABLE VIEWING AND TRACING
                val nailWidth = canvasWidth * 0.54f
                val nailHeight = nailWidth * 1.55f * config.lengthRatio
                val nailBounds = Rect(
                    left = centerX - nailWidth / 2f,
                    top = centerY - nailHeight * 0.55f,
                    right = centerX + nailWidth / 2f,
                    bottom = centerY + nailHeight * 0.45f
                )

                // 1. Draw Finger Contour & Skin
                if (!config.isLightboxTracingMode) {
                    NailShapeRenderer.drawFingerBase(
                        drawScope = this,
                        bounds = nailBounds,
                        nailLengthRatio = config.lengthRatio
                    )
                }

                // 2. Generate Precise Nail Path
                val nailPath = NailShapeRenderer.createNailPath(
                    bounds = nailBounds,
                    shape = config.shape,
                    lengthRatio = config.lengthRatio
                )

                // 3. Draw Nail Base Polish Layer with Shimmer & Clip
                clipPath(nailPath) {
                    // Base coat color
                    if (config.isLightboxTracingMode) {
                        drawRect(Color.White)
                    } else {
                        drawPath(nailPath, color = config.baseColor.color)

                        // Subtle volume gradient
                        val polishGradient = Brush.horizontalGradient(
                            colors = listOf(
                                Color(0x33000000),
                                Color(0x00FFFFFF),
                                Color(0x22FFFFFF),
                                Color(0x33000000)
                            ),
                            startX = nailBounds.left,
                            endX = nailBounds.right
                        )
                        drawPath(nailPath, brush = polishGradient)

                        // Glitter flakes if polish is glitter/shimmer
                        if (config.baseColor.isGlitter) {
                            val glitterOffsets = listOf(
                                Offset(nailBounds.left + 20f, nailBounds.top + 40f),
                                Offset(nailBounds.left + 50f, nailBounds.top + 90f),
                                Offset(nailBounds.right - 30f, nailBounds.top + 60f),
                                Offset(nailBounds.center.x, nailBounds.center.y),
                                Offset(nailBounds.left + 35f, nailBounds.bottom - 40f),
                                Offset(nailBounds.right - 45f, nailBounds.bottom - 70f)
                            )
                            glitterOffsets.forEach { pos ->
                                drawCircle(Color(0xFFFFF9C4), radius = 2.5f, center = pos)
                                drawCircle(Color(0x88FFFFFF), radius = 4.5f, center = pos)
                            }
                        }
                    }

                    // 4. Draw Nail Art Stencil Layer
                    config.stencil?.let { stencil ->
                        NailShapeRenderer.drawNailArtStencil(
                            drawScope = this,
                            stencil = stencil,
                            bounds = nailBounds,
                            config = config
                        )
                    }

                    // 5. Draw Custom User Strokes
                    NailShapeRenderer.drawCustomStrokes(
                        drawScope = this,
                        strokes = config.strokes
                    )

                    // 6. Draw Current In-Progress Stroke
                    if (currentStrokePoints.isNotEmpty()) {
                        NailShapeRenderer.drawCustomStrokes(
                            drawScope = this,
                            strokes = listOf(
                                DrawingStroke(
                                    points = currentStrokePoints.toList(),
                                    color = activeDrawColor.value.toLong(),
                                    strokeWidth = activeStrokeWidth
                                )
                            )
                        )
                    }

                    // 7. Nail Salon Specular Shine / Gloss
                    if (!config.isLightboxTracingMode) {
                        NailShapeRenderer.drawNailGlossShine(this, nailPath, nailBounds)
                    }
                }

                // 8. Outline of Nail Shape
                drawPath(
                    nailPath,
                    color = if (config.isLightboxTracingMode) Color.Black else Color(0x80523847),
                    style = Stroke(width = if (config.isLightboxTracingMode) 3.5f else 2.2f)
                )

                // 9. Stencil Bounding Box when gesture active and not locked
                if (!config.isScaleLocked && config.stencil != null && !isDrawingMode) {
                    val sW = nailBounds.width * 0.55f * config.stencilScale
                    val sH = nailBounds.height * 0.75f * config.stencilScale
                    val boxCenter = Offset(
                        nailBounds.center.x + config.stencilOffsetX,
                        nailBounds.center.y + config.stencilOffsetY
                    )
                    drawCircle(
                        color = NailRoseGold.copy(alpha = 0.5f),
                        radius = 12f,
                        center = boxCenter
                    )
                }
            }

            // Top Status Badges on the White Window
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp),
                contentAlignment = Alignment.TopStart
            ) {
                Surface(
                    shape = RoundedCornerShape(12.dp),
                    color = NailPlumDark.copy(alpha = 0.85f),
                    contentColor = Color.White
                ) {
                    Text(
                        text = "Белое окно • ${config.shape.displayNameRu}",
                        fontSize = 12.sp,
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                    )
                }
            }

            // Top Right Quick Scale Lock & Lightbox Mode Toggles
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(12.dp),
                contentAlignment = Alignment.TopEnd
            ) {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = Color.White.copy(alpha = 0.9f),
                    shadowElevation = 4.dp
                ) {
                    androidx.compose.foundation.layout.Row(
                        modifier = Modifier.padding(4.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        // Scale Lock Toggle Button
                        IconButton(
                            onClick = {
                                onConfigChange(config.copy(isScaleLocked = !config.isScaleLocked))
                            },
                            modifier = Modifier.size(36.dp).testTag("scale_lock_toggle_btn")
                        ) {
                            Icon(
                                imageVector = if (config.isScaleLocked) Icons.Default.Lock else Icons.Default.LockOpen,
                                contentDescription = if (config.isScaleLocked) "Масштаб заблокирован" else "Масштаб свободен",
                                tint = if (config.isScaleLocked) Color(0xFF00C853) else NailPlumDark,
                                modifier = Modifier.size(20.dp)
                            )
                        }

                        // Grid Toggle
                        IconButton(
                            onClick = {
                                onConfigChange(config.copy(showGrid = !config.showGrid))
                            },
                            modifier = Modifier.size(36.dp).testTag("grid_toggle_btn")
                        ) {
                            Icon(
                                imageVector = if (config.showGrid) Icons.Default.Grid4x4 else Icons.Default.GridOff,
                                contentDescription = "Сетка",
                                tint = NailPlumDark,
                                modifier = Modifier.size(20.dp)
                            )
                        }

                        // Lightbox Tracing Mode Toggle
                        IconButton(
                            onClick = {
                                onConfigChange(config.copy(isLightboxTracingMode = !config.isLightboxTracingMode))
                            },
                            modifier = Modifier.size(36.dp).testTag("lightbox_mode_btn")
                        ) {
                            Icon(
                                imageVector = Icons.Default.WbSunny,
                                contentDescription = "Режим кальки (трассировка)",
                                tint = if (config.isLightboxTracingMode) NailGoldAccent else Color.Gray,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                }
            }

            // Fixed Scale Lock Indicator Badge
            if (config.isScaleLocked) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(bottom = 14.dp),
                    contentAlignment = Alignment.BottomCenter
                ) {
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color(0xFF00C853).copy(alpha = 0.92f),
                        contentColor = Color.White,
                        shadowElevation = 6.dp
                    ) {
                        androidx.compose.foundation.layout.Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.Lock,
                                contentDescription = null,
                                modifier = Modifier.size(16.dp),
                                tint = Color.White
                            )
                            androidx.compose.foundation.layout.Spacer(modifier = Modifier.size(6.dp))
                            Text(
                                text = "Масштаб 1:1 зафиксирован",
                                fontSize = 12.sp,
                                color = Color.White
                            )
                        }
                    }
                }
            }
        }
    }
}
