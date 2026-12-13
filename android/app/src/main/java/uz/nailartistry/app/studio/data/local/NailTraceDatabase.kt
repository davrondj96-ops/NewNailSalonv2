package uz.nailartistry.app.studio.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(entities = [SavedCollageEntity::class], version = 1, exportSchema = false)
abstract class NailTraceDatabase : RoomDatabase() {
    abstract fun collageDao(): CollageDao

    companion object {
        @Volatile
        private var INSTANCE: NailTraceDatabase? = null

        fun getDatabase(context: Context): NailTraceDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    NailTraceDatabase::class.java,
                    "nailtrace_database"
                )
                .fallbackToDestructiveMigration()
                .build()
                INSTANCE = instance
                instance
            }
        }
    }
}
