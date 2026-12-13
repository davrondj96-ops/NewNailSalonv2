package uz.nailartistry.app.studio.ui.screens

import android.graphics.BitmapFactory
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.PhotoAlbum
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.ElevatedCard
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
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
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import coil.request.ImageRequest
import uz.nailartistry.app.studio.data.local.SavedCollageEntity
import uz.nailartistry.app.studio.ui.theme.NailPlumDark
import uz.nailartistry.app.studio.ui.theme.NailRoseGold
import uz.nailartistry.app.studio.ui.viewmodel.NailTraceViewModel
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SavedGalleryScreen(
    viewModel: NailTraceViewModel,
    onBackClick: () -> Unit
) {
    val context = LocalContext.current
    val savedCollages by viewModel.savedCollages.collectAsState()
    var selectedCollage by remember { mutableStateOf<SavedCollageEntity?>(null) }
    var deleteCandidateId by remember { mutableStateOf<Long?>(null) }
    var showDeleteAllDialog by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .testTag("saved_gallery_screen")
    ) {
        TopAppBar(
            title = {
                Column {
                    Text("Галерея сохраненных коллажей", fontSize = 18.sp, fontWeight = FontWeight.Bold)
                    Text("Все ваши примерки и эскизы", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            },
            navigationIcon = {
                IconButton(onClick = onBackClick) {
                    Icon(Icons.Default.ArrowBack, contentDescription = "Назад")
                }
            },
            actions = {
                if (savedCollages.isNotEmpty()) {
                    IconButton(
                        onClick = { showDeleteAllDialog = true },
                        modifier = Modifier.testTag("delete_all_gallery_btn")
                    ) {
                        Icon(
                            Icons.Default.Delete,
                            contentDescription = "Удалить все рисунки",
                            tint = Color(0xFFE53935)
                        )
                    }
                }
            },
            colors = TopAppBarDefaults.topAppBarColors(containerColor = MaterialTheme.colorScheme.surface)
        )

        if (savedCollages.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(32.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        Icons.Default.PhotoAlbum,
                        contentDescription = null,
                        modifier = Modifier.size(64.dp),
                        tint = MaterialTheme.colorScheme.onSurfaceVariant.copy(alpha = 0.5f)
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "В галерее пока нет сохраненных работ",
                        style = MaterialTheme.typography.titleMedium,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface
                    )
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = "Создайте дизайн ногтя на белом окне или примерьте его поверх фото, затем нажмите «Сохранить в галерею»!",
                        style = MaterialTheme.typography.bodySmall,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center
                    )
                }
            }
        } else {
            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                contentPadding = PaddingValues(16.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.fillMaxSize()
            ) {
                items(savedCollages, key = { it.id }) { item ->
                    SavedCollageItemCard(
                        item = item,
                        onClick = { selectedCollage = item },
                        onDeleteClick = { deleteCandidateId = item.id },
                        onToggleFavorite = { viewModel.toggleFavorite(item.id, item.isFavorite) }
                    )
                }
            }
        }
    }

    // Fullscreen Collage Detail Dialog
    selectedCollage?.let { collage ->
        AlertDialog(
            onDismissRequest = { selectedCollage = null },
            title = {
                Text(collage.title, fontWeight = FontWeight.Bold, fontSize = 18.sp)
            },
            text = {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    val file = File(collage.imagePath)
                    if (file.exists()) {
                        AsyncImage(
                            model = ImageRequest.Builder(context).data(file).crossfade(true).build(),
                            contentDescription = collage.title,
                            modifier = Modifier
                                .fillMaxWidth()
                                .aspectRatio(0.8f)
                                .clip(RoundedCornerShape(16.dp)),
                            contentScale = ContentScale.Fit
                        )
                    }

                    Spacer(modifier = Modifier.height(10.dp))
                    Text("Форма: ${collage.nailShape} • Цвет: ${collage.baseColorName}", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurface)
                    Text("Узор: ${collage.stencilName}", fontSize = 12.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    if (collage.clientNotes.isNotBlank()) {
                        Text("Заметки: ${collage.clientNotes}", fontSize = 12.sp, color = NailPlumDark, fontWeight = FontWeight.Medium)
                    }
                }
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        val file = File(collage.imagePath)
                        if (file.exists()) {
                            val bitmap = BitmapFactory.decodeFile(file.absolutePath)
                            if (bitmap != null) {
                                uz.nailartistry.app.studio.util.ImageExportHelper.shareBitmap(context, bitmap, "Маникюр NailArtistry: ${collage.title}")
                            }
                        }
                    }
                ) {
                    Icon(Icons.Default.Share, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(modifier = Modifier.width(4.dp))
                    Text("Поделиться")
                }
            },
            dismissButton = {
                TextButton(onClick = { selectedCollage = null }) {
                    Text("Закрыть")
                }
            }
        )
    }

    // Delete Confirmation Dialog
    deleteCandidateId?.let { id ->
        AlertDialog(
            onDismissRequest = { deleteCandidateId = null },
            title = { Text("Удалить коллаж?") },
            text = { Text("Вы уверены, что хотите удалить этот коллаж из локальной базы данных?") },
            confirmButton = {
                TextButton(
                    onClick = {
                        viewModel.deleteCollage(id)
                        deleteCandidateId = null
                    }
                ) {
                    Text("Удалить", color = Color.Red)
                }
            },
            dismissButton = {
                TextButton(onClick = { deleteCandidateId = null }) {
                    Text("Отмена")
                }
            }
        )
    }

    // Delete All Collages Confirmation Dialog
    if (showDeleteAllDialog) {
        AlertDialog(
            onDismissRequest = { showDeleteAllDialog = false },
            title = { Text("Очистить всю галерею?", fontWeight = FontWeight.Bold) },
            text = { Text("Вы уверены, что хотите удалить все сохраненные рисунки и коллажи из галереи?") },
            confirmButton = {
                TextButton(
                    onClick = {
                        viewModel.deleteAllCollages()
                        showDeleteAllDialog = false
                    },
                    colors = androidx.compose.material3.ButtonDefaults.textButtonColors(contentColor = Color(0xFFE53935))
                ) {
                    Text("Удалить всё", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteAllDialog = false }) {
                    Text("Отмена")
                }
            }
        )
    }
}

@Composable
fun SavedCollageItemCard(
    item: SavedCollageEntity,
    onClick: () -> Unit,
    onDeleteClick: () -> Unit,
    onToggleFavorite: () -> Unit
) {
    val context = LocalContext.current
    val file = remember(item.imagePath) { File(item.imagePath) }

    ElevatedCard(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("saved_collage_card_${item.id}"),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.elevatedCardColors(containerColor = MaterialTheme.colorScheme.surfaceContainer)
    ) {
        Column(modifier = Modifier.padding(10.dp)) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(0.85f)
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color.White)
            ) {
                if (file.exists()) {
                    AsyncImage(
                        model = ImageRequest.Builder(context).data(file).crossfade(true).build(),
                        contentDescription = item.title,
                        modifier = Modifier.fillMaxSize(),
                        contentScale = ContentScale.Crop
                    )
                }

                // Delete Button
                IconButton(
                    onClick = onDeleteClick,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(4.dp)
                        .size(28.dp)
                        .clip(CircleShape)
                        .background(Color.Black.copy(alpha = 0.5f))
                ) {
                    Icon(Icons.Default.Delete, contentDescription = "Удалить", tint = Color.White, modifier = Modifier.size(16.dp))
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            Text(
                text = item.title,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold,
                maxLines = 1
            )

            val dateStr = remember(item.timestamp) {
                SimpleDateFormat("dd MMM yyyy", Locale.getDefault()).format(Date(item.timestamp))
            }
            Text(
                text = "${item.nailShape} • $dateStr",
                fontSize = 10.sp,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }
    }
}
