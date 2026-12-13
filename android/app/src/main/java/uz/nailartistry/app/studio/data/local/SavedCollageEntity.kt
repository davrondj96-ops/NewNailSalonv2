package uz.nailartistry.app.studio.data.local

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "saved_collages")
data class SavedCollageEntity(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val title: String,
    val timestamp: Long = System.currentTimeMillis(),
    val imagePath: String,
    val nailShape: String,
    val baseColorName: String,
    val stencilName: String,
    val clientNotes: String = "",
    val layoutType: String = "DUAL_BEFORE_AFTER",
    val isFavorite: Boolean = false
)
