package uz.nailartistry.app.studio.data.model

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color

enum class NailShape(val displayNameRu: String, val descriptionRu: String) {
    ALMOND("Миндаль", "Элегантная миндалевидная форма с плавным сужением"),
    SQUARE("Квадрат", "Четкие параллельные линии и прямой свободный край"),
    SQUOVAL("Мягкий квадрат", "Прямой срез со скругленными уголками"),
    OVAL("Овал", "Универсальная плавная натуральная форма"),
    STILETTO("Стилет", "Драматичный заостренный кончик для смелого дизайна"),
    BALLERINA("Балерина", "Сужающаяся к квадратному срезу форма Coffin")
}

enum class NailArtCategory(val titleRu: String, val iconName: String) {
    ALL("Все", "GridView"),
    ANIME_MANGA("Аниме & Манга Стрипы", "Face"),
    CARTOON_DISNEY("Дисней & Санрио & Мульты", "CrueltyFree"),
    HALLOWEEN_SPOOKY("Хэллоуин & Spooky", "Nightlight"),
    FLORAL_FILIGREE("Вензеля & Бабочки", "Spa"),
    FRENCH_HEARTS("Бантики & Сердца & Френч", "Favorite"),
    MINIMALIST("Минимализм & Геометрия", "Timeline"),
    LUXURY_MARBLE("Мрамор & Поталь", "AutoAwesome"),
    CUSTOM("Свой трафарет из фото", "AddPhotoAlternate")
}

data class NailBaseColor(
    val id: String,
    val name: String,
    val color: Color,
    val finishName: String = "Глянец",
    val isGlitter: Boolean = false
)

enum class StencilPathType {
    // Anime & Manga Strips (from user's photos)
    MANGA_EYE_NINJA,      // Sasuke / Uchiha
    MANGA_EYE_DEMON,      // Tanjiro
    MANGA_EYE_NEZUKO,     // Nezuko
    MANGA_EYE_GOJO,       // Gojo Satoru
    MANGA_EYE_LEVI,       // Levi Ackerman
    MANGA_EYE_SAILOR,     // Sailor Moon
    MANGA_EYE_KAKASHI,    // Kakashi
    MANGA_EYE_SUKUNA,     // Sukuna
    MANGA_EYE_JOJO,       // JoJo
    MANGA_EYE_PIRATE,     // Luffy Straw Hat
    MANGA_WARRIOR_GIRL,   // Mononoke
    MANGA_CYBER_MECHA,    // Zero Two

    // Disney, Sanrio & Cartoons (from user's photos)
    CARTOON_MICKEY,       // Mickey & Minnie Mouse silhouette
    CARTOON_POOH,         // Winnie the Pooh & Piglet
    CARTOON_SIMBA,        // Lion King Simba cub
    CARTOON_STITCH,       // Stitch & Angel
    CARTOON_PIKACHU,      // Pikachu & Pokeball
    CARTOON_GENGAR,       // Gengar spooky smile
    CARTOON_KUROMI,       // Kuromi skull jester
    CARTOON_HELLO_KITTY,  // Hello Kitty & Bow
    CARTOON_SPONGEBOB,    // SpongeBob & Patrick
    CARTOON_SAILOR_CHIBI, // Chibi Sailor & Luna

    // Halloween & Spooky Flash (from user's photos)
    HALLOWEEN_PUMPKIN,    // Jack O'Lantern carved pumpkin
    HALLOWEEN_GHOST,      // Cute smiling ghost
    HALLOWEEN_BAT_STARS,  // Flying bats & crescent moon with stars
    HALLOWEEN_SPIDER_WEB, // Spider & web corner
    HALLOWEEN_BLACK_CAT,  // Black cat on swirl / moon
    HALLOWEEN_SKULL_COFFIN,// Coffin with cross & skull
    HALLOWEEN_WITCH_HAT,  // Witch hat on pumpkin
    HALLOWEEN_VAMPIRE_LIPS,// Vampire lips with fangs & blood

    // Floral, Filigree Swirls & Butterfly Nail Tips (from user's photos)
    FILIGREE_SWIRL_ELEGANT,// Baroque / Russian filigree nail swirl
    FILIGREE_BOTANICAL,   // Curled leaf & flourish
    BUTTERFLY_HALF_TIP,   // Half butterfly wing along nail side
    BUTTERFLY_DUAL_WINGS, // Delicate butterfly silhouette
    COQUETTE_BOW,         // Ribbon bow on nail
    FLOATING_DOUBLE_HEARTS,// 3D floating hearts with stem

    // Minimal & Classic
    MINIMAL_LINES,
    MOON_ACCENT,
    GEOMETRIC_DIAMOND,
    GEOMETRIC_ABSTRACT,
    GEOMETRIC_GRID,
    FLORAL_BRANCH,
    FLORAL_ROSE,
    FLORAL_LEAVES,
    FRENCH_CLASSIC,
    FRENCH_V_SHAPE,
    FRENCH_DOUBLE_WAVE,
    MARBLE_VEINS,
    FOIL_SPLASH,
    CELESTIAL_STARS,
    HEART_SWIRL,
    ABSTRACT_FACE,
    LEOPARD_PRINT,
    FLAME_ART,
    BUTTERFLY_WING,
    TIE_DYE_WAVE,
    CUSTOM_PHOTO_OVERLAY  // Any user loaded photo/stencil
}

data class NailArtStencil(
    val id: String,
    val name: String,
    val category: NailArtCategory,
    val pathType: StencilPathType,
    val difficulty: String = "Средний",
    val description: String = "",
    val defaultScale: Float = 1.0f,
    val recommendedColor: Color = Color(0xFF1E1B1E),
    val tags: List<String> = emptyList(),
    val customImageUri: String? = null
)

data class DrawingPoint(
    val offset: Offset,
    val color: Long,
    val strokeWidth: Float,
    val isEraser: Boolean = false
)

data class DrawingStroke(
    val points: List<Offset>,
    val color: Long,
    val strokeWidth: Float,
    val isEraser: Boolean = false
)

data class NailDesignConfig(
    val shape: NailShape = NailShape.ALMOND,
    val lengthRatio: Float = 1.15f, // 0.8f = short, 1.2f = medium, 1.6f = long
    val baseColor: NailBaseColor = PresetColors.NudeBlush,
    val stencil: NailArtStencil? = null,
    val stencilColor: Color = Color(0xFF1E1B1E),
    val stencilOpacity: Float = 0.95f,
    val stencilScale: Float = 1.0f,
    val stencilRotation: Float = 0f,
    val stencilOffsetX: Float = 0f,
    val stencilOffsetY: Float = 0f,
    val stencilStrokeWidth: Float = 3.5f,
    val secondaryColor: Color = Color(0xFFD4AF37), // Gold
    val showGrid: Boolean = true,
    val isScaleLocked: Boolean = false,
    val strokes: List<DrawingStroke> = emptyList(),
    val isLightboxTracingMode: Boolean = false
)

enum class FingerType(val titleRu: String, val shortNameRu: String) {
    THUMB("Большой", "1"),
    INDEX("Указательный", "2"),
    MIDDLE("Средний", "3"),
    RING("Безымянный", "4"),
    PINKY("Мизинец", "5")
}

enum class CollageLayoutType(val titleRu: String, val descRu: String) {
    DUAL_BEFORE_AFTER("Примерка на руке", "Фотография руки рядом с чистым эскизом на белом окне"),
    FIVE_FINGERS_FULL("Сет на 5 пальцев", "Полная раскладка всех 5 пальцев руки с палитрой лаков"),
    ART_PORTFOLIO("Портфолио мастера", "Крупный эскиз, форма ногтя, цвета и заметка мастера"),
    POLAROID_GRID("Инста-карточка", "Стильный квадратный постер 1:1 для соцсетей")
}

data class CollageExportData(
    val layoutType: CollageLayoutType,
    val title: String,
    val masterName: String = "",
    val clientNote: String = "",
    val shape: NailShape,
    val baseColor: NailBaseColor,
    val stencilName: String,
    val dateString: String,
    val photoUri: String? = null
)

object PresetColors {
    val NudeBlush = NailBaseColor("c1", "Нюд Розовый", Color(0xFFF7D9DC), "Камуфляж")
    val MilkyWhite = NailBaseColor("c2", "Молочный нюд", Color(0xFFFAF5F2), "Полупрозрачный")
    val DeepBurgundy = NailBaseColor("c3", "Бордо Глянец", Color(0xFF5A0E24), "Глянец")
    val ClassicRed = NailBaseColor("c4", "Красный рубин", Color(0xFFC91A25), "Глянец")
    val LavenderPastel = NailBaseColor("c5", "Лаванда", Color(0xFFDCD0EA), "Пастель")
    val SageGreen = NailBaseColor("c6", "Шалфей", Color(0xFFBCD4C0), "Пастель")
    val PowderBlue = NailBaseColor("c7", "Небесный", Color(0xFFC7DCF0), "Пастель")
    val ChampagneGold = NailBaseColor("c8", "Золотой шиммер", Color(0xFFEAD295), "Шиммер", isGlitter = true)
    val PlatinumSilver = NailBaseColor("c9", "Платина", Color(0xFFE2E4E8), "Шиммер", isGlitter = true)
    val VelvetBlack = NailBaseColor("c10", "Черный вельвет", Color(0xFF181519), "Глянец")
    val EmeraldDeep = NailBaseColor("c11", "Изумруд", Color(0xFF144B36), "Глянец")
    val PeachCoral = NailBaseColor("c12", "Персиковый", Color(0xFFF7C2AD), "Глянец")
    val HotFuchsia = NailBaseColor("c13", "Фуксия", Color(0xFFD6227B), "Неон")
    val ChocolateMocha = NailBaseColor("c14", "Шоколад Мокко", Color(0xFF4E3629), "Глянец")
    val TransparentClear = NailBaseColor("c15", "Прозрачный топ", Color(0x33FFFFFF), "Прозрачный")

    val all = listOf(
        NudeBlush, MilkyWhite, DeepBurgundy, ClassicRed,
        LavenderPastel, SageGreen, PowderBlue, ChampagneGold,
        PlatinumSilver, VelvetBlack, EmeraldDeep, PeachCoral,
        HotFuchsia, ChocolateMocha, TransparentClear
    )
}
