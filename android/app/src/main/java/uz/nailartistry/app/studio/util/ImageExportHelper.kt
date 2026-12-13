package uz.nailartistry.app.studio.util

import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.core.content.FileProvider
import uz.nailartistry.app.studio.data.model.CollageExportData
import uz.nailartistry.app.studio.data.model.CollageLayoutType
import uz.nailartistry.app.studio.data.model.NailDesignConfig
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object ImageExportHelper {

    fun saveBitmapToGallery(context: Context, bitmap: Bitmap, title: String): Uri? {
        val fileName = "NailArtistry_${System.currentTimeMillis()}.png"
        val contentValues = ContentValues().apply {
            put(MediaStore.Images.Media.DISPLAY_NAME, fileName)
            put(MediaStore.Images.Media.MIME_TYPE, "image/png")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/NailArtistry")
                put(MediaStore.Images.Media.IS_PENDING, 1)
            }
        }

        val resolver = context.contentResolver
        var imageUri: Uri? = null

        try {
            imageUri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, contentValues)
            if (imageUri != null) {
                resolver.openOutputStream(imageUri)?.use { outputStream ->
                    bitmap.compress(Bitmap.CompressFormat.PNG, 100, outputStream)
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    contentValues.clear()
                    contentValues.put(MediaStore.Images.Media.IS_PENDING, 0)
                    resolver.update(imageUri, contentValues, null, null)
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
            if (imageUri != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                resolver.delete(imageUri, null, null)
            }
            return null
        }

        return imageUri
    }

    fun saveBitmapToInternalStorage(context: Context, bitmap: Bitmap): String {
        val dir = File(context.filesDir, "nail_collages")
        if (!dir.exists()) {
            dir.mkdirs()
        }
        val file = File(dir, "collage_${System.currentTimeMillis()}.png")
        FileOutputStream(file).use { out ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        }
        return file.absolutePath
    }

    fun shareImage(context: Context, imageUri: Uri, message: String) {
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = "image/png"
            putExtra(Intent.EXTRA_STREAM, imageUri)
            putExtra(Intent.EXTRA_TEXT, message)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        context.startActivity(Intent.createChooser(shareIntent, "Поделиться коллажем NailArtistry"))
    }

    fun shareBitmap(context: Context, bitmap: Bitmap, message: String) {
        val cachePath = File(context.cacheDir, "images")
        cachePath.mkdirs()
        val file = File(cachePath, "shared_nailtrace_${System.currentTimeMillis()}.png")
        FileOutputStream(file).use { out ->
            bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        }
        val contentUri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        shareImage(context, contentUri, message)
    }

    fun renderCollage(
        context: Context,
        data: CollageExportData,
        nailBitmap: Bitmap,
        photoBitmap: Bitmap? = null
    ): Bitmap {
        val width = 1080
        val height = 1350
        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)

        // Background Luxury Gradient
        val bgPaint = Paint().apply {
            isAntiAlias = true
            shader = LinearGradient(
                0f, 0f, 0f, height.toFloat(),
                android.graphics.Color.parseColor("#FAF7F9"),
                android.graphics.Color.parseColor("#F1E4EC"),
                Shader.TileMode.CLAMP
            )
        }
        canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), bgPaint)

        // Header Card / Brand
        val brandPaint = Paint().apply {
            isAntiAlias = true
            color = android.graphics.Color.parseColor("#4A2346")
            textSize = 52f
            isFakeBoldText = true
        }
        canvas.drawText("NAILARTISTRY", 60f, 90f, brandPaint)

        val subBrandPaint = Paint().apply {
            isAntiAlias = true
            color = android.graphics.Color.parseColor("#8E5D88")
            textSize = 28f
        }
        canvas.drawText("Студия дизайна & Примерка маникюра", 60f, 130f, subBrandPaint)

        val datePaint = Paint().apply {
            isAntiAlias = true
            color = android.graphics.Color.parseColor("#A07A9B")
            textSize = 26f
            textAlign = Paint.Align.RIGHT
        }
        val dateFormatted = SimpleDateFormat("dd.MM.yyyy", Locale.getDefault()).format(Date())
        canvas.drawText(dateFormatted, (width - 60).toFloat(), 90f, datePaint)

        val cardBgPaint = Paint().apply {
            isAntiAlias = true
            color = android.graphics.Color.WHITE
            setShadowLayer(16f, 0f, 8f, android.graphics.Color.parseColor("#20000000"))
        }

        when (data.layoutType) {
            CollageLayoutType.DUAL_BEFORE_AFTER -> {
                // Left Card: White Studio Nail
                val leftRect = RectF(60f, 180f, 510f, 820f)
                canvas.drawRoundRect(leftRect, 32f, 32f, cardBgPaint)

                val scaledNail = Bitmap.createScaledBitmap(nailBitmap, (leftRect.width() * 0.9f).toInt(), (leftRect.height() * 0.9f).toInt(), true)
                canvas.drawBitmap(scaledNail, leftRect.left + (leftRect.width() - scaledNail.width)/2f, leftRect.top + (leftRect.height() - scaledNail.height)/2f, null)

                drawBadge(canvas, "Белое окно (Эскиз)", leftRect.left + 24f, leftRect.top + 40f)

                // Right Card: Photo or Hand fitting
                val rightRect = RectF(570f, 180f, 1020f, 820f)
                canvas.drawRoundRect(rightRect, 32f, 32f, cardBgPaint)

                if (photoBitmap != null) {
                    val scaledPhoto = Bitmap.createScaledBitmap(photoBitmap, rightRect.width().toInt(), rightRect.height().toInt(), true)
                    canvas.drawBitmap(scaledPhoto, rightRect.left, rightRect.top, null)
                } else {
                    // Fallback hand model design
                    val placeholderPaint = Paint().apply {
                        isAntiAlias = true
                        color = android.graphics.Color.parseColor("#F7EBEF")
                    }
                    canvas.drawRoundRect(rightRect, 32f, 32f, placeholderPaint)
                    canvas.drawBitmap(scaledNail, rightRect.left + (rightRect.width() - scaledNail.width)/2f, rightRect.top + (rightRect.height() - scaledNail.height)/2f, null)
                }
                drawBadge(canvas, "Примерка на руке", rightRect.left + 24f, rightRect.top + 40f)
            }
            CollageLayoutType.FIVE_FINGERS_FULL -> {
                // Large single showcase card
                val mainRect = RectF(60f, 180f, 1020f, 820f)
                canvas.drawRoundRect(mainRect, 36f, 36f, cardBgPaint)

                val scaledNail = Bitmap.createScaledBitmap(nailBitmap, 400, 580, true)
                canvas.drawBitmap(scaledNail, (width - scaledNail.width)/2f, 210f, null)
                drawBadge(canvas, "5-Finger Комплект дизайна", 90f, 220f)
            }
            CollageLayoutType.ART_PORTFOLIO,
            CollageLayoutType.POLAROID_GRID -> {
                val mainRect = RectF(140f, 180f, 940f, 820f)
                canvas.drawRoundRect(mainRect, 36f, 36f, cardBgPaint)
                val scaledNail = Bitmap.createScaledBitmap(nailBitmap, 480, 600, true)
                canvas.drawBitmap(scaledNail, (width - scaledNail.width)/2f, 200f, null)
                drawBadge(canvas, data.title.ifBlank { "Дизайн мастера" }, 180f, 220f)
            }
        }

        // Info Details Card at Bottom
        val infoRect = RectF(60f, 860f, 1020f, 1270f)
        canvas.drawRoundRect(infoRect, 32f, 32f, cardBgPaint)

        val titlePaint = Paint().apply {
            isAntiAlias = true
            color = android.graphics.Color.parseColor("#2B152C")
            textSize = 40f
            isFakeBoldText = true
        }
        canvas.drawText(data.title.ifBlank { "Маникюрная концепция" }, 100f, 930f, titlePaint)

        val descPaint = Paint().apply {
            isAntiAlias = true
            color = android.graphics.Color.parseColor("#665063")
            textSize = 28f
        }
        canvas.drawText("Форма ногтя: ${data.shape.displayNameRu}", 100f, 985f, descPaint)
        canvas.drawText("Основной цвет: ${data.baseColor.name} (${data.baseColor.finishName})", 100f, 1030f, descPaint)
        canvas.drawText("Шаблон узора: ${data.stencilName}", 100f, 1075f, descPaint)

        if (data.masterName.isNotBlank()) {
            canvas.drawText("Мастер: ${data.masterName}", 100f, 1130f, descPaint)
        }
        if (data.clientNote.isNotBlank()) {
            canvas.drawText("Заметки: ${data.clientNote}", 100f, 1175f, descPaint)
        }

        // Color Swatches Circle
        val swatchPaint = Paint().apply {
            isAntiAlias = true
            color = data.baseColor.color.hashCode()
        }
        canvas.drawCircle(920f, 950f, 36f, swatchPaint)

        val borderPaint = Paint().apply {
            isAntiAlias = true
            style = Paint.Style.STROKE
            strokeWidth = 4f
            color = android.graphics.Color.parseColor("#C4A2BD")
        }
        canvas.drawCircle(920f, 950f, 36f, borderPaint)

        // Footer watermarking
        val footerPaint = Paint().apply {
            isAntiAlias = true
            color = android.graphics.Color.parseColor("#A3849F")
            textSize = 24f
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText("Создано в приложении NailArtistry • Точная фиксация масштаба", (width / 2).toFloat(), 1315f, footerPaint)

        return bitmap
    }

    private fun drawBadge(canvas: Canvas, text: String, x: Float, y: Float) {
        val bgPaint = Paint().apply {
            isAntiAlias = true
            color = android.graphics.Color.parseColor("#3D1D3A")
        }
        val textPaint = Paint().apply {
            isAntiAlias = true
            color = android.graphics.Color.WHITE
            textSize = 24f
            isFakeBoldText = true
        }
        val bounds = Rect()
        textPaint.getTextBounds(text, 0, text.length, bounds)
        val padH = 22f
        val padV = 14f
        val rect = RectF(x, y - bounds.height() - padV, x + bounds.width() + padH * 2, y + padV)
        canvas.drawRoundRect(rect, 16f, 16f, bgPaint)
        canvas.drawText(text, x + padH, y, textPaint)
    }
}
