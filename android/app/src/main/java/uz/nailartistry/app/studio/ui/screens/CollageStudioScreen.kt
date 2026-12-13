package uz.nailartistry.app.studio.ui.screens

import android.graphics.Bitmap
import android.graphics.Canvas
import android.net.Uri
import android.widget.Toast
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Collections
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.FormatPaint
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.PhotoAlbum
import androidx.compose.material.icons.filled.PhotoLibrary
import androidx.compose.material.icons.filled.SaveAlt
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import coil.request.ImageRequest
import uz.nailartistry.app.studio.data.model.CollageLayoutType
import uz.nailartistry.app.studio.data.model.FingerType
import uz.nailartistry.app.studio.data.model.NailDesignConfig
import uz.nailartistry.app.studio.ui.components.NailShapeRenderer
import uz.nailartistry.app.studio.ui.theme.NailGoldAccent
import uz.nailartistry.app.studio.ui.theme.NailPlumDark
import uz.nailartistry.app.studio.ui.theme.NailPlumMedium
import uz.nailartistry.app.studio.ui.theme.NailRoseGold
import uz.nailartistry.app.studio.ui.viewmodel.NailTraceViewModel

@Composable
fun CollageStudioScreen(
    viewModel: NailTraceViewModel,
    onNavigateToSavedGallery: () -> Unit
) {
    val context = LocalContext.current
    val designConfig by viewModel.designConfig.collectAsState()
    val fingerConfigs by viewModel.fingerConfigs.collectAsState()
    val photoUri by viewModel.photoUri.collectAsState()
    val collageLayout by viewModel.collageLayout.collectAsState()
    val collageTitle by viewModel.collageTitle.collectAsState()
    val masterName by viewModel.masterName.collectAsState()
    val clientNotes by viewModel.clientNotes.collectAsState()
    val isSaving by viewModel.isSavingToGallery.collectAsState()
    val lastExportedUri by viewModel.exportSuccessUri.collectAsState()

    var showSuccessDialog by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(16.dp)
            .verticalScroll(rememberScrollState())
            .testTag("collage_studio_screen")
    ) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "Коллажи & Экспорт",
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.primary
                )
                Text(
                    text = "Сохранение в галерею смартфона",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            OutlinedButton(
                onClick = onNavigateToSavedGallery,
                modifier = Modifier.testTag("goto_saved_gallery_btn")
            ) {
                Icon(Icons.Default.PhotoLibrary, contentDescription = null, modifier = Modifier.size(16.dp))
                Spacer(modifier = Modifier.width(4.dp))
                Text("Моя галерея", fontSize = 12.sp)
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        // Layout Type Selector Chips
        Text("Макет коллажа:", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(6.dp))
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            CollageLayoutType.values().forEach { layout ->
                FilterChip(
                    selected = collageLayout == layout,
                    onClick = { viewModel.setCollageLayout(layout) },
                    label = { Text(layout.titleRu, fontSize = 12.sp) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = NailRoseGold,
                        selectedLabelColor = NailPlumDark
                    ),
                    modifier = Modifier.testTag("layout_chip_${layout.name}")
                )
            }
        }

        Spacer(modifier = Modifier.height(14.dp))

        // Interactive Collage Card Preview
        ElevatedCard(
            modifier = Modifier
                .fillMaxWidth()
                .shadow(8.dp, RoundedCornerShape(24.dp))
                .testTag("collage_preview_card"),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.elevatedCardColors(containerColor = Color(0xFFFDF9FB))
        ) {
            Column(
                modifier = Modifier.padding(16.dp)
            ) {
                // Header of Collage
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("NAILARTISTRY", fontSize = 18.sp, fontWeight = FontWeight.ExtraBold, color = NailPlumDark)
                        Text(collageTitle.ifBlank { "Примерка дизайна" }, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = NailPlumDark)
                    }
                    Surface(
                        shape = RoundedCornerShape(8.dp),
                        color = NailRoseGold.copy(alpha = 0.25f)
                    ) {
                        Text(
                            text = designConfig.shape.displayNameRu,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            color = NailPlumDark,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Collage Body Graphics depending on Layout
                when (collageLayout) {
                    CollageLayoutType.DUAL_BEFORE_AFTER -> {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(220.dp),
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            // Left: White Window Studio Nail
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxSize()
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color.White)
                                    .border(1.dp, Color(0x22000000), RoundedCornerShape(16.dp)),
                                contentAlignment = Alignment.Center
                            ) {
                                MiniNailPreview(config = designConfig)
                                Box(
                                    modifier = Modifier.align(Alignment.TopStart).padding(6.dp)
                                ) {
                                    Surface(shape = RoundedCornerShape(6.dp), color = NailPlumDark) {
                                        Text("Эскиз 1:1", fontSize = 9.sp, color = Color.White, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                    }
                                }
                            }

                            // Right: Photo or Hand Fit
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .fillMaxSize()
                                    .clip(RoundedCornerShape(16.dp))
                                    .background(Color(0xFFF0E5EC))
                                    .border(1.dp, Color(0x22000000), RoundedCornerShape(16.dp)),
                                contentAlignment = Alignment.Center
                            ) {
                                if (photoUri != null) {
                                    AsyncImage(
                                        model = ImageRequest.Builder(context).data(photoUri).crossfade(true).build(),
                                        contentDescription = null,
                                        contentScale = androidx.compose.ui.layout.ContentScale.Crop,
                                        modifier = Modifier.fillMaxSize()
                                    )
                                } else {
                                    MiniNailPreview(config = designConfig)
                                }
                                Box(
                                    modifier = Modifier.align(Alignment.TopStart).padding(6.dp)
                                ) {
                                    Surface(shape = RoundedCornerShape(6.dp), color = Color(0xFF00C853)) {
                                        Text("Примерка", fontSize = 9.sp, color = Color.White, modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp))
                                    }
                                }
                            }
                        }
                    }

                    CollageLayoutType.FIVE_FINGERS_FULL -> {
                        // 5 Fingers Row
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(160.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color.White)
                                .padding(8.dp),
                            horizontalArrangement = Arrangement.SpaceEvenly,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            FingerType.values().forEach { finger ->
                                val fConfig = fingerConfigs[finger] ?: designConfig
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Box(
                                        modifier = Modifier
                                            .width(48.dp)
                                            .height(115.dp),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        MiniNailPreview(config = fConfig)
                                    }
                                    Text(finger.shortNameRu, fontSize = 10.sp, fontWeight = FontWeight.Bold, color = NailPlumDark)
                                }
                            }
                        }
                    }

                    CollageLayoutType.ART_PORTFOLIO,
                    CollageLayoutType.POLAROID_GRID -> {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(220.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color.White),
                            contentAlignment = Alignment.Center
                        ) {
                            MiniNailPreview(config = designConfig)
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                // Bottom Details & Palette Swatches
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Цвет: ${designConfig.baseColor.name}",
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                            color = NailPlumDark
                        )
                        Text(
                            text = "Узор: ${designConfig.stencil?.name ?: "Авторский"}",
                            fontSize = 12.sp,
                            color = Color(0xFF736C67)
                        )
                        if (masterName.isNotBlank()) {
                            Text("Мастер: $masterName", fontSize = 11.sp, color = NailPlumMedium, fontWeight = FontWeight.SemiBold)
                        }
                    }

                    // Color sample badge
                    Box(
                        modifier = Modifier
                            .size(36.dp)
                            .clip(CircleShape)
                            .background(designConfig.baseColor.color)
                            .border(2.dp, NailRoseGold, CircleShape)
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(16.dp))

        // Metadata Text Inputs
        Text("Данные для коллажа:", style = MaterialTheme.typography.labelLarge, fontWeight = FontWeight.Bold)
        Spacer(modifier = Modifier.height(8.dp))

        OutlinedTextField(
            value = collageTitle,
            onValueChange = { viewModel.setCollageTitle(it) },
            label = { Text("Название работы") },
            modifier = Modifier.fillMaxWidth().testTag("collage_title_input"),
            singleLine = true,
            shape = RoundedCornerShape(14.dp)
        )

        Spacer(modifier = Modifier.height(8.dp))

        OutlinedTextField(
            value = masterName,
            onValueChange = { viewModel.setMasterName(it) },
            label = { Text("Имя мастера / Студии") },
            modifier = Modifier.fillMaxWidth().testTag("master_name_input"),
            singleLine = true,
            shape = RoundedCornerShape(14.dp)
        )

        Spacer(modifier = Modifier.height(8.dp))

        OutlinedTextField(
            value = clientNotes,
            onValueChange = { viewModel.setClientNotes(it) },
            label = { Text("Заметки (номера гель-лаков, декор, клиент)") },
            modifier = Modifier.fillMaxWidth().testTag("client_notes_input"),
            shape = RoundedCornerShape(14.dp)
        )

        Spacer(modifier = Modifier.height(18.dp))

        // Big Save to Gallery Button
        Button(
            onClick = {
                // Generate and save high-res bitmap
                val nailBitmap = createHighResNailBitmap(designConfig)
                viewModel.saveCollageToGallery(
                    context = context,
                    nailBitmap = nailBitmap,
                    photoBitmap = null,
                    onSuccess = { uri ->
                        showSuccessDialog = true
                        Toast.makeText(context, "Коллаж успешно сохранен в Галерею!", Toast.LENGTH_LONG).show()
                    },
                    onError = { msg ->
                        Toast.makeText(context, msg, Toast.LENGTH_LONG).show()
                    }
                )
            },
            modifier = Modifier
                .fillMaxWidth()
                .height(54.dp)
                .testTag("save_to_gallery_button"),
            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary, contentColor = MaterialTheme.colorScheme.onPrimary),
            shape = RoundedCornerShape(18.dp),
            enabled = !isSaving
        ) {
            if (isSaving) {
                CircularProgressIndicator(modifier = Modifier.size(22.dp), color = Color.White, strokeWidth = 2.5.dp)
                Spacer(modifier = Modifier.width(8.dp))
                Text("Сохранение в Галерею...", fontSize = 15.sp, fontWeight = FontWeight.Bold)
            } else {
                Icon(Icons.Default.SaveAlt, contentDescription = null, modifier = Modifier.size(20.dp), tint = Color.White)
                Spacer(modifier = Modifier.width(8.dp))
                Text("Сохранить в галерею смартфона", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = Color.White)
            }
        }
    }

    // Success Dialog
    if (showSuccessDialog && lastExportedUri != null) {
        AlertDialog(
            onDismissRequest = { showSuccessDialog = false },
            icon = {
                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = Color(0xFF00C853), modifier = Modifier.size(40.dp))
            },
            title = {
                Text("Коллаж сохранен!", fontWeight = FontWeight.Bold, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
            },
            text = {
                Text(
                    "Изображение успешно добавлено в фотогалерею вашего смартфона (папка Pictures/NailArtistry). Вы можете поделиться им прямо сейчас!",
                    fontSize = 13.sp
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        lastExportedUri?.let { uri ->
                            uz.nailartistry.app.studio.util.ImageExportHelper.shareImage(context, uri, "Маникюрный дизайн из NailArtistry: $collageTitle")
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.primary, contentColor = MaterialTheme.colorScheme.onPrimary)
                ) {
                    Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text("Поделиться")
                }
            },
            dismissButton = {
                TextButton(onClick = { showSuccessDialog = false }) {
                    Text("Готово")
                }
            }
        )
    }
}

@Composable
fun MiniNailPreview(config: NailDesignConfig) {
    Canvas(modifier = Modifier.fillMaxSize()) {
        val w = size.width
        val h = size.height
        val nailWidth = w * 0.46f
        val nailHeight = nailWidth * 1.55f * config.lengthRatio

        val bounds = Rect(
            left = (w - nailWidth) / 2f,
            top = (h - nailHeight) / 2f,
            right = (w + nailWidth) / 2f,
            bottom = (h + nailHeight) / 2f
        )

        NailShapeRenderer.drawFingerBase(this, bounds, config.lengthRatio)
        val path = NailShapeRenderer.createNailPath(bounds, config.shape, config.lengthRatio)

        clipPath(path) {
            drawPath(path, color = config.baseColor.color)
            config.stencil?.let { stencil ->
                NailShapeRenderer.drawNailArtStencil(this, stencil, bounds, config)
            }
            NailShapeRenderer.drawCustomStrokes(this, config.strokes)
            NailShapeRenderer.drawNailGlossShine(this, path, bounds)
        }
        drawPath(path, color = Color(0x664A2346), style = androidx.compose.ui.graphics.drawscope.Stroke(2f))
    }
}

private fun createHighResNailBitmap(config: NailDesignConfig): Bitmap {
    val bmpWidth = 600
    val bmpHeight = 780
    val bitmap = Bitmap.createBitmap(bmpWidth, bmpHeight, Bitmap.Config.ARGB_8888)
    val nativeCanvas = android.graphics.Canvas(bitmap)
    // Clean white background
    nativeCanvas.drawColor(android.graphics.Color.WHITE)

    val composeCanvas = androidx.compose.ui.graphics.Canvas(nativeCanvas)
    val drawScope = androidx.compose.ui.graphics.drawscope.CanvasDrawScope()
    drawScope.draw(
        density = androidx.compose.ui.unit.Density(2.5f),
        layoutDirection = androidx.compose.ui.unit.LayoutDirection.Ltr,
        canvas = composeCanvas,
        size = androidx.compose.ui.geometry.Size(bmpWidth.toFloat(), bmpHeight.toFloat())
    ) {
        val w = this.size.width
        val h = this.size.height
        val nailWidth = w * 0.42f
        val nailHeight = nailWidth * 1.55f * config.lengthRatio

        val bounds = Rect(
            left = (w - nailWidth) / 2f,
            top = (h - nailHeight) / 2f,
            right = (w + nailWidth) / 2f,
            bottom = (h + nailHeight) / 2f
        )

        NailShapeRenderer.drawFingerBase(this, bounds, config.lengthRatio)
        val path = NailShapeRenderer.createNailPath(bounds, config.shape, config.lengthRatio)

        clipPath(path) {
            drawPath(path, color = config.baseColor.color)
            config.stencil?.let { stencil ->
                NailShapeRenderer.drawNailArtStencil(this, stencil, bounds, config)
            }
            NailShapeRenderer.drawCustomStrokes(this, config.strokes)
            NailShapeRenderer.drawNailGlossShine(this, path, bounds)
        }
        drawPath(path, color = Color(0x884A2346), style = androidx.compose.ui.graphics.drawscope.Stroke(3f))
    }

    return bitmap
}
