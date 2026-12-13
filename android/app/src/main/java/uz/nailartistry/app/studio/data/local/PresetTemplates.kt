package uz.nailartistry.app.studio.data.local

import androidx.compose.ui.graphics.Color
import uz.nailartistry.app.studio.data.model.NailArtCategory
import uz.nailartistry.app.studio.data.model.NailArtStencil
import uz.nailartistry.app.studio.data.model.StencilPathType

object PresetTemplates {
    val templates: List<NailArtStencil> = listOf(
        // ==================== 1. ANIME & MANGA STRIPS (ФОТО #6 & #1) ====================
        NailArtStencil(
            id = "manga_01",
            name = "Взгляд Саске • Учиха Стрип",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_NINJA,
            difficulty = "Профи",
            description = "Вертикальный манга-стрип с пронзительным взглядом, прядями волос и штриховкой",
            recommendedColor = Color(0xFF151316),
            defaultScale = 1.15f,
            tags = listOf("аниме", "манга", "стрип", "наруто", "саске", "глаза", "черно-белый")
        ),
        NailArtStencil(
            id = "manga_02",
            name = "Клинок Демона • Танджиро",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_DEMON,
            difficulty = "Профи",
            description = "Драматичный крупный план глаз с меткой истребителя демонов и штрихами манги",
            recommendedColor = Color(0xFF1A1A1A),
            defaultScale = 1.15f,
            tags = listOf("аниме", "клинок", "демон", "танджиро", "манга", "глаза")
        ),
        NailArtStencil(
            id = "manga_03",
            name = "Незуко • Сияющий аниме взгляд",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_NEZUKO,
            difficulty = "Средний",
            description = "Большие выразительные аниме-глаза с многослойными бликами и мягкими ресницами",
            recommendedColor = Color(0xFF2B1020),
            defaultScale = 1.1f,
            tags = listOf("незуко", "аниме", "мило", "блики", "ресницы", "сёдзё")
        ),
        NailArtStencil(
            id = "manga_04",
            name = "Годжо Сатору • Шесть глаз (Infinity)",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_GOJO,
            difficulty = "Профи",
            description = "Глаз Годжо с маской/повязкой и кристальными лучами бесконечности",
            recommendedColor = Color(0xFF0F172A),
            defaultScale = 1.15f,
            tags = listOf("годжо", "магическая битва", "аниме", "бесконечность", "стрип")
        ),
        NailArtStencil(
            id = "manga_05",
            name = "Леви Аккерман • Атака Титанов",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_LEVI,
            difficulty = "Профи",
            description = "Холодный пронзительный взгляд капитана Леви с резкими тенями и штрихами",
            recommendedColor = Color(0xFF1E1E24),
            defaultScale = 1.15f,
            tags = listOf("леви", "атака титанов", "титаны", "аниме", "манга", "взгляд")
        ),
        NailArtStencil(
            id = "manga_06",
            name = "Сейлор Мун • Звездный блеск",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_SAILOR,
            difficulty = "Средний",
            description = "Классический ретро-аниме глаз с четырёхконечными звездами и глубоким зрачком",
            recommendedColor = Color(0xFF381440),
            defaultScale = 1.1f,
            tags = listOf("сейлор мун", "ретро аниме", "сёдзё", "звезды", "блеск")
        ),
        NailArtStencil(
            id = "manga_07",
            name = "Какаши • Маска шиноби и шрам",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_KAKASHI,
            difficulty = "Профи",
            description = "Вертикальный срез лица: маска ниндзя, повязка с протектором и шрам через глаз",
            recommendedColor = Color(0xFF1C1B1F),
            defaultScale = 1.15f,
            tags = listOf("какаши", "маска", "шрам", "наруто", "шиноби", "манга")
        ),
        NailArtStencil(
            id = "manga_08",
            name = "Сукуна • Проклятая печать",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_SUKUNA,
            difficulty = "Профи",
            description = "Второй демонический глаз и черные татуировки печати на лице",
            recommendedColor = Color(0xFF330510),
            defaultScale = 1.15f,
            tags = listOf("сукуна", "тату", "демон", "печать", "магическая битва")
        ),
        NailArtStencil(
            id = "manga_09",
            name = "ДжоДжо • Драматичная штриховка",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_JOJO,
            difficulty = "Профи",
            description = "Брутальная манга-графика в стиле Араки с густой перекрестной штриховкой",
            recommendedColor = Color(0xFF111111),
            defaultScale = 1.15f,
            tags = listOf("джоджо", "штриховка", "араки", "комикс", "брутально")
        ),
        NailArtStencil(
            id = "manga_10",
            name = "Пиратская улыбка • Straw Hat",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_EYE_PIRATE,
            difficulty = "Средний",
            description = "Широкая аниме улыбка со шрамом под глазом и соломенной текстурой",
            recommendedColor = Color(0xFF1F1F1F),
            defaultScale = 1.15f,
            tags = listOf("ван пис", "луффи", "улыбка", "пират", "шрам")
        ),
        NailArtStencil(
            id = "manga_11",
            name = "Принцесса Мононоке • Воительница",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_WARRIOR_GIRL,
            difficulty = "Профи",
            description = "Лицо воительницы с боевой раскраской на щеках и серьгами",
            recommendedColor = Color(0xFF221111),
            defaultScale = 1.15f,
            tags = listOf("мононоке", "гибли", "боевой", "воительница")
        ),
        NailArtStencil(
            id = "manga_12",
            name = "Cyber Mecha • Франкс & Рожки",
            category = NailArtCategory.ANIME_MANGA,
            pathType = StencilPathType.MANGA_CYBER_MECHA,
            difficulty = "Средний",
            description = "Кибер-девушка с обручем и футуристичными акцентами",
            recommendedColor = Color(0xFF261224),
            defaultScale = 1.1f,
            tags = listOf("zero two", "меха", "кибер", "аниме")
        ),

        // ==================== 2. CARTOONS, DISNEY & SANRIO (ФОТО #1, #3, #4) ====================
        NailArtStencil(
            id = "cart_01",
            name = "Микки Маус • Силуэт & Ушки",
            category = NailArtCategory.CARTOON_DISNEY,
            pathType = StencilPathType.CARTOON_MICKEY,
            difficulty = "Легкий",
            description = "Культовый силуэт Микки Мауса с ушками и фирменной улыбкой",
            recommendedColor = Color(0xFF111111),
            tags = listOf("микки", "дисней", "мультики", "ушки")
        ),
        NailArtStencil(
            id = "cart_02",
            name = "Винни-Пух & Горшочек мёда",
            category = NailArtCategory.CARTOON_DISNEY,
            pathType = StencilPathType.CARTOON_POOH,
            difficulty = "Легкий",
            description = "Милый мишка Винни с пчёлками и каплями мёда",
            recommendedColor = Color(0xFFE67E22),
            tags = listOf("винни пух", "мед", "мишка", "детский", "мило")
        ),
        NailArtStencil(
            id = "cart_03",
            name = "Король Лев • Симба",
            category = NailArtCategory.CARTOON_DISNEY,
            pathType = StencilPathType.CARTOON_SIMBA,
            difficulty = "Средний",
            description = "Маленький львёнок Симба с наскальным рисунком Рафики",
            recommendedColor = Color(0xFF8D6E63),
            tags = listOf("симба", "король лев", "дисней", "львенок")
        ),
        NailArtStencil(
            id = "cart_04",
            name = "Стич • Улыбка инопланетянина",
            category = NailArtCategory.CARTOON_DISNEY,
            pathType = StencilPathType.CARTOON_STITCH,
            difficulty = "Средний",
            description = "Любимый синий эксперимент 626 Стич с большими ушами",
            recommendedColor = Color(0xFF1976D2),
            tags = listOf("стич", "лило и стич", "ушки", "гавайи")
        ),
        NailArtStencil(
            id = "cart_05",
            name = "Пикачу • Покебол & Молния",
            category = NailArtCategory.CARTOON_DISNEY,
            pathType = StencilPathType.CARTOON_PIKACHU,
            difficulty = "Легкий",
            description = "Мордочка Пикачу с щечками, хвостиком-молнией и покеболом",
            recommendedColor = Color(0xFFFBC02D),
            tags = listOf("покемон", "пикачу", "молния", "аниме")
        ),
        NailArtStencil(
            id = "cart_06",
            name = "Генгар • Призрачная ухмылка",
            category = NailArtCategory.CARTOON_DISNEY,
            pathType = StencilPathType.CARTOON_GENGAR,
            difficulty = "Средний",
            description = "Широкая хитрая зубастая улыбка фиолетового призрака Генгара",
            recommendedColor = Color(0xFF6A1B9A),
            tags = listOf("генгар", "покемон", "призрак", "зубы")
        ),
        NailArtStencil(
            id = "cart_07",
            name = "Куроми • Шутовской колпак & Черепок",
            category = NailArtCategory.CARTOON_DISNEY,
            pathType = StencilPathType.CARTOON_KUROMI,
            difficulty = "Средний",
            description = "Куроми в черном колпаке с розовым черепом и хвостиком",
            recommendedColor = Color(0xFF1E1E24),
            tags = listOf("куроми", "санрио", "sanrio", "kawaii", "готика")
        ),
        NailArtStencil(
            id = "cart_08",
            name = "Hello Kitty • Бантик & Усики",
            category = NailArtCategory.CARTOON_DISNEY,
            pathType = StencilPathType.CARTOON_HELLO_KITTY,
            difficulty = "Легкий",
            description = "Культовый бантик на ушке и милые усики кошечки Китти",
            recommendedColor = Color(0xFFE91E63),
            tags = listOf("хелло китти", "hello kitty", "бантик", "котик")
        ),
        NailArtStencil(
            id = "cart_09",
            name = "Спанч Боб • Квадратные штаны",
            category = NailArtCategory.CARTOON_DISNEY,
            pathType = StencilPathType.CARTOON_SPONGEBOB,
            difficulty = "Легкий",
            description = "Веселый Губка Боб с ресничками и галстуком",
            recommendedColor = Color(0xFFFDD835),
            tags = listOf("спанч боб", "губка боб", "патрик", "мультик")
        ),

        // ==================== 3. HALLOWEEN & SPOOKY (ФОТО #2 & #5) ====================
        NailArtStencil(
            id = "hal_01",
            name = "Тыква Jack O'Lantern",
            category = NailArtCategory.HALLOWEEN_SPOOKY,
            pathType = StencilPathType.HALLOWEEN_PUMPKIN,
            difficulty = "Легкий",
            description = "Хэллоуинская резная тыква со светящимися глазами и звездочками",
            recommendedColor = Color(0xFFE65100),
            tags = listOf("тыква", "хэллоуин", "jack", "spooky", "осень")
        ),
        NailArtStencil(
            id = "hal_02",
            name = "Милое привидение с кофе/цветами",
            category = NailArtCategory.HALLOWEEN_SPOOKY,
            pathType = StencilPathType.HALLOWEEN_GHOST,
            difficulty = "Легкий",
            description = "Белое парящее привидение со стаканчиком и испуганными глазками",
            recommendedColor = Color(0xFF1E1E24),
            tags = listOf("привидение", "призрак", "ghost", "мило", "halloween")
        ),
        NailArtStencil(
            id = "hal_03",
            name = "Летучие мыши & Полумесяц",
            category = NailArtCategory.HALLOWEEN_SPOOKY,
            pathType = StencilPathType.HALLOWEEN_BAT_STARS,
            difficulty = "Легкий",
            description = "Стая силуэтов летучих мышей на фоне полумесяца и звезд",
            recommendedColor = Color(0xFF151316),
            tags = listOf("летучая мышь", "луна", "ночь", "bats")
        ),
        NailArtStencil(
            id = "hal_04",
            name = "Паутина на кончике & Паук",
            category = NailArtCategory.HALLOWEEN_SPOOKY,
            pathType = StencilPathType.HALLOWEEN_SPIDER_WEB,
            difficulty = "Средний",
            description = "Тонкая ажурная паутина от кутикулы к кончику с висящим паучком",
            recommendedColor = Color(0xFF1E1B1E),
            tags = listOf("паутина", "паук", "spider", "готика")
        ),
        NailArtStencil(
            id = "hal_05",
            name = "Черный кот на лунном завитком",
            category = NailArtCategory.HALLOWEEN_SPOOKY,
            pathType = StencilPathType.HALLOWEEN_BLACK_CAT,
            difficulty = "Средний",
            description = "Силуэт черной кошки с изогнутым хвостом на фоне ночных завитков",
            recommendedColor = Color(0xFF151515),
            tags = listOf("кот", "черный кот", "луна", "ведьма")
        ),
        NailArtStencil(
            id = "hal_06",
            name = "Вампирские губы & Клыки",
            category = NailArtCategory.HALLOWEEN_SPOOKY,
            pathType = StencilPathType.HALLOWEEN_VAMPIRE_LIPS,
            difficulty = "Средний",
            description = "Чувственные алые губы с острыми белыми вампирскими клыками и каплей",
            recommendedColor = Color(0xFFB71C1C),
            tags = listOf("вампир", "губы", "клыки", "кровь", "vamp")
        ),
        NailArtStencil(
            id = "hal_07",
            name = "Ведьминская шляпа на тыкве",
            category = NailArtCategory.HALLOWEEN_SPOOKY,
            pathType = StencilPathType.HALLOWEEN_WITCH_HAT,
            difficulty = "Средний",
            description = "Остроконечная шляпа ведьмы с пряжкой поверх улыбающейся тыквы",
            recommendedColor = Color(0xFF2E1C38),
            tags = listOf("ведьма", "шляпа", "магия", "зелье")
        ),
        NailArtStencil(
            id = "hal_08",
            name = "Готический гроб & Череп",
            category = NailArtCategory.HALLOWEEN_SPOOKY,
            pathType = StencilPathType.HALLOWEEN_SKULL_COFFIN,
            difficulty = "Профи",
            description = "Контурный гроб с крестом, полумесяцем и розами",
            recommendedColor = Color(0xFF1F1B24),
            tags = listOf("гроб", "череп", "рип", "готика", "coffin")
        ),

        // ==================== 4. FILIGREE SWIRLS & BUTTERFLIES (ФОТО #1 & #5) ====================
        NailArtStencil(
            id = "flg_01",
            name = "Барочные вензеля • Royal Swirl",
            category = NailArtCategory.FLORAL_FILIGREE,
            pathType = StencilPathType.FILIGREE_SWIRL_ELEGANT,
            difficulty = "Профи",
            description = "Тончайшие ювелирные вензеля и завитки в классической салонной технике",
            recommendedColor = Color(0xFF1F1F1F),
            tags = listOf("вензеля", "завитки", "барокко", "узоры", "классика")
        ),
        NailArtStencil(
            id = "flg_02",
            name = "Флористический завиток с листьями",
            category = NailArtCategory.FLORAL_FILIGREE,
            pathType = StencilPathType.FILIGREE_BOTANICAL,
            difficulty = "Средний",
            description = "Изогнутый стебель с ажурными каплями и микро-листочками",
            recommendedColor = Color(0xFF2E5939),
            tags = listOf("завиток", "листья", "роспись", "нежный")
        ),
        NailArtStencil(
            id = "flg_03",
            name = "Крыло бабочки на боковинку (Half Wing)",
            category = NailArtCategory.FLORAL_FILIGREE,
            pathType = StencilPathType.BUTTERFLY_HALF_TIP,
            difficulty = "Профи",
            description = "Трендовое полукрыло бабочки вдоль боковой линии ногтя (по образцу с фото #5)",
            recommendedColor = Color(0xFF1E1E24),
            tags = listOf("бабочка", "крыло", "half-wing", "френч", "боковой")
        ),
        NailArtStencil(
            id = "flg_04",
            name = "Нежная порхающая бабочка",
            category = NailArtCategory.FLORAL_FILIGREE,
            pathType = StencilPathType.BUTTERFLY_DUAL_WINGS,
            difficulty = "Средний",
            description = "Центрированная бабочка с резными крылышками и усиками",
            recommendedColor = Color(0xFF8E24AA),
            tags = listOf("бабочка", "мотылек", "лето", "градиент")
        ),

        // ==================== 5. BOWS, HEARTS & FRENCH (ФОТО #5) ====================
        NailArtStencil(
            id = "bow_01",
            name = "Кокетка Бантик (Coquette Bow)",
            category = NailArtCategory.FRENCH_HEARTS,
            pathType = StencilPathType.COQUETTE_BOW,
            difficulty = "Легкий",
            description = "Изящный ленточный бантик с ниспадающими лентами (по образцу с фото #5)",
            recommendedColor = Color(0xFFD81B60),
            tags = listOf("бантик", "лента", "coquette", "кокетка", "тренд")
        ),
        NailArtStencil(
            id = "bow_02",
            name = "Двойные парящие сердечки",
            category = NailArtCategory.FRENCH_HEARTS,
            pathType = StencilPathType.FLOATING_DOUBLE_HEARTS,
            difficulty = "Легкий",
            description = "Два перекрывающихся сердечка с вертикальной направляющей линией (фото #5)",
            recommendedColor = Color(0xFFE91E63),
            tags = listOf("сердца", "любовь", "double hearts", "романтика")
        ),
        NailArtStencil(
            id = "bow_03",
            name = "Классическая улыбка френча",
            category = NailArtCategory.FRENCH_HEARTS,
            pathType = StencilPathType.FRENCH_CLASSIC,
            difficulty = "Легкий",
            description = "Идеально выверенная плавная линия улыбки для французского маникюра",
            recommendedColor = Color(0xFFFFFFFF),
            tags = listOf("френч", "классика", "белый", "свадебный")
        ),
        NailArtStencil(
            id = "bow_04",
            name = "V-образный френч (Шеврон)",
            category = NailArtCategory.FRENCH_HEARTS,
            pathType = StencilPathType.FRENCH_V_SHAPE,
            difficulty = "Легкий",
            description = "Геометричный заостренный френч, визуально удлиняющий пальцы",
            recommendedColor = Color(0xFFD4AF37),
            tags = listOf("френч", "шеврон", "v-френч", "геометрия")
        ),

        // ==================== 6. MINIMALIST & GEOMETRIC ====================
        NailArtStencil(
            id = "min_01",
            name = "Тонкая гео-линия & Точки",
            category = NailArtCategory.MINIMALIST,
            pathType = StencilPathType.MINIMAL_LINES,
            difficulty = "Легкий",
            description = "Минималистичные пересекающиеся тонкие линии с микроточками на кончике",
            recommendedColor = Color(0xFF1F1F1F),
            tags = listOf("минимал", "линии", "точки", "офисный")
        ),
        NailArtStencil(
            id = "min_02",
            name = "Ромб & Симметрия",
            category = NailArtCategory.MINIMALIST,
            pathType = StencilPathType.GEOMETRIC_DIAMOND,
            difficulty = "Средний",
            description = "Четкая центрированная алмазная геометрия с золотыми лучами",
            recommendedColor = Color(0xFFC59B27),
            tags = listOf("геометрия", "ромб", "графика")
        ),
        NailArtStencil(
            id = "min_03",
            name = "Абстрактный силуэт лица",
            category = NailArtCategory.MINIMALIST,
            pathType = StencilPathType.ABSTRACT_FACE,
            difficulty = "Средний",
            description = "Непрерывная тонкая контурная линия женского профиля (One-line art)",
            recommendedColor = Color(0xFF222222),
            tags = listOf("one-line", "арт", "силуэт", "модерн")
        ),

        // ==================== 7. LUXURY & MARBLE ====================
        NailArtStencil(
            id = "lux_01",
            name = "Мраморные прожилки",
            category = NailArtCategory.LUXURY_MARBLE,
            pathType = StencilPathType.MARBLE_VEINS,
            difficulty = "Профи",
            description = "Реалистичные ветвящиеся прожилки натурального камня и мрамора",
            recommendedColor = Color(0xFF4A4A4A),
            tags = listOf("мрамор", "текстура", "камень", "люкс")
        ),
        NailArtStencil(
            id = "lux_02",
            name = "Золотая поталь & Осколки",
            category = NailArtCategory.LUXURY_MARBLE,
            pathType = StencilPathType.FOIL_SPLASH,
            difficulty = "Легкий",
            description = "Неравномерные мерцающие фрагменты сусального золота и хлопьев",
            recommendedColor = Color(0xFFFFD700),
            tags = listOf("поталь", "золото", "фольга", "блеск")
        )
    )
}
