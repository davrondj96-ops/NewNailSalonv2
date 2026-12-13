package uz.nailartistry.app.studio.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddPhotoAlternate
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextFieldDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import uz.nailartistry.app.studio.data.local.PresetTemplates
import uz.nailartistry.app.studio.data.model.NailArtCategory
import uz.nailartistry.app.studio.data.model.NailArtStencil
import uz.nailartistry.app.studio.data.model.NailDesignConfig
import uz.nailartistry.app.studio.data.model.NailShape
import uz.nailartistry.app.studio.data.model.StencilPathType
import uz.nailartistry.app.studio.ui.components.NailShapeRenderer
import uz.nailartistry.app.studio.ui.theme.NailGoldAccent
import uz.nailartistry.app.studio.ui.theme.NailPlumDark
import uz.nailartistry.app.studio.ui.theme.NailPlumMedium
import uz.nailartistry.app.studio.ui.theme.NailRoseGold
import uz.nailartistry.app.studio.ui.viewmodel.NailTraceViewModel

@Composable
fun TemplatesCatalogScreen(
    viewModel: NailTraceViewModel
) {
    val selectedCategory by viewModel.selectedCategory.collectAsState()
    val searchQuery by viewModel.searchQuery.collectAsState()
    val currentDesign by viewModel.designConfig.collectAsState()

    val customImagePicker = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.PickVisualMedia()
    ) { uri: Uri? ->
        if (uri != null) {
            val customStencil = NailArtStencil(
                id = "custom_${System.currentTimeMillis()}",
                name = "Загруженный эскиз",
                category = NailArtCategory.CUSTOM,
                pathType = StencilPathType.CUSTOM_PHOTO_OVERLAY,
                description = "Пользовательский рисунок из галереи",
                customImageUri = uri.toString()
            )
            viewModel.selectStencil(customStencil)
        }
    }

    val filteredTemplates = remember(selectedCategory, searchQuery) {
        PresetTemplates.templates.filter { stencil ->
            val matchesCategory = (selectedCategory == NailArtCategory.ALL || stencil.category == selectedCategory)
            val matchesSearch = searchQuery.isBlank() ||
                    stencil.name.contains(searchQuery, ignoreCase = true) ||
                    stencil.description.contains(searchQuery, ignoreCase = true) ||
                    stencil.tags.any { it.contains(searchQuery, ignoreCase = true) }
            matchesCategory && matchesSearch
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .padding(16.dp)
            .testTag("templates_catalog_screen")
    ) {
        // Header
        Text(
            text = "Библиотека шаблонов",
            style = MaterialTheme.typography.headlineSmall,
            fontWeight = FontWeight.Bold,
            color = MaterialTheme.colorScheme.primary
        )
        Text(
            text = "Готовые векторные эскизы и трафареты для маникюра",
            style = MaterialTheme.typography.bodySmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        Spacer(modifier = Modifier.height(10.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            // Search Field
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { viewModel.setSearchQuery(it) },
                modifier = Modifier
                    .weight(1f)
                    .testTag("templates_search_input"),
                placeholder = { Text("Поиск: аниме, тыква, бантик, микки...", fontSize = 13.sp) },
                leadingIcon = { Icon(Icons.Default.Search, contentDescription = null, tint = MaterialTheme.colorScheme.primary) },
                trailingIcon = {
                    if (searchQuery.isNotEmpty()) {
                        IconButton(onClick = { viewModel.setSearchQuery("") }) {
                            Icon(Icons.Default.Clear, contentDescription = "Очистить")
                        }
                    }
                },
                singleLine = true,
                shape = RoundedCornerShape(18.dp),
                colors = TextFieldDefaults.colors(
                    focusedContainerColor = MaterialTheme.colorScheme.surfaceContainer,
                    unfocusedContainerColor = MaterialTheme.colorScheme.surfaceContainer
                )
            )

            // Upload Flash / Photo Button
            FilledTonalButton(
                onClick = {
                    customImagePicker.launch(
                        PickVisualMediaRequest(
                            ActivityResultContracts.PickVisualMedia.ImageOnly
                        )
                    )
                },
                shape = RoundedCornerShape(18.dp),
                colors = ButtonDefaults.filledTonalButtonColors(
                    containerColor = NailRoseGold.copy(alpha = 0.3f),
                    contentColor = MaterialTheme.colorScheme.onSurface
                ),
                modifier = Modifier.testTag("upload_custom_stencil_btn")
            ) {
                Icon(
                    Icons.Default.AddPhotoAlternate,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(4.dp))
                Text("Своё фото", fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Categories Scroll
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            NailArtCategory.values().forEach { category ->
                FilterChip(
                    selected = selectedCategory == category,
                    onClick = { viewModel.setCategory(category) },
                    label = { Text(category.titleRu, fontSize = 12.sp) },
                    colors = FilterChipDefaults.filterChipColors(
                        selectedContainerColor = NailRoseGold,
                        selectedLabelColor = NailPlumDark
                    ),
                    modifier = Modifier.testTag("category_chip_${category.name}")
                )
            }
        }

        Spacer(modifier = Modifier.height(10.dp))

        // Templates Grid (2 Columns)
        if (filteredTemplates.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .weight(1f),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        Icons.Default.Search,
                        contentDescription = null,
                        modifier = Modifier.size(48.dp),
                        tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.5f)
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        "Шаблоны не найдены",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(
                        "Попробуйте изменить категорию или поисковый запрос",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.7f)
                    )
                }
            }
        } else {
            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                contentPadding = PaddingValues(bottom = 16.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.weight(1f).testTag("templates_grid")
            ) {
                items(filteredTemplates, key = { it.id }) { stencil ->
                    val isSelected = currentDesign.stencil?.id == stencil.id
                    TemplateCardItem(
                        stencil = stencil,
                        isSelected = isSelected,
                        onClick = { viewModel.selectStencil(stencil) }
                    )
                }
            }
        }
    }
}

@Composable
fun TemplateCardItem(
    stencil: NailArtStencil,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("template_card_${stencil.id}"),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.elevatedCardColors(
            containerColor = if (isSelected) NailRoseGold.copy(alpha = 0.15f) else MaterialTheme.colorScheme.surfaceContainer
        ),
        elevation = CardDefaults.elevatedCardElevation(defaultElevation = if (isSelected) 6.dp else 2.dp)
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // White Window Nail Thumbnail
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(1.1f)
                    .clip(RoundedCornerShape(16.dp))
                    .background(Color.White),
                contentAlignment = Alignment.Center
            ) {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val canvasWidth = size.width
                    val canvasHeight = size.height
                    val nailWidth = canvasWidth * 0.44f
                    val nailHeight = nailWidth * 1.55f

                    val nailBounds = Rect(
                        left = (canvasWidth - nailWidth) / 2f,
                        top = (canvasHeight - nailHeight) / 2f,
                        right = (canvasWidth + nailWidth) / 2f,
                        bottom = (canvasHeight + nailHeight) / 2f
                    )

                    val dummyConfig = NailDesignConfig(
                        shape = NailShape.ALMOND,
                        lengthRatio = 1.15f,
                        stencil = stencil,
                        stencilColor = stencil.recommendedColor,
                        secondaryColor = Color(0xFFD4AF37),
                        stencilOpacity = 1f,
                        stencilScale = 1.0f
                    )

                    // Draw nail contour
                    val nailPath = NailShapeRenderer.createNailPath(nailBounds, NailShape.ALMOND, 1.15f)
                    drawPath(nailPath, color = Color(0xFFF9EAE8))

                    // Draw stencil art inside
                    NailShapeRenderer.drawNailArtStencil(this, stencil, nailBounds, dummyConfig)

                    // Contour
                    drawPath(nailPath, color = Color(0x664A2346), style = androidx.compose.ui.graphics.drawscope.Stroke(2f))
                }

                // Selection Check Badge
                if (isSelected) {
                    Box(
                        modifier = Modifier
                            .align(Alignment.TopEnd)
                            .padding(6.dp)
                            .size(22.dp)
                            .clip(CircleShape)
                            .background(NailPlumDark),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.Check, contentDescription = null, tint = Color.White, modifier = Modifier.size(14.dp))
                    }
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            // Title
            Text(
                text = stencil.name,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                maxLines = 1,
                color = MaterialTheme.colorScheme.onSurface
            )

            Spacer(modifier = Modifier.height(4.dp))

            // Difficulty & Category badges
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    shape = RoundedCornerShape(6.dp),
                    color = when (stencil.difficulty) {
                        "Легкий" -> Color(0xFFE8F5E9)
                        "Средний" -> Color(0xFFFFF3E0)
                        else -> Color(0xFFFFEBEE)
                    }
                ) {
                    Text(
                        text = stencil.difficulty,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        color = when (stencil.difficulty) {
                            "Легкий" -> Color(0xFF2E7D32)
                            "Средний" -> Color(0xFFE65100)
                            else -> Color(0xFFC62828)
                        },
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }

                Text(
                    text = stencil.category.titleRu,
                    fontSize = 10.sp,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }
    }
}
