package uz.nailartistry.app.studio.data.repository

import uz.nailartistry.app.studio.data.local.CollageDao
import uz.nailartistry.app.studio.data.local.SavedCollageEntity
import kotlinx.coroutines.flow.Flow

class NailTraceRepository(private val collageDao: CollageDao) {
    val allCollages: Flow<List<SavedCollageEntity>> = collageDao.getAllCollages()

    suspend fun saveCollage(collage: SavedCollageEntity): Long {
        return collageDao.insertCollage(collage)
    }

    suspend fun deleteCollage(id: Long) {
        collageDao.deleteCollage(id)
    }

    suspend fun deleteAllCollages() {
        collageDao.deleteAllCollages()
    }

    suspend fun toggleFavorite(id: Long, isFavorite: Boolean) {
        collageDao.updateFavorite(id, !isFavorite)
    }
}
