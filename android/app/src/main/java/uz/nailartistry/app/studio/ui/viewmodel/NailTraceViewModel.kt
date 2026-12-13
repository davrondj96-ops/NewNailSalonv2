package uz.nailartistry.app.studio.ui.viewmodel

import android.app.Application
import android.content.Context
import android.graphics.Bitmap
import android.net.Uri
import androidx.compose.ui.graphics.Color
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import uz.nailartistry.app.studio.data.local.NailTraceDatabase
import uz.nailartistry.app.studio.data.local.PresetTemplates
import uz.nailartistry.app.studio.data.local.SavedCollageEntity
import uz.nailartistry.app.studio.data.model.CollageExportData
import uz.nailartistry.app.studio.data.model.CollageLayoutType
import uz.nailartistry.app.studio.data.model.DrawingStroke
import uz.nailartistry.app.studio.data.model.FingerType
import uz.nailartistry.app.studio.data.model.NailArtCategory
import uz.nailartistry.app.studio.data.model.NailArtStencil
import uz.nailartistry.app.studio.data.model.NailDesignConfig
import uz.nailartistry.app.studio.data.model.NailShape
import uz.nailartistry.app.studio.data.model.PresetColors
import uz.nailartistry.app.studio.data.repository.NailTraceRepository
import uz.nailartistry.app.studio.util.ImageExportHelper
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

class NailTraceViewModel(application: Application) : AndroidViewModel(application) {

    private val repository: NailTraceRepository

    init {
        val database = NailTraceDatabase.getDatabase(application)
        repository = NailTraceRepository(database.collageDao())
    }

    val savedCollages: StateFlow<List<SavedCollageEntity>> = repository.allCollages
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // Active Navigation Tab: 0 = Templates, 1 = Studio (White Window), 2 = Try-On Fitting, 3 = Collages & Gallery
    private val _selectedTab = MutableStateFlow(1)
    val selectedTab: StateFlow<Int> = _selectedTab.asStateFlow()

    fun setSelectedTab(tab: Int) {
        _selectedTab.value = tab
    }

    // Current White Window Nail Configuration
    private val _designConfig = MutableStateFlow(
        NailDesignConfig(
            shape = NailShape.ALMOND,
            lengthRatio = 1.15f,
            baseColor = PresetColors.NudeBlush,
            stencil = PresetTemplates.templates.firstOrNull(),
            stencilColor = Color(0xFF1E1B1E),
            secondaryColor = Color(0xFFD4AF37)
        )
    )
    val designConfig: StateFlow<NailDesignConfig> = _designConfig.asStateFlow()

    fun updateDesignConfig(config: NailDesignConfig) {
        _designConfig.value = config
        // Also update the active finger configuration
        _fingerConfigs.value = _fingerConfigs.value.toMutableMap().apply {
            put(_activeFinger.value, config)
        }
    }

    // 5-Finger Hand Mapping
    private val _activeFinger = MutableStateFlow(FingerType.MIDDLE)
    val activeFinger: StateFlow<FingerType> = _activeFinger.asStateFlow()

    private val _fingerConfigs = MutableStateFlow(
        FingerType.values().associateWith { finger ->
            NailDesignConfig(
                shape = NailShape.ALMOND,
                lengthRatio = 1.15f,
                baseColor = PresetColors.NudeBlush,
                stencil = when (finger) {
                    FingerType.THUMB -> PresetTemplates.templates.getOrNull(0)
                    FingerType.INDEX -> PresetTemplates.templates.getOrNull(1)
                    FingerType.MIDDLE -> PresetTemplates.templates.getOrNull(0)
                    FingerType.RING -> PresetTemplates.templates.getOrNull(2)
                    FingerType.PINKY -> PresetTemplates.templates.getOrNull(3)
                }
            )
        }
    )
    val fingerConfigs: StateFlow<Map<FingerType, NailDesignConfig>> = _fingerConfigs.asStateFlow()

    fun selectFinger(finger: FingerType) {
        _activeFinger.value = finger
        _fingerConfigs.value[finger]?.let { config ->
            _designConfig.value = config
        }
    }

    fun applyDesignToAllFingers() {
        val current = _designConfig.value
        _fingerConfigs.value = FingerType.values().associateWith { current.copy() }
    }

    fun setShape(shape: NailShape) {
        updateDesignConfig(_designConfig.value.copy(shape = shape))
    }

    fun setBaseColor(baseColor: uz.nailartistry.app.studio.data.model.NailBaseColor) {
        updateDesignConfig(_designConfig.value.copy(baseColor = baseColor))
    }

    // Drawing Tool State
    private val _isDrawingMode = MutableStateFlow(false)
    val isDrawingMode: StateFlow<Boolean> = _isDrawingMode.asStateFlow()

    private val _activeDrawColor = MutableStateFlow(Color.Black)
    val activeDrawColor: StateFlow<Color> = _activeDrawColor.asStateFlow()

    private val _activeStrokeWidth = MutableStateFlow(4f)
    val activeStrokeWidth: StateFlow<Float> = _activeStrokeWidth.asStateFlow()

    fun toggleDrawingMode(enabled: Boolean) {
        _isDrawingMode.value = enabled
    }

    fun setDrawColor(color: Color) {
        _activeDrawColor.value = color
    }

    fun setStrokeWidth(width: Float) {
        _activeStrokeWidth.value = width
    }

    fun addStroke(stroke: DrawingStroke) {
        val currentStrokes = _designConfig.value.strokes.toMutableList()
        currentStrokes.add(stroke)
        updateDesignConfig(_designConfig.value.copy(strokes = currentStrokes))
    }

    fun clearStrokes() {
        updateDesignConfig(_designConfig.value.copy(strokes = emptyList()))
    }

    // Templates Catalog Filter & Search
    private val _selectedCategory = MutableStateFlow(NailArtCategory.ALL)
    val selectedCategory: StateFlow<NailArtCategory> = _selectedCategory.asStateFlow()

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    fun setCategory(category: NailArtCategory) {
        _selectedCategory.value = category
    }

    fun setSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun selectStencil(stencil: NailArtStencil) {
        updateDesignConfig(
            _designConfig.value.copy(
                stencil = stencil,
                stencilOffsetX = 0f,
                stencilOffsetY = 0f,
                stencilScale = stencil.defaultScale,
                stencilRotation = 0f,
                stencilColor = stencil.recommendedColor
            )
        )
        // Switch back to Studio screen so user sees the result immediately
        _selectedTab.value = 1
    }

    // Photo Fitting Try-On State
    private val _photoUri = MutableStateFlow<Uri?>(null)
    val photoUri: StateFlow<Uri?> = _photoUri.asStateFlow()

    private val _fitScaleLocked = MutableStateFlow(false)
    val fitScaleLocked: StateFlow<Boolean> = _fitScaleLocked.asStateFlow()

    private val _fittingOverlayScale = MutableStateFlow(1.0f)
    val fittingOverlayScale: StateFlow<Float> = _fittingOverlayScale.asStateFlow()

    private val _fittingOverlayRotation = MutableStateFlow(0f)
    val fittingOverlayRotation: StateFlow<Float> = _fittingOverlayRotation.asStateFlow()

    private val _fittingOverlayOffsetX = MutableStateFlow(0f)
    val fittingOverlayOffsetX: StateFlow<Float> = _fittingOverlayOffsetX.asStateFlow()

    private val _fittingOverlayOffsetY = MutableStateFlow(0f)
    val fittingOverlayOffsetY: StateFlow<Float> = _fittingOverlayOffsetY.asStateFlow()

    private val _fittingOpacity = MutableStateFlow(0.9f)
    val fittingOpacity: StateFlow<Float> = _fittingOpacity.asStateFlow()

    private val _showFittingRuler = MutableStateFlow(true)
    val showFittingRuler: StateFlow<Boolean> = _showFittingRuler.asStateFlow()

    fun setPhotoUri(uri: Uri?) {
        _photoUri.value = uri
    }

    fun toggleFitScaleLock() {
        _fitScaleLocked.value = !_fitScaleLocked.value
    }

    fun setFittingOpacity(opacity: Float) {
        _fittingOpacity.value = opacity
    }

    fun toggleFittingRuler() {
        _showFittingRuler.value = !_showFittingRuler.value
    }

    fun nudgeFittingOffset(dx: Float, dy: Float) {
        _fittingOverlayOffsetX.value += dx
        _fittingOverlayOffsetY.value += dy
    }

    fun rotateFitting(deg: Float) {
        _fittingOverlayRotation.value = (_fittingOverlayRotation.value + deg) % 360f
    }

    fun scaleFittingStep(delta: Float) {
        _fittingOverlayScale.value = (_fittingOverlayScale.value + delta).coerceIn(0.2f, 3.5f)
    }

    fun resetFittingTransform() {
        _fittingOverlayScale.value = 1.0f
        _fittingOverlayRotation.value = 0f
        _fittingOverlayOffsetX.value = 0f
        _fittingOverlayOffsetY.value = 0f
    }

    // Collage & Export State
    private val _collageLayout = MutableStateFlow(CollageLayoutType.DUAL_BEFORE_AFTER)
    val collageLayout: StateFlow<CollageLayoutType> = _collageLayout.asStateFlow()

    private val _collageTitle = MutableStateFlow("Примерка дизайна ногтей")
    val collageTitle: StateFlow<String> = _collageTitle.asStateFlow()

    private val _masterName = MutableStateFlow("Nail Artist")
    val masterName: StateFlow<String> = _masterName.asStateFlow()

    private val _clientNotes = MutableStateFlow("Идеально для вечернего образа")
    val clientNotes: StateFlow<String> = _clientNotes.asStateFlow()

    private val _isSavingToGallery = MutableStateFlow(false)
    val isSavingToGallery: StateFlow<Boolean> = _isSavingToGallery.asStateFlow()

    private val _exportSuccessUri = MutableStateFlow<Uri?>(null)
    val exportSuccessUri: StateFlow<Uri?> = _exportSuccessUri.asStateFlow()

    fun setCollageLayout(layout: CollageLayoutType) {
        _collageLayout.value = layout
    }

    fun setCollageTitle(title: String) {
        _collageTitle.value = title
    }

    fun setMasterName(name: String) {
        _masterName.value = name
    }

    fun setClientNotes(notes: String) {
        _clientNotes.value = notes
    }

    fun saveCollageToGallery(
        context: Context,
        nailBitmap: Bitmap,
        photoBitmap: Bitmap? = null,
        onSuccess: (Uri) -> Unit,
        onError: (String) -> Unit
    ) {
        viewModelScope.launch {
            _isSavingToGallery.value = true
            try {
                val dateStr = SimpleDateFormat("dd.MM.yyyy", Locale.getDefault()).format(Date())
                val exportData = CollageExportData(
                    layoutType = _collageLayout.value,
                    title = _collageTitle.value,
                    masterName = _masterName.value,
                    clientNote = _clientNotes.value,
                    shape = _designConfig.value.shape,
                    baseColor = _designConfig.value.baseColor,
                    stencilName = _designConfig.value.stencil?.name ?: "Авторский эскиз",
                    dateString = dateStr,
                    photoUri = _photoUri.value?.toString()
                )

                // 1. Render High-Resolution Collage Bitmap
                val collageBitmap = ImageExportHelper.renderCollage(
                    context = context,
                    data = exportData,
                    nailBitmap = nailBitmap,
                    photoBitmap = photoBitmap
                )

                // 2. Save directly to Android MediaStore Gallery (Pictures/NailTrace)
                val galleryUri = ImageExportHelper.saveBitmapToGallery(
                    context = context,
                    bitmap = collageBitmap,
                    title = exportData.title
                )

                // 3. Save internal file copy for Room entity
                val internalPath = ImageExportHelper.saveBitmapToInternalStorage(
                    context = context,
                    bitmap = collageBitmap
                )

                // 4. Record to Room Local Database
                val entity = SavedCollageEntity(
                    title = exportData.title,
                    imagePath = internalPath,
                    nailShape = exportData.shape.displayNameRu,
                    baseColorName = exportData.baseColor.name,
                    stencilName = exportData.stencilName,
                    clientNotes = exportData.clientNote,
                    layoutType = exportData.layoutType.name
                )
                repository.saveCollage(entity)

                _isSavingToGallery.value = false
                if (galleryUri != null) {
                    _exportSuccessUri.value = galleryUri
                    onSuccess(galleryUri)
                } else {
                    onError("Не удалось записать в галерею MediaStore")
                }
            } catch (e: Exception) {
                _isSavingToGallery.value = false
                e.printStackTrace()
                onError("Ошибка сохранения: ${e.localizedMessage}")
            }
        }
    }

    fun deleteCollage(id: Long) {
        viewModelScope.launch {
            repository.deleteCollage(id)
        }
    }

    fun deleteAllCollages() {
        viewModelScope.launch {
            try {
                val dir = java.io.File(getApplication<Application>().filesDir, "nail_collages")
                if (dir.exists()) {
                    dir.listFiles()?.forEach { it.delete() }
                }
            } catch (e: Exception) {
                e.printStackTrace()
            }
            repository.deleteAllCollages()
        }
    }

    fun toggleFavorite(id: Long, isFav: Boolean) {
        viewModelScope.launch {
            repository.toggleFavorite(id, isFav)
        }
    }
}
