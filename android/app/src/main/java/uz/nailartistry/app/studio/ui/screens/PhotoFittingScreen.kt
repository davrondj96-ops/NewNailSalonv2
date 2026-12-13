package uz.nailartistry.app.studio.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddPhotoAlternate
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Collections
import androidx.compose.material.icons.filled.Grid3x3
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.LockOpen
import androidx.compose.material.icons.filled.Opacity
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Straighten
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import coil.request.ImageRequest
import uz.nailartistry.app.studio.data.model.FingerType
import uz.nailartistry.app.studio.ui.components.NailShapeRenderer
import uz.nailartistry.app.studio.ui.components.ScaleLockOverlay
import uz.nailartistry.app.studio.ui.theme.NailGridLine
import uz.nailartistry.app.studio.ui.theme.NailPlumDark
import uz.nailartistry.app.studio.ui.theme.NailPlumMedium
import uz.nailartistry.app.studio.ui.theme.NailRoseGold
import uz.nailartistry.app.studio.ui.theme.NailRulerGreen
import uz.nailartistry.app.studio.ui.viewmodel.NailTraceViewModel

@Composable
fun PhotoFittingScreen(
    viewModel: NailTraceViewModel,
    onNavigateToCollage: () -> Unit
) {
    val context = LocalContext.current
    val designConfig by viewModel.designConfig.collectAsState()
    val photoUri by viewModel.photoUri.collectAsState()
    val isScaleLocked by viewModel.fitScaleLocked.collectAsState()
    val overlayScale by viewModel.fittingOverlayScale.collectAsState()
    val overlayRotation by viewModel.fittingOverlayRotation.collectAsState()
    val overlayOffsetX by viewModel.fittingOverlayOffsetX.collectAsState()
    val overlayOffsetY by viewModel.fittingOverlayOffsetY.collectAsState()
    val opacity by viewModel.fittingOpacity.collectAsState()
    val showRuler by viewModel.showFittingRuler.collectAsState()
    val activeFinger by viewModel.activeFinger.collectAsState()

    val photoPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri: Uri? ->
        if (uri != null) {
            viewModel.setPhotoUri(uri)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(horizontal = 16.dp, vertical = 8.dp)
            .testTag("photo_fitting_screen")
    ) {
        // Top Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Примерка поверх фото",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = "Точная калибровка и фиксированный масштаб",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Button(
                onClick = onNavigateToCollage,
                modifier = Modifier.testTag("fitting_goto_collage_btn"),
                colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary, contentColor = MaterialTheme.colorScheme.onPrimary)
            ) {
                Icon(Icons.Default.Collections, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("В коллаж", fontSize = 12.sp)
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Action Toolbar (Pick Photo / Sample Hand / Ruler toggle)
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            FilledTonalButton(
                onClick = {
                    photoPickerLauncher.launch(
                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                    )
                },
                modifier = Modifier.weight(1f).testTag("select_photo_btn"),
                colors = ButtonDefaults.filledTonalButtonColors(containerColor = NailRoseGold.copy(alpha = 0.25f), contentColor = MaterialTheme.colorScheme.onSurface)
            ) {
                Icon(Icons.Default.AddPhotoAlternate, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(6.dp))
                Text("Выбрать фото", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
            }

            IconButton(
                onClick = { viewModel.toggleFittingRuler() },
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(if (showRuler) NailRulerGreen.copy(alpha = 0.2f) else MaterialTheme.colorScheme.surfaceContainer)
                    .testTag("toggle_ruler_btn")
            ) {
                Icon(
                    Icons.Default.Straighten,
                    contentDescription = "Линейка",
                    tint = if (showRuler) NailRulerGreen else MaterialTheme.colorScheme.onSurface,
                    modifier = Modifier.size(20.dp)
                )
            }

            IconButton(
                onClick = { viewModel.resetFittingTransform() },
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(MaterialTheme.colorScheme.surfaceContainer)
                    .testTag("reset_fitting_btn")
            ) {
                Icon(Icons.Default.Refresh, contentDescription = "Сброс", tint = MaterialTheme.colorScheme.onSurface, modifier = Modifier.size(20.dp))
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Main Photo + Overlay Canvas Viewport
        Card(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .shadow(8.dp, RoundedCornerShape(24.dp))
                .testTag("fitting_viewport_card"),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFFF3EDF1))
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .clipToBounds()
                    .then(
                        if (!isScaleLocked) {
                            Modifier.pointerInput(isScaleLocked) {
                                detectTransformGestures { _, pan, zoom, rotation ->
                                    viewModel.nudgeFittingOffset(pan.x, pan.y)
                                    viewModel.scaleFittingStep((zoom - 1f))
                                    viewModel.rotateFitting(rotation)
                                }
                            }
                        } else {
                            Modifier
                        }
                    )
            ) {
                // Layer 1: Background User Photo or Realistic Hand Mockup
                if (photoUri != null) {
                    AsyncImage(
                        model = ImageRequest.Builder(context)
                            .data(photoUri)
                            .crossfade(true)
                            .build(),
                        contentDescription = "Фото руки пользователя",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize()
                    )
                } else {
                    // Realistic anatomical hand model canvas
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val w = size.width
                        val h = size.height
                        // Hand gradient background
                        drawRect(
                            brush = Brush.verticalGradient(
                                colors = listOf(Color(0xFFE8DBE3), Color(0xFFD8C7D2))
                            )
                        )
                        // Hand model silhouette
                        val handBase = Path().apply {
                            moveTo(w * 0.2f, h)
                            lineTo(w * 0.25f, h * 0.6f)
                            cubicTo(w * 0.3f, h * 0.25f, w * 0.7f, h * 0.25f, w * 0.75f, h * 0.6f)
                            lineTo(w * 0.8f, h)
                            close()
                        }
                        drawPath(
                            handBase,
                            brush = Brush.verticalGradient(
                                colors = listOf(Color(0xFFF9D5C7), Color(0xFFE5B5A3))
                            )
                        )
                    }

                    // Empty photo tip overlay
                    Box(
                        modifier = Modifier
                            .align(Alignment.TopCenter)
                            .padding(top = 16.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Surface(
                            shape = RoundedCornerShape(16.dp),
                            color = NailPlumDark.copy(alpha = 0.85f),
                            contentColor = Color.White
                        ) {
                            Text(
                                text = "Нажмите «Выбрать фото» для загрузки своего снимка",
                                fontSize = 12.sp,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                            )
                        }
                    }
                }

                // Layer 2: Real-time Nail & Stencil Overlay with Scale / Lock / Transparency
                Canvas(modifier = Modifier.fillMaxSize().testTag("fitting_overlay_canvas")) {
                    val canvasWidth = size.width
                    val canvasHeight = size.height
                    val centerX = canvasWidth / 2f + overlayOffsetX
                    val centerY = canvasHeight * 0.45f + overlayOffsetY

                    // Millimeter Calibration Ruler
                    if (showRuler) {
                        val mmStep = 25f
                        var x = 0f
                        while (x < canvasWidth) {
                            drawLine(
                                color = NailRulerGreen.copy(alpha = 0.4f),
                                start = Offset(x, 0f),
                                end = Offset(x, canvasHeight),
                                strokeWidth = 1f
                            )
                            x += mmStep
                        }
                        var y = 0f
                        while (y < canvasHeight) {
                            drawLine(
                                color = NailRulerGreen.copy(alpha = 0.4f),
                                start = Offset(0f, y),
                                end = Offset(canvasWidth, y),
                                strokeWidth = 1f
                            )
                            y += mmStep
                        }
                        // Center Target reticle
                        drawCircle(
                            color = NailRulerGreen,
                            radius = 8f,
                            center = Offset(centerX, centerY),
                            style = Stroke(2f)
                        )
                    }

                    // Overlay Transform
                    withTransform({
                        translate(centerX, centerY)
                        rotate(overlayRotation)
                        scale(overlayScale, overlayScale)
                    }) {
                        val nailWidth = canvasWidth * 0.36f
                        val nailHeight = nailWidth * 1.55f * designConfig.lengthRatio
                        val nailBounds = Rect(
                            left = -nailWidth / 2f,
                            top = -nailHeight * 0.55f,
                            right = nailWidth / 2f,
                            bottom = nailHeight * 0.45f
                        )

                        // Nail Shape Path
                        val nailPath = NailShapeRenderer.createNailPath(
                            bounds = nailBounds,
                            shape = designConfig.shape,
                            lengthRatio = designConfig.lengthRatio
                        )

                        // Draw Polish Layer with User Opacity
                        clipPath(nailPath) {
                            drawPath(
                                nailPath,
                                color = designConfig.baseColor.color.copy(alpha = opacity)
                            )

                            // Overlay Stencil Art
                            designConfig.stencil?.let { stencil ->
                                NailShapeRenderer.drawNailArtStencil(
                                    drawScope = this,
                                    stencil = stencil,
                                    bounds = nailBounds,
                                    config = designConfig.copy(stencilOpacity = opacity)
                                )
                            }

                            // Custom Strokes
                            NailShapeRenderer.drawCustomStrokes(this, designConfig.strokes)

                            // Specular shine
                            NailShapeRenderer.drawNailGlossShine(this, nailPath, nailBounds)
                        }

                        // Outline
                        drawPath(
                            nailPath,
                            color = Color(0x99523847),
                            style = Stroke(width = 2.5f)
                        )
                    }
                }

                // Layer 3: Scale Lock Green Badge
                if (isScaleLocked) {
                    Box(
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .padding(12.dp)
                    ) {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = NailRulerGreen.copy(alpha = 0.95f),
                            contentColor = Color.White,
                            shadowElevation = 4.dp
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Default.Lock, contentDescription = null, modifier = Modifier.size(14.dp), tint = Color.White)
                                Spacer(modifier = Modifier.width(4.dp))
                                Text("Масштаб 1:1 ЗАФИКСИРОВАН", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        // Opacity Slider Bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(Icons.Default.Opacity, contentDescription = null, tint = MaterialTheme.colorScheme.primary, modifier = Modifier.size(18.dp))
            Spacer(modifier = Modifier.width(6.dp))
            Text("Прозрачность примерки:", fontSize = 12.sp, fontWeight = FontWeight.Medium)
            Spacer(modifier = Modifier.width(8.dp))
            Slider(
                value = opacity,
                onValueChange = { viewModel.setFittingOpacity(it) },
                valueRange = 0.2f..1.0f,
                modifier = Modifier.weight(1f).testTag("fitting_opacity_slider"),
                colors = SliderDefaults.colors(thumbColor = NailRoseGold, activeTrackColor = NailRoseGold)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text("${(opacity * 100).toInt()}%", fontSize = 12.sp, fontWeight = FontWeight.Bold)
        }

        Spacer(modifier = Modifier.height(4.dp))

        // Scale Lock D-Pad Fine Control
        ScaleLockOverlay(
            isScaleLocked = isScaleLocked,
            scalePercent = (overlayScale * 100).toInt(),
            rotationDeg = overlayRotation.toInt(),
            onToggleLock = { viewModel.toggleFitScaleLock() },
            onNudgeX = { viewModel.nudgeFittingOffset(it, 0f) },
            onNudgeY = { viewModel.nudgeFittingOffset(0f, it) },
            onRotate = { viewModel.rotateFitting(it) },
            onScaleStep = { viewModel.scaleFittingStep(it) },
            modifier = Modifier.fillMaxWidth()
        )
    }
}
