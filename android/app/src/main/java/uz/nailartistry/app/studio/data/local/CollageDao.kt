package uz.nailartistry.app.studio.data.local

import androidx.room.Dao
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

@Dao
interface CollageDao {
    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertCollage(collage: SavedCollageEntity): Long

    @Query("SELECT * FROM saved_collages ORDER BY timestamp DESC")
    fun getAllCollages(): Flow<List<SavedCollageEntity>>

    @Query("SELECT * FROM saved_collages WHERE id = :id")
    suspend fun getCollageById(id: Long): SavedCollageEntity?

    @Query("DELETE FROM saved_collages WHERE id = :id")
    suspend fun deleteCollage(id: Long)

    @Query("DELETE FROM saved_collages")
    suspend fun deleteAllCollages()

    @Query("UPDATE saved_collages SET isFavorite = :isFav WHERE id = :id")
    suspend fun updateFavorite(id: Long, isFav: Boolean)
}
