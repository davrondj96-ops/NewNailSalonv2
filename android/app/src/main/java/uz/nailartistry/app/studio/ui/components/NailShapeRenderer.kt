package uz.nailartistry.app.studio.ui.components

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.drawscope.withTransform
import uz.nailartistry.app.studio.data.model.DrawingStroke
import uz.nailartistry.app.studio.data.model.NailArtStencil
import uz.nailartistry.app.studio.data.model.NailDesignConfig
import uz.nailartistry.app.studio.data.model.NailShape
import uz.nailartistry.app.studio.data.model.StencilPathType
import kotlin.math.cos
import kotlin.math.sin

object NailShapeRenderer {

    fun createNailPath(
        bounds: Rect,
        shape: NailShape,
        lengthRatio: Float
    ): Path {
        val path = Path()
        val w = bounds.width
        val h = bounds.height * lengthRatio.coerceIn(0.6f, 1.8f)
        val cx = bounds.center.x
        val bottomY = bounds.bottom
        val topY = bottomY - h
        val leftX = bounds.left
        val rightX = bounds.right

        when (shape) {
            NailShape.ALMOND -> {
                path.moveTo(leftX, bottomY - h * 0.15f)
                // Base cuticle curve
                path.cubicTo(
                    leftX, bottomY,
                    rightX, bottomY,
                    rightX, bottomY - h * 0.15f
                )
                // Right sidewall tapering to tip
                path.cubicTo(
                    rightX, bottomY - h * 0.55f,
                    cx + w * 0.35f, topY + h * 0.12f,
                    cx, topY
                )
                // Left sidewall tapering from tip
                path.cubicTo(
                    cx - w * 0.35f, topY + h * 0.12f,
                    leftX, bottomY - h * 0.55f,
                    leftX, bottomY - h * 0.15f
                )
                path.close()
            }
            NailShape.SQUARE -> {
                val cornerRadius = 6f
                path.moveTo(leftX, bottomY - h * 0.12f)
                // Base cuticle
                path.cubicTo(
                    leftX, bottomY,
                    rightX, bottomY,
                    rightX, bottomY - h * 0.12f
                )
                // Right straight edge
                path.lineTo(rightX, topY + cornerRadius)
                path.quadraticTo(rightX, topY, rightX - cornerRadius, topY)
                // Top straight tip
                path.lineTo(leftX + cornerRadius, topY)
                path.quadraticTo(leftX, topY, leftX, topY + cornerRadius)
                path.close()
            }
            NailShape.SQUOVAL -> {
                val cornerRadius = w * 0.18f
                path.moveTo(leftX, bottomY - h * 0.15f)
                // Base cuticle
                path.cubicTo(
                    leftX, bottomY,
                    rightX, bottomY,
                    rightX, bottomY - h * 0.15f
                )
                // Right sidewall
                path.lineTo(rightX, topY + cornerRadius)
                path.quadraticTo(rightX, topY, rightX - cornerRadius, topY)
                // Top tip
                path.lineTo(leftX + cornerRadius, topY)
                path.quadraticTo(leftX, topY, leftX, topY + cornerRadius)
                path.close()
            }
            NailShape.OVAL -> {
                path.moveTo(leftX, bottomY - h * 0.2f)
                // Cuticle base
                path.cubicTo(
                    leftX, bottomY,
                    rightX, bottomY,
                    rightX, bottomY - h * 0.2f
                )
                // Right wall to oval tip
                path.cubicTo(
                    rightX, bottomY - h * 0.65f,
                    cx + w * 0.45f, topY,
                    cx, topY
                )
                // Left wall from oval tip
                path.cubicTo(
                    cx - w * 0.45f, topY,
                    leftX, bottomY - h * 0.65f,
                    leftX, bottomY - h * 0.2f
                )
                path.close()
            }
            NailShape.STILETTO -> {
                path.moveTo(leftX, bottomY - h * 0.15f)
                // Base
                path.cubicTo(
                    leftX, bottomY,
                    rightX, bottomY,
                    rightX, bottomY - h * 0.15f
                )
                // Sharp taper to apex
                path.cubicTo(
                    rightX, bottomY - h * 0.5f,
                    cx + w * 0.18f, topY + h * 0.05f,
                    cx, topY
                )
                path.cubicTo(
                    cx - w * 0.18f, topY + h * 0.05f,
                    leftX, bottomY - h * 0.5f,
                    leftX, bottomY - h * 0.15f
                )
                path.close()
            }
            NailShape.BALLERINA -> {
                val flatTipWidth = w * 0.38f
                path.moveTo(leftX, bottomY - h * 0.15f)
                // Base
                path.cubicTo(
                    leftX, bottomY,
                    rightX, bottomY,
                    rightX, bottomY - h * 0.15f
                )
                // Taper to coffin/ballerina flat edge
                path.lineTo(cx + flatTipWidth / 2f, topY)
                path.lineTo(cx - flatTipWidth / 2f, topY)
                path.lineTo(leftX, bottomY - h * 0.15f)
                path.close()
            }
        }
        return path
    }

    fun drawFingerBase(
        drawScope: DrawScope,
        bounds: Rect,
        nailLengthRatio: Float
    ) {
        val w = bounds.width
        val h = bounds.height
        val cx = bounds.center.x
        val bottomY = bounds.bottom + 220f
        val topY = bounds.bottom - (bounds.height * nailLengthRatio) - 40f

        val fingerPath = Path().apply {
            moveTo(cx - w * 0.95f, bottomY)
            lineTo(cx - w * 0.85f, bounds.bottom)
            cubicTo(
                cx - w * 0.82f, bounds.center.y,
                cx - w * 0.72f, topY + 80f,
                cx - w * 0.55f, topY
            )
            // Finger tip rounded dome
            cubicTo(
                cx - w * 0.35f, topY - 35f,
                cx + w * 0.35f, topY - 35f,
                cx + w * 0.55f, topY
            )
            cubicTo(
                cx + w * 0.72f, topY + 80f,
                cx + w * 0.82f, bounds.center.y,
                cx + w * 0.85f, bounds.bottom
            )
            lineTo(cx + w * 0.95f, bottomY)
            close()
        }

        // Realistic soft skin gradient
        val skinBrush = Brush.verticalGradient(
            colors = listOf(
                Color(0xFFF9DDD4),
                Color(0xFFF4CBBB),
                Color(0xFFEAB8A5)
            ),
            startY = topY,
            endY = bottomY
        )
        drawScope.drawPath(fingerPath, brush = skinBrush)

        // Subtle finger contour outline
        drawScope.drawPath(
            fingerPath,
            color = Color(0x33D19B88),
            style = Stroke(width = 3.5f)
        )

        // Cuticle line shadow
        val cuticleShadow = Path().apply {
            moveTo(bounds.left - 4f, bounds.bottom - 12f)
            cubicTo(
                bounds.left, bounds.bottom + 14f,
                bounds.right, bounds.bottom + 14f,
                bounds.right + 4f, bounds.bottom - 12f
            )
        }
        drawScope.drawPath(
            cuticleShadow,
            color = Color(0x40B37059),
            style = Stroke(width = 6f, cap = StrokeCap.Round)
        )

        // Proximal nail fold highlight
        val cuticleHighlight = Path().apply {
            moveTo(bounds.left + 8f, bounds.bottom + 10f)
            cubicTo(
                bounds.left + 24f, bounds.bottom + 22f,
                bounds.right - 24f, bounds.bottom + 22f,
                bounds.right - 8f, bounds.bottom + 10f
            )
        }
        drawScope.drawPath(
            cuticleHighlight,
            color = Color(0x66FFFFFF),
            style = Stroke(width = 3.5f, cap = StrokeCap.Round)
        )
    }

    fun drawNailArtStencil(
        drawScope: DrawScope,
        stencil: NailArtStencil,
        bounds: Rect,
        config: NailDesignConfig
    ) {
        val cx = bounds.center.x + config.stencilOffsetX
        val cy = bounds.center.y + config.stencilOffsetY
        val baseColor = config.stencilColor.copy(alpha = config.stencilOpacity)
        val secColor = config.secondaryColor.copy(alpha = config.stencilOpacity)
        val strokeWidth = config.stencilStrokeWidth

        drawScope.withTransform({
            translate(cx, cy)
            rotate(config.stencilRotation)
            scale(config.stencilScale, config.stencilScale)
        }) {
            val sW = bounds.width * 0.45f
            val sH = bounds.height * 0.65f

            when (stencil.pathType) {
                // ================= MANGA & ANIME STRIP TEMPLATES (USER PHOTO REFERENCE) =================
                StencilPathType.MANGA_EYE_NINJA -> {
                    // Vertical manga frame panel
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)
                    
                    // Hair bangs coming from top
                    val hair1 = Path().apply {
                        moveTo(-sW * 0.8f, -sH * 0.95f)
                        lineTo(-sW * 0.2f, -sH * 0.4f)
                        lineTo(-sW * 0.35f, -sH * 0.95f)
                    }
                    drawPath(hair1, color = baseColor)
                    val hair2 = Path().apply {
                        moveTo(-sW * 0.1f, -sH * 0.95f)
                        lineTo(sW * 0.3f, -sH * 0.3f)
                        lineTo(sW * 0.15f, -sH * 0.95f)
                    }
                    drawPath(hair2, color = baseColor)

                    // Sharp upper eyebrow & shadow
                    val eyebrow = Path().apply {
                        moveTo(-sW * 0.65f, -sH * 0.25f)
                        lineTo(sW * 0.55f, -sH * 0.15f)
                    }
                    drawPath(eyebrow, color = baseColor, style = Stroke(width = strokeWidth * 1.8f, cap = StrokeCap.Round))

                    // Eyelid line
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.05f)
                        cubicTo(-sW * 0.2f, -sH * 0.18f, sW * 0.2f, -sH * 0.18f, sW * 0.5f, -sH * 0.02f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.2f, cap = StrokeCap.Round))

                    // Lower eyelid
                    val eyeBottom = Path().apply {
                        moveTo(-sW * 0.45f, sH * 0.18f)
                        cubicTo(-sW * 0.1f, sH * 0.25f, sW * 0.2f, sH * 0.22f, sW * 0.35f, sH * 0.12f)
                    }
                    drawPath(eyeBottom, color = baseColor, style = Stroke(width = strokeWidth * 1.2f, cap = StrokeCap.Round))

                    // Eye Iris (Sharingan / Intense Ninja Gaze)
                    val irisCenter = Offset(-sW * 0.05f, 0f)
                    drawCircle(color = secColor, radius = sW * 0.25f, center = irisCenter)
                    drawCircle(color = baseColor, radius = sW * 0.25f, center = irisCenter, style = Stroke(strokeWidth * 0.8f))
                    drawCircle(color = baseColor, radius = sW * 0.1f, center = irisCenter) // Pupil
                    // Tomoe dots
                    drawCircle(color = baseColor, radius = strokeWidth * 1.2f, center = Offset(irisCenter.x - sW * 0.14f, irisCenter.y - sW * 0.08f))
                    drawCircle(color = baseColor, radius = strokeWidth * 1.2f, center = Offset(irisCenter.x + sW * 0.14f, irisCenter.y - sW * 0.08f))
                    drawCircle(color = baseColor, radius = strokeWidth * 1.2f, center = Offset(irisCenter.x, irisCenter.y + sW * 0.15f))
                    // Specular Highlight
                    drawCircle(color = Color.White, radius = sW * 0.06f, center = Offset(irisCenter.x - sW * 0.08f, irisCenter.y - sW * 0.08f))

                    // Manga hatching shade lines under eye & on nose
                    drawMangaHatching(this, Offset(-sW * 0.5f, sH * 0.3f), Offset(sW * 0.4f, sH * 0.5f), 6, baseColor, strokeWidth * 0.7f)
                    // Nose contour
                    drawLine(baseColor, Offset(sW * 0.4f, sH * 0.35f), Offset(sW * 0.3f, sH * 0.7f), strokeWidth = strokeWidth * 1.2f)
                }

                StencilPathType.MANGA_EYE_DEMON -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Demon slayer forehead flame mark
                    val flameMark = Path().apply {
                        moveTo(-sW * 0.5f, -sH * 0.85f)
                        cubicTo(-sW * 0.2f, -sH * 0.7f, -sW * 0.6f, -sH * 0.45f, -sW * 0.3f, -sH * 0.35f)
                        cubicTo(-sW * 0.4f, -sH * 0.55f, -sW * 0.1f, -sH * 0.65f, -sW * 0.5f, -sH * 0.85f)
                    }
                    drawPath(flameMark, color = secColor)

                    // Eyebrow
                    val brow = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.22f)
                        lineTo(sW * 0.5f, -sH * 0.18f)
                    }
                    drawPath(brow, color = baseColor, style = Stroke(width = strokeWidth * 2f, cap = StrokeCap.Round))

                    // Round large determined eye
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.55f, -sH * 0.08f)
                        cubicTo(-sW * 0.1f, -sH * 0.22f, sW * 0.2f, -sH * 0.2f, sW * 0.45f, 0f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.2f, cap = StrokeCap.Round))
                    val eyeBottom = Path().apply {
                        moveTo(-sW * 0.4f, sH * 0.22f)
                        cubicTo(-sW * 0.05f, sH * 0.28f, sW * 0.25f, sH * 0.22f, sW * 0.38f, sH * 0.08f)
                    }
                    drawPath(eyeBottom, color = baseColor, style = Stroke(width = strokeWidth * 1.4f, cap = StrokeCap.Round))

                    // Burgundy/Dark Iris with multiple white rings
                    val iris = Offset(-sW * 0.05f, sH * 0.04f)
                    drawCircle(baseColor, radius = sW * 0.26f, center = iris)
                    drawCircle(Color.White, radius = sW * 0.18f, center = iris, style = Stroke(strokeWidth * 0.8f))
                    drawCircle(Color.White, radius = sW * 0.08f, center = Offset(iris.x - sW * 0.08f, iris.y - sW * 0.08f))
                    drawCircle(Color.White, radius = sW * 0.04f, center = Offset(iris.x + sW * 0.08f, iris.y + sW * 0.06f))

                    // Manga action speed lines
                    for (k in -2..2) {
                        drawLine(baseColor, Offset(-sW * 0.8f, k * sH * 0.15f), Offset(-sW * 0.6f, k * sH * 0.15f), strokeWidth = strokeWidth * 0.7f)
                    }
                }

                StencilPathType.MANGA_EYE_NEZUKO -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Soft curved eyebrow
                    val brow = Path().apply {
                        moveTo(-sW * 0.55f, -sH * 0.25f)
                        cubicTo(-sW * 0.1f, -sH * 0.32f, sW * 0.2f, -sH * 0.25f, sW * 0.45f, -sH * 0.15f)
                    }
                    drawPath(brow, color = baseColor, style = Stroke(width = strokeWidth * 1.6f, cap = StrokeCap.Round))

                    // Eyelash with lush winged corner
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.55f, -sH * 0.05f)
                        cubicTo(-sW * 0.15f, -sH * 0.22f, sW * 0.2f, -sH * 0.18f, sW * 0.55f, -sH * 0.02f)
                        lineTo(sW * 0.65f, -sH * 0.12f) // Lash wing
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.4f, cap = StrokeCap.Round))

                    val eyeBottom = Path().apply {
                        moveTo(-sW * 0.4f, sH * 0.22f)
                        cubicTo(-sW * 0.1f, sH * 0.26f, sW * 0.2f, sH * 0.22f, sW * 0.4f, sH * 0.12f)
                    }
                    drawPath(eyeBottom, color = baseColor, style = Stroke(width = strokeWidth * 1.2f, cap = StrokeCap.Round))

                    // Slit anime demon pupil & large sparkle reflections
                    val iris = Offset(0f, sH * 0.02f)
                    drawCircle(color = secColor, radius = sW * 0.28f, center = iris)
                    drawCircle(color = baseColor, radius = sW * 0.28f, center = iris, style = Stroke(strokeWidth * 0.8f))
                    // Cat/demon vertical slit pupil
                    val slit = Path().apply {
                        moveTo(iris.x, iris.y - sW * 0.22f)
                        cubicTo(iris.x - sW * 0.08f, iris.y, iris.x - sW * 0.08f, iris.y, iris.x, iris.y + sW * 0.22f)
                        cubicTo(iris.x + sW * 0.08f, iris.y, iris.x + sW * 0.08f, iris.y, iris.x, iris.y - sW * 0.22f)
                    }
                    drawPath(slit, color = baseColor)

                    // Sparkle stars in eyes
                    drawStar(this, Offset(iris.x - sW * 0.12f, iris.y - sW * 0.1f), strokeWidth * 3f, Color.White)
                    drawCircle(Color.White, radius = sW * 0.06f, center = Offset(iris.x + sW * 0.12f, iris.y + sW * 0.08f))

                    // Blush lines on cheek
                    drawMangaHatching(this, Offset(-sW * 0.45f, sH * 0.38f), Offset(sW * 0.4f, sH * 0.48f), 5, secColor, strokeWidth * 0.8f)
                }

                StencilPathType.MANGA_EYE_GOJO -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Black blindfold edge across forehead
                    val blindfold = Path().apply {
                        moveTo(-sW * 0.85f, -sH * 0.9f)
                        lineTo(sW * 0.85f, -sH * 0.6f)
                        lineTo(sW * 0.85f, -sH * 0.4f)
                        lineTo(-sW * 0.85f, -sH * 0.65f)
                        close()
                    }
                    drawPath(blindfold, color = baseColor)

                    // Spiky white hair fringe
                    val hair = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.5f)
                        lineTo(-sW * 0.3f, -sH * 0.15f)
                        lineTo(-sW * 0.1f, -sH * 0.45f)
                        lineTo(sW * 0.2f, -sH * 0.1f)
                        lineTo(sW * 0.35f, -sH * 0.4f)
                    }
                    drawPath(hair, color = Color.White, style = Stroke(strokeWidth * 1.5f, cap = StrokeCap.Round))

                    // Long lush eyelashes & Infinity crystalline eye
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.55f, -sH * 0.05f)
                        cubicTo(-sW * 0.15f, -sH * 0.18f, sW * 0.2f, -sH * 0.15f, sW * 0.5f, 0f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.2f, cap = StrokeCap.Round))
                    // Lower lash line
                    drawLine(baseColor, Offset(-sW * 0.35f, sH * 0.18f), Offset(sW * 0.35f, sH * 0.14f), strokeWidth = strokeWidth * 1.2f)

                    // Glowing Six Eyes Iris with concentric rings & radiance
                    val iris = Offset(0f, sH * 0.02f)
                    drawCircle(color = Color(0xFF00E5FF), radius = sW * 0.26f, center = iris)
                    drawCircle(color = baseColor, radius = sW * 0.26f, center = iris, style = Stroke(strokeWidth * 0.8f))
                    drawCircle(color = Color.White, radius = sW * 0.16f, center = iris, style = Stroke(strokeWidth * 0.6f))
                    drawCircle(color = baseColor, radius = sW * 0.06f, center = iris) // Pupil
                    // Infinity rays
                    for (ang in 0..7) {
                        val rad = Math.toRadians((ang * 45).toDouble())
                        val r1 = (sW * 0.1f).toDouble()
                        val r2 = (sW * 0.24f).toDouble()
                        drawLine(
                            color = Color.White,
                            start = Offset((iris.x + cos(rad) * r1).toFloat(), (iris.y + sin(rad) * r1).toFloat()),
                            end = Offset((iris.x + cos(rad) * r2).toFloat(), (iris.y + sin(rad) * r2).toFloat()),
                            strokeWidth = strokeWidth * 0.6f
                        )
                    }
                }

                StencilPathType.MANGA_EYE_LEVI -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Undercut split hair bangs
                    val bangs = Path().apply {
                        moveTo(-sW * 0.7f, -sH * 0.95f)
                        lineTo(-sW * 0.1f, -sH * 0.35f)
                        lineTo(-sW * 0.05f, -sH * 0.95f)
                        lineTo(sW * 0.3f, -sH * 0.4f)
                        lineTo(sW * 0.6f, -sH * 0.95f)
                    }
                    drawPath(bangs, color = baseColor)

                    // Sharp downturned angry eyebrow
                    val brow = Path().apply {
                        moveTo(-sW * 0.65f, -sH * 0.2f)
                        lineTo(sW * 0.45f, -sH * 0.12f)
                    }
                    drawPath(brow, color = baseColor, style = Stroke(width = strokeWidth * 2.2f, cap = StrokeCap.Round))

                    // Narrowed sharp eyes
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.02f)
                        lineTo(sW * 0.45f, -sH * 0.02f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.4f, cap = StrokeCap.Round))
                    val eyeBottom = Path().apply {
                        moveTo(-sW * 0.45f, sH * 0.14f)
                        lineTo(sW * 0.35f, sH * 0.12f)
                    }
                    drawPath(eyeBottom, color = baseColor, style = Stroke(width = strokeWidth * 1.4f, cap = StrokeCap.Round))

                    // Small dark cold iris & pupil
                    val iris = Offset(-sW * 0.05f, sH * 0.05f)
                    drawCircle(baseColor, radius = sW * 0.16f, center = iris)
                    drawCircle(Color.White, radius = sW * 0.04f, center = Offset(iris.x - sW * 0.04f, iris.y - sW * 0.04f))

                    // Heavy manga cross-hatch shadows under eyes (titan stare)
                    drawMangaHatching(this, Offset(-sW * 0.6f, sH * 0.22f), Offset(sW * 0.5f, sH * 0.38f), 7, baseColor, strokeWidth * 0.8f)
                    // Nose line
                    drawLine(baseColor, Offset(sW * 0.35f, sH * 0.3f), Offset(sW * 0.25f, sH * 0.7f), strokeWidth = strokeWidth * 1.3f)
                }

                StencilPathType.MANGA_EYE_SAILOR -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Shoujo delicate thin eyebrow
                    val brow = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.28f)
                        cubicTo(-sW * 0.1f, -sH * 0.38f, sW * 0.2f, -sH * 0.28f, sW * 0.5f, -sH * 0.18f)
                    }
                    drawPath(brow, color = baseColor, style = Stroke(width = strokeWidth * 1.4f, cap = StrokeCap.Round))

                    // Thick double eyeliner with lashes
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.06f)
                        cubicTo(-sW * 0.15f, -sH * 0.24f, sW * 0.25f, -sH * 0.2f, sW * 0.6f, -sH * 0.02f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.6f, cap = StrokeCap.Round))

                    // Individual lower lashes
                    val eyeBottom = Path().apply {
                        moveTo(-sW * 0.45f, sH * 0.25f)
                        cubicTo(-sW * 0.1f, sH * 0.3f, sW * 0.2f, sH * 0.25f, sW * 0.45f, sH * 0.12f)
                    }
                    drawPath(eyeBottom, color = baseColor, style = Stroke(width = strokeWidth * 1.2f, cap = StrokeCap.Round))
                    drawLine(baseColor, Offset(-sW * 0.3f, sH * 0.28f), Offset(-sW * 0.35f, sH * 0.38f), strokeWidth = strokeWidth * 1.2f)
                    drawLine(baseColor, Offset(sW * 0.1f, sH * 0.27f), Offset(sW * 0.12f, sH * 0.37f), strokeWidth = strokeWidth * 1.2f)

                    // Huge sparkling iris with gradient & white stars
                    val iris = Offset(0f, sH * 0.05f)
                    drawCircle(baseColor, radius = sW * 0.3f, center = iris)
                    drawStar(this, Offset(iris.x - sW * 0.12f, iris.y - sW * 0.1f), strokeWidth * 4f, Color.White)
                    drawStar(this, Offset(iris.x + sW * 0.12f, iris.y + sW * 0.1f), strokeWidth * 2.5f, Color.White)
                    drawCircle(Color.White, radius = sW * 0.05f, center = Offset(iris.x + sW * 0.1f, iris.y - sW * 0.08f))
                }

                StencilPathType.MANGA_EYE_KAKASHI -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Ninja Headband across forehead with plate border
                    val headband = Path().apply {
                        moveTo(-sW * 0.85f, -sH * 0.95f)
                        lineTo(sW * 0.85f, -sH * 0.95f)
                        lineTo(sW * 0.85f, -sH * 0.55f)
                        lineTo(-sW * 0.85f, -sH * 0.55f)
                        close()
                    }
                    drawPath(headband, color = baseColor)
                    // Metal plate rivets
                    drawCircle(Color.White, radius = strokeWidth * 1.2f, center = Offset(-sW * 0.6f, -sH * 0.75f))
                    drawCircle(Color.White, radius = strokeWidth * 1.2f, center = Offset(sW * 0.6f, -sH * 0.75f))
                    // Hidden Leaf spiral emblem
                    val leafSymbol = Path().apply {
                        moveTo(-sW * 0.1f, -sH * 0.75f)
                        cubicTo(-sW * 0.15f, -sH * 0.85f, sW * 0.15f, -sH * 0.85f, sW * 0.1f, -sH * 0.75f)
                        cubicTo(sW * 0.05f, -sH * 0.65f, -sW * 0.05f, -sH * 0.65f, 0f, -sH * 0.75f)
                    }
                    drawPath(leafSymbol, color = Color.White, style = Stroke(strokeWidth * 0.9f))

                    // Scar line cutting vertically across eye
                    drawLine(secColor, Offset(-sW * 0.05f, -sH * 0.55f), Offset(-sW * 0.05f, sH * 0.45f), strokeWidth = strokeWidth * 1.8f)

                    // Tired calm eye
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.55f, -sH * 0.12f)
                        lineTo(sW * 0.45f, -sH * 0.08f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.2f, cap = StrokeCap.Round))
                    val eyeBottom = Path().apply {
                        moveTo(-sW * 0.4f, sH * 0.14f)
                        lineTo(sW * 0.35f, sH * 0.12f)
                    }
                    drawPath(eyeBottom, color = baseColor, style = Stroke(width = strokeWidth * 1.2f, cap = StrokeCap.Round))

                    // Dark pupil
                    drawCircle(baseColor, radius = sW * 0.18f, center = Offset(-sW * 0.05f, 0f))
                    drawCircle(Color.White, radius = sW * 0.05f, center = Offset(-sW * 0.1f, -sW * 0.05f))

                    // Fabric face mask covering mouth & lower face
                    val mask = Path().apply {
                        moveTo(-sW * 0.85f, sH * 0.4f)
                        cubicTo(-sW * 0.3f, sH * 0.3f, sW * 0.3f, sH * 0.3f, sW * 0.85f, sH * 0.4f)
                        lineTo(sW * 0.85f, sH * 0.95f)
                        lineTo(-sW * 0.85f, sH * 0.95f)
                        close()
                    }
                    drawPath(mask, color = baseColor)
                }

                StencilPathType.MANGA_EYE_SUKUNA -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Forehead black cursed mark
                    val foreheadMark = Path().apply {
                        moveTo(-sW * 0.3f, -sH * 0.9f)
                        lineTo(sW * 0.3f, -sH * 0.9f)
                        lineTo(sW * 0.15f, -sH * 0.65f)
                        lineTo(-sW * 0.15f, -sH * 0.65f)
                        close()
                    }
                    drawPath(foreheadMark, color = baseColor)

                    // Sharp angled villain eyebrow
                    val brow = Path().apply {
                        moveTo(-sW * 0.65f, -sH * 0.28f)
                        lineTo(sW * 0.55f, -sH * 0.18f)
                    }
                    drawPath(brow, color = baseColor, style = Stroke(width = strokeWidth * 2.2f, cap = StrokeCap.Round))

                    // Main upper demon eye
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.08f)
                        lineTo(sW * 0.5f, -sH * 0.05f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.4f, cap = StrokeCap.Round))
                    drawCircle(secColor, radius = sW * 0.2f, center = Offset(0f, sH * 0.02f))
                    drawCircle(baseColor, radius = sW * 0.08f, center = Offset(0f, sH * 0.02f))

                    // Cursed seal black line under eye
                    val sealLine = Path().apply {
                        moveTo(-sW * 0.7f, sH * 0.25f)
                        lineTo(sW * 0.6f, sH * 0.25f)
                    }
                    drawPath(sealLine, color = baseColor, style = Stroke(width = strokeWidth * 1.8f))

                    // Second Lower Demon Eye under the main eye
                    val lowerEye = Path().apply {
                        moveTo(-sW * 0.35f, sH * 0.45f)
                        cubicTo(0f, sH * 0.38f, 0f, sH * 0.38f, sW * 0.35f, sH * 0.45f)
                        cubicTo(0f, sH * 0.52f, 0f, sH * 0.52f, -sW * 0.35f, sH * 0.45f)
                    }
                    drawPath(lowerEye, color = baseColor, style = Stroke(width = strokeWidth * 1.5f))
                    drawCircle(secColor, radius = sW * 0.08f, center = Offset(0f, sH * 0.45f))
                    drawCircle(baseColor, radius = sW * 0.03f, center = Offset(0f, sH * 0.45f))
                }

                StencilPathType.MANGA_EYE_JOJO -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Heavy thick brutalist comic eyebrows
                    val brow = Path().apply {
                        moveTo(-sW * 0.7f, -sH * 0.28f)
                        lineTo(sW * 0.6f, -sH * 0.18f)
                        lineTo(sW * 0.55f, -sH * 0.12f)
                        lineTo(-sW * 0.65f, -sH * 0.2f)
                        close()
                    }
                    drawPath(brow, color = baseColor)

                    // Sharp intense eye
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.05f)
                        lineTo(sW * 0.5f, 0f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.8f, cap = StrokeCap.Round))
                    val eyeBottom = Path().apply {
                        moveTo(-sW * 0.45f, sH * 0.16f)
                        lineTo(sW * 0.4f, sH * 0.15f)
                    }
                    drawPath(eyeBottom, color = baseColor, style = Stroke(width = strokeWidth * 1.6f, cap = StrokeCap.Round))

                    // Iris with dramatic hatch lines
                    val iris = Offset(-sW * 0.05f, sH * 0.05f)
                    drawCircle(baseColor, radius = sW * 0.22f, center = iris)
                    drawCircle(Color.White, radius = sW * 0.05f, center = Offset(iris.x - sW * 0.06f, iris.y - sW * 0.06f))

                    // JoJo dramatic 'Menacing' (GOGOGO) crosshatch lines on cheek & forehead
                    drawMangaHatching(this, Offset(-sW * 0.8f, sH * 0.3f), Offset(sW * 0.7f, sH * 0.6f), 10, baseColor, strokeWidth * 0.9f)
                    drawMangaHatching(this, Offset(-sW * 0.7f, -sH * 0.7f), Offset(-sW * 0.2f, -sH * 0.4f), 6, baseColor, strokeWidth * 0.8f)
                }

                StencilPathType.MANGA_EYE_PIRATE -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Straw hat curved brim on top
                    val hatBrim = Path().apply {
                        moveTo(-sW * 0.85f, -sH * 0.7f)
                        cubicTo(-sW * 0.2f, -sH * 0.85f, sW * 0.2f, -sH * 0.85f, sW * 0.85f, -sH * 0.7f)
                    }
                    drawPath(hatBrim, color = secColor, style = Stroke(width = strokeWidth * 3f, cap = StrokeCap.Round))

                    // Big round friendly anime eye
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.55f, -sH * 0.18f)
                        cubicTo(-sW * 0.1f, -sH * 0.35f, sW * 0.2f, -sH * 0.32f, sW * 0.5f, -sH * 0.1f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.2f, cap = StrokeCap.Round))
                    val eyeBottom = Path().apply {
                        moveTo(-sW * 0.45f, sH * 0.1f)
                        cubicTo(-sW * 0.1f, sH * 0.18f, sW * 0.2f, sH * 0.15f, sW * 0.45f, sH * 0.02f)
                    }
                    drawPath(eyeBottom, color = baseColor, style = Stroke(width = strokeWidth * 1.4f, cap = StrokeCap.Round))

                    drawCircle(baseColor, radius = sW * 0.22f, center = Offset(0f, -sH * 0.05f))
                    drawCircle(Color.White, radius = sW * 0.07f, center = Offset(-sW * 0.07f, -sH * 0.12f))

                    // Stitched scar under eye
                    val scar = Path().apply {
                        moveTo(-sW * 0.3f, sH * 0.22f)
                        cubicTo(-sW * 0.1f, sH * 0.28f, sW * 0.1f, sH * 0.28f, sW * 0.3f, sH * 0.22f)
                    }
                    drawPath(scar, color = baseColor, style = Stroke(width = strokeWidth * 1.5f))
                    drawLine(baseColor, Offset(-sW * 0.15f, sH * 0.18f), Offset(-sW * 0.15f, sH * 0.28f), strokeWidth = strokeWidth * 1.2f)
                    drawLine(baseColor, Offset(sW * 0.15f, sH * 0.18f), Offset(sW * 0.15f, sH * 0.28f), strokeWidth = strokeWidth * 1.2f)

                    // Big smile mouth
                    val mouth = Path().apply {
                        moveTo(-sW * 0.6f, sH * 0.48f)
                        cubicTo(-sW * 0.1f, sH * 0.85f, sW * 0.1f, sH * 0.85f, sW * 0.6f, sH * 0.48f)
                        close()
                    }
                    drawPath(mouth, color = baseColor, style = Stroke(strokeWidth * 1.6f))
                }

                StencilPathType.MANGA_WARRIOR_GIRL -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Tribal red triangle war paint under eye
                    val warPaint = Path().apply {
                        moveTo(-sW * 0.35f, sH * 0.25f)
                        lineTo(sW * 0.35f, sH * 0.25f)
                        lineTo(0f, sH * 0.55f)
                        close()
                    }
                    drawPath(warPaint, color = Color(0xFFC62828))

                    // Fierce wolf-girl eyebrow
                    val brow = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.25f)
                        lineTo(sW * 0.5f, -sH * 0.18f)
                    }
                    drawPath(brow, color = baseColor, style = Stroke(width = strokeWidth * 2f, cap = StrokeCap.Round))

                    // Sharp feline anime eye
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.55f, -sH * 0.05f)
                        cubicTo(-sW * 0.1f, -sH * 0.2f, sW * 0.2f, -sH * 0.18f, sW * 0.55f, 0f)
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.2f, cap = StrokeCap.Round))
                    drawCircle(baseColor, radius = sW * 0.24f, center = Offset(0f, sH * 0.04f))
                    drawCircle(Color.White, radius = sW * 0.06f, center = Offset(-sW * 0.08f, -sW * 0.02f))
                }

                StencilPathType.MANGA_CYBER_MECHA -> {
                    drawMangaFrame(this, sW * 0.95f, sH * 1.1f, baseColor, strokeWidth)

                    // Cyber headband with small red devil horns
                    val hornLeft = Path().apply {
                        moveTo(-sW * 0.45f, -sH * 0.85f)
                        lineTo(-sW * 0.35f, -sH * 0.55f)
                        lineTo(-sW * 0.55f, -sH * 0.55f)
                        close()
                    }
                    drawPath(hornLeft, color = Color(0xFFE91E63))
                    val hornRight = Path().apply {
                        moveTo(sW * 0.45f, -sH * 0.85f)
                        lineTo(sW * 0.55f, -sH * 0.55f)
                        lineTo(sW * 0.35f, -sH * 0.55f)
                        close()
                    }
                    drawPath(hornRight, color = Color(0xFFE91E63))

                    // Glamour cat winged anime eyeliner
                    val eyeTop = Path().apply {
                        moveTo(-sW * 0.55f, -sH * 0.08f)
                        cubicTo(-sW * 0.1f, -sH * 0.25f, sW * 0.2f, -sH * 0.22f, sW * 0.55f, -sH * 0.05f)
                        lineTo(sW * 0.7f, -sH * 0.18f) // Long sharp wing
                    }
                    drawPath(eyeTop, color = baseColor, style = Stroke(width = strokeWidth * 2.6f, cap = StrokeCap.Round))
                    drawCircle(Color(0xFFE91E63), radius = sW * 0.26f, center = Offset(0f, sH * 0.04f))
                    drawCircle(baseColor, radius = sW * 0.1f, center = Offset(0f, sH * 0.04f))
                    drawCircle(Color.White, radius = sW * 0.06f, center = Offset(-sW * 0.08f, -sW * 0.02f))
                }

                // ================= 2. CARTOONS, DISNEY & SANRIO (PHOTOS #1, #3, #4) =================
                StencilPathType.CARTOON_MICKEY -> {
                    // Mickey head & ears silhouette
                    drawCircle(baseColor, radius = sW * 0.32f, center = Offset(0f, sH * 0.1f))
                    drawCircle(baseColor, radius = sW * 0.2f, center = Offset(-sW * 0.36f, -sH * 0.22f))
                    drawCircle(baseColor, radius = sW * 0.2f, center = Offset(sW * 0.36f, -sH * 0.22f))
                    // Face cutout & snout
                    val snout = Path().apply {
                        moveTo(-sW * 0.2f, sH * 0.15f)
                        cubicTo(-sW * 0.2f, sH * 0.35f, sW * 0.2f, sH * 0.35f, sW * 0.2f, sH * 0.15f)
                    }
                    drawPath(snout, color = Color.White)
                    drawCircle(baseColor, radius = sW * 0.08f, center = Offset(0f, sH * 0.18f)) // Nose
                }

                StencilPathType.CARTOON_POOH -> {
                    // Pooh rounded head & tiny round ears
                    drawCircle(secColor, radius = sW * 0.35f, center = Offset(0f, sH * 0.05f))
                    drawCircle(secColor, radius = sW * 0.14f, center = Offset(-sW * 0.32f, -sH * 0.25f))
                    drawCircle(secColor, radius = sW * 0.14f, center = Offset(sW * 0.32f, -sH * 0.25f))
                    drawCircle(baseColor, radius = sW * 0.35f, center = Offset(0f, sH * 0.05f), style = Stroke(strokeWidth))
                    // Pooh black nose and smiling eyes
                    drawCircle(baseColor, radius = sW * 0.07f, center = Offset(0f, sH * 0.08f))
                    drawCircle(baseColor, radius = sW * 0.04f, center = Offset(-sW * 0.15f, -sH * 0.02f))
                    drawCircle(baseColor, radius = sW * 0.04f, center = Offset(sW * 0.15f, -sH * 0.02f))
                    // Honey pot drips
                    drawLine(secColor, Offset(-sW * 0.1f, sH * 0.45f), Offset(sW * 0.1f, sH * 0.45f), strokeWidth = strokeWidth * 2f)
                }

                StencilPathType.CARTOON_SIMBA -> {
                    // Simba cub head with fluffy ear tufts
                    val simbaHead = Path().apply {
                        moveTo(-sW * 0.35f, -sH * 0.15f)
                        cubicTo(-sW * 0.45f, sH * 0.2f, sW * 0.45f, sH * 0.2f, sW * 0.35f, -sH * 0.15f)
                        cubicTo(sW * 0.2f, -sH * 0.35f, -sW * 0.2f, -sH * 0.35f, -sW * 0.35f, -sH * 0.15f)
                    }
                    drawPath(simbaHead, color = secColor)
                    drawPath(simbaHead, color = baseColor, style = Stroke(strokeWidth))
                    // Fluffy ears
                    drawCircle(baseColor, radius = sW * 0.14f, center = Offset(-sW * 0.35f, -sH * 0.22f), style = Stroke(strokeWidth))
                    drawCircle(baseColor, radius = sW * 0.14f, center = Offset(sW * 0.35f, -sH * 0.22f), style = Stroke(strokeWidth))
                    // Big cub eyes
                    drawCircle(baseColor, radius = sW * 0.06f, center = Offset(-sW * 0.12f, -sH * 0.05f))
                    drawCircle(baseColor, radius = sW * 0.06f, center = Offset(sW * 0.12f, -sH * 0.05f))
                    // Pink nose
                    drawCircle(Color(0xFFE91E63), radius = sW * 0.05f, center = Offset(0f, sH * 0.08f))
                }

                StencilPathType.CARTOON_STITCH -> {
                    // Giant alien ears
                    val leftEar = Path().apply {
                        moveTo(-sW * 0.2f, -sH * 0.15f)
                        cubicTo(-sW * 0.85f, -sH * 0.45f, -sW * 0.75f, 0.05f, -sW * 0.25f, sH * 0.05f)
                    }
                    drawPath(leftEar, color = baseColor, style = Stroke(strokeWidth * 1.5f))
                    val rightEar = Path().apply {
                        moveTo(sW * 0.2f, -sH * 0.15f)
                        cubicTo(sW * 0.85f, -sH * 0.45f, sW * 0.75f, 0.05f, sW * 0.25f, sH * 0.05f)
                    }
                    drawPath(rightEar, color = baseColor, style = Stroke(strokeWidth * 1.5f))
                    // Round face & big nose
                    drawCircle(baseColor, radius = sW * 0.32f, center = Offset(0f, sH * 0.15f), style = Stroke(strokeWidth))
                    drawCircle(baseColor, radius = sW * 0.12f, center = Offset(0f, sH * 0.12f)) // Wide flat nose
                    drawCircle(baseColor, radius = sW * 0.07f, center = Offset(-sW * 0.18f, sH * 0.05f))
                    drawCircle(baseColor, radius = sW * 0.07f, center = Offset(sW * 0.18f, sH * 0.05f))
                }

                StencilPathType.CARTOON_PIKACHU -> {
                    // Long pointed ears with black tips
                    val earL = Path().apply {
                        moveTo(-sW * 0.15f, -sH * 0.25f)
                        lineTo(-sW * 0.45f, -sH * 0.85f)
                        lineTo(-sW * 0.32f, -sH * 0.2f)
                    }
                    drawPath(earL, color = baseColor, style = Stroke(strokeWidth))
                    // Black ear tip
                    val tipL = Path().apply {
                        moveTo(-sW * 0.38f, -sH * 0.7f)
                        lineTo(-sW * 0.45f, -sH * 0.85f)
                        lineTo(-sW * 0.32f, -sH * 0.62f)
                        close()
                    }
                    drawPath(tipL, color = baseColor)

                    val earR = Path().apply {
                        moveTo(sW * 0.15f, -sH * 0.25f)
                        lineTo(sW * 0.45f, -sH * 0.85f)
                        lineTo(sW * 0.32f, -sH * 0.2f)
                    }
                    drawPath(earR, color = baseColor, style = Stroke(strokeWidth))
                    val tipR = Path().apply {
                        moveTo(sW * 0.38f, -sH * 0.7f)
                        lineTo(sW * 0.45f, -sH * 0.85f)
                        lineTo(sW * 0.32f, -sH * 0.62f)
                        close()
                    }
                    drawPath(tipR, color = baseColor)

                    // Round chubby face & red cheeks
                    drawCircle(baseColor, radius = sW * 0.3f, center = Offset(0f, sH * 0.1f), style = Stroke(strokeWidth))
                    drawCircle(Color(0xFFE53935), radius = sW * 0.08f, center = Offset(-sW * 0.22f, sH * 0.18f)) // Cheek
                    drawCircle(Color(0xFFE53935), radius = sW * 0.08f, center = Offset(sW * 0.22f, sH * 0.18f))  // Cheek
                    drawCircle(baseColor, radius = sW * 0.06f, center = Offset(-sW * 0.12f, sH * 0.05f))
                    drawCircle(baseColor, radius = sW * 0.06f, center = Offset(sW * 0.12f, sH * 0.05f))
                    drawCircle(Color.White, radius = sW * 0.02f, center = Offset(-sW * 0.13f, sH * 0.03f))
                    drawCircle(Color.White, radius = sW * 0.02f, center = Offset(sW * 0.11f, sH * 0.03f))
                }

                StencilPathType.CARTOON_GENGAR -> {
                    // Spiky ghost ears
                    val head = Path().apply {
                        moveTo(-sW * 0.5f, -sH * 0.3f)
                        lineTo(-sW * 0.25f, -sH * 0.15f)
                        lineTo(0f, -sH * 0.35f)
                        lineTo(sW * 0.25f, -sH * 0.15f)
                        lineTo(sW * 0.5f, -sH * 0.3f)
                        cubicTo(sW * 0.6f, sH * 0.4f, -sW * 0.6f, sH * 0.4f, -sW * 0.5f, -sH * 0.3f)
                    }
                    drawPath(head, color = baseColor, style = Stroke(strokeWidth * 1.5f))
                    // Red sinister eyes
                    val eyeL = Path().apply {
                        moveTo(-sW * 0.35f, -sH * 0.05f)
                        lineTo(-sW * 0.1f, -sH * 0.05f)
                        lineTo(-sW * 0.25f, sH * 0.08f)
                        close()
                    }
                    drawPath(eyeL, color = Color(0xFFD32F2F))
                    val eyeR = Path().apply {
                        moveTo(sW * 0.35f, -sH * 0.05f)
                        lineTo(sW * 0.1f, -sH * 0.05f)
                        lineTo(sW * 0.25f, sH * 0.08f)
                        close()
                    }
                    drawPath(eyeR, color = Color(0xFFD32F2F))
                    // Huge toothy grin with grid teeth
                    val grin = Path().apply {
                        moveTo(-sW * 0.45f, sH * 0.15f)
                        cubicTo(-sW * 0.1f, sH * 0.45f, sW * 0.1f, sH * 0.45f, sW * 0.45f, sH * 0.15f)
                        cubicTo(sW * 0.1f, sH * 0.28f, -sW * 0.1f, sH * 0.28f, -sW * 0.45f, sH * 0.15f)
                    }
                    drawPath(grin, color = baseColor)
                }

                StencilPathType.CARTOON_KUROMI -> {
                    // Jester jingle hat with skull center
                    val jesterHat = Path().apply {
                        moveTo(-sW * 0.55f, -sH * 0.7f)
                        lineTo(-sW * 0.25f, -sH * 0.25f)
                        lineTo(0f, -sH * 0.6f)
                        lineTo(sW * 0.25f, -sH * 0.25f)
                        lineTo(sW * 0.55f, -sH * 0.7f)
                        cubicTo(sW * 0.5f, sH * 0.25f, -sW * 0.5f, sH * 0.25f, -sW * 0.55f, -sH * 0.7f)
                    }
                    drawPath(jesterHat, color = baseColor)
                    // Pink skull icon in center of hat
                    drawCircle(Color(0xFFFF80AB), radius = sW * 0.12f, center = Offset(0f, -sH * 0.3f))
                    // Cheeky wink eye
                    drawCircle(Color.White, radius = sW * 0.08f, center = Offset(-sW * 0.18f, 0f))
                    drawCircle(baseColor, radius = sW * 0.04f, center = Offset(-sW * 0.18f, 0f))
                    drawLine(Color.White, Offset(sW * 0.1f, 0f), Offset(sW * 0.26f, -sH * 0.05f), strokeWidth = strokeWidth * 1.5f)
                }

                StencilPathType.CARTOON_HELLO_KITTY -> {
                    // Kitty round face
                    drawCircle(Color.White, radius = sW * 0.36f, center = Offset(0f, 0f))
                    drawCircle(baseColor, radius = sW * 0.36f, center = Offset(0f, 0f), style = Stroke(strokeWidth))
                    // Kitty pointed ears
                    val earL = Path().apply {
                        moveTo(-sW * 0.32f, -sH * 0.2f)
                        lineTo(-sW * 0.38f, -sH * 0.5f)
                        lineTo(-sW * 0.15f, -sH * 0.32f)
                    }
                    drawPath(earL, color = baseColor, style = Stroke(strokeWidth))
                    val earR = Path().apply {
                        moveTo(sW * 0.32f, -sH * 0.2f)
                        lineTo(sW * 0.38f, -sH * 0.5f)
                        lineTo(sW * 0.15f, -sH * 0.32f)
                    }
                    drawPath(earR, color = baseColor, style = Stroke(strokeWidth))
                    // Red iconic ribbon bow on right ear
                    drawCircle(Color(0xFFE91E63), radius = sW * 0.08f, center = Offset(sW * 0.28f, -sH * 0.32f))
                    drawCircle(Color(0xFFE91E63), radius = sW * 0.06f, center = Offset(sW * 0.18f, -sH * 0.35f))
                    drawCircle(Color(0xFFE91E63), radius = sW * 0.06f, center = Offset(sW * 0.38f, -sH * 0.35f))
                    // Eyes & yellow nose
                    drawCircle(baseColor, radius = sW * 0.04f, center = Offset(-sW * 0.15f, -sH * 0.02f))
                    drawCircle(baseColor, radius = sW * 0.04f, center = Offset(sW * 0.15f, -sH * 0.02f))
                    drawCircle(Color(0xFFFFEB3B), radius = sW * 0.04f, center = Offset(0f, sH * 0.05f))
                    // Whiskers
                    drawLine(baseColor, Offset(-sW * 0.25f, sH * 0.02f), Offset(-sW * 0.45f, sH * 0.02f), strokeWidth = strokeWidth * 0.8f)
                    drawLine(baseColor, Offset(sW * 0.25f, sH * 0.02f), Offset(sW * 0.45f, sH * 0.02f), strokeWidth = strokeWidth * 0.8f)
                }

                StencilPathType.CARTOON_SPONGEBOB -> {
                    // Wavy sponge outline
                    val sponge = Path().apply {
                        moveTo(-sW * 0.35f, -sH * 0.45f)
                        cubicTo(-sW * 0.4f, 0f, -sW * 0.35f, sH * 0.35f, -sW * 0.35f, sH * 0.45f)
                        lineTo(sW * 0.35f, sH * 0.45f)
                        cubicTo(sW * 0.35f, sH * 0.35f, sW * 0.4f, 0f, sW * 0.35f, -sH * 0.45f)
                        close()
                    }
                    drawPath(sponge, color = baseColor, style = Stroke(strokeWidth))
                    // Big round blue eyes with 3 eyelashes
                    drawCircle(Color.White, radius = sW * 0.15f, center = Offset(-sW * 0.15f, -sH * 0.15f))
                    drawCircle(baseColor, radius = sW * 0.15f, center = Offset(-sW * 0.15f, -sH * 0.15f), style = Stroke(strokeWidth))
                    drawCircle(Color(0xFF29B6F6), radius = sW * 0.08f, center = Offset(-sW * 0.15f, -sH * 0.15f))
                    drawCircle(Color.White, radius = sW * 0.15f, center = Offset(sW * 0.15f, -sH * 0.15f))
                    drawCircle(baseColor, radius = sW * 0.15f, center = Offset(sW * 0.15f, -sH * 0.15f), style = Stroke(strokeWidth))
                    drawCircle(Color(0xFF29B6F6), radius = sW * 0.08f, center = Offset(sW * 0.15f, -sH * 0.15f))
                    // Two buck teeth & freckles
                    val teeth = Path().apply {
                        moveTo(-sW * 0.1f, sH * 0.2f)
                        lineTo(-sW * 0.1f, sH * 0.32f)
                        lineTo(0f, sH * 0.32f)
                        lineTo(0f, sH * 0.2f)
                        lineTo(sW * 0.1f, sH * 0.2f)
                        lineTo(sW * 0.1f, sH * 0.32f)
                    }
                    drawPath(teeth, color = baseColor, style = Stroke(strokeWidth))
                }

                StencilPathType.CARTOON_SAILOR_CHIBI -> {
                    // Chibi Sailor Moon hair buns and moon tiara
                    drawCircle(secColor, radius = sW * 0.16f, center = Offset(-sW * 0.38f, -sH * 0.35f))
                    drawCircle(secColor, radius = sW * 0.16f, center = Offset(sW * 0.38f, -sH * 0.35f))
                    drawCircle(baseColor, radius = sW * 0.16f, center = Offset(-sW * 0.38f, -sH * 0.35f), style = Stroke(strokeWidth))
                    drawCircle(baseColor, radius = sW * 0.16f, center = Offset(sW * 0.38f, -sH * 0.35f), style = Stroke(strokeWidth))
                    // Head
                    drawCircle(baseColor, radius = sW * 0.32f, center = Offset(0f, 0f), style = Stroke(strokeWidth))
                    // Gold tiara & red gem
                    drawLine(secColor, Offset(-sW * 0.28f, -sH * 0.08f), Offset(sW * 0.28f, -sH * 0.08f), strokeWidth = strokeWidth * 1.5f)
                    drawCircle(Color(0xFFE91E63), radius = strokeWidth * 1.5f, center = Offset(0f, -sH * 0.08f))
                    // Big cute eyes
                    drawCircle(baseColor, radius = sW * 0.07f, center = Offset(-sW * 0.14f, sH * 0.05f))
                    drawCircle(baseColor, radius = sW * 0.07f, center = Offset(sW * 0.14f, sH * 0.05f))
                    drawCircle(Color.White, radius = sW * 0.025f, center = Offset(-sW * 0.15f, sH * 0.03f))
                    drawCircle(Color.White, radius = sW * 0.025f, center = Offset(sW * 0.13f, sH * 0.03f))
                }

                // ================= 3. HALLOWEEN & SPOOKY (PHOTOS #2, #5) =================
                StencilPathType.HALLOWEEN_PUMPKIN -> {
                    // Ribbed Jack O'Lantern
                    val pumpkin = Path().apply {
                        moveTo(0f, -sH * 0.4f)
                        cubicTo(-sW * 0.7f, -sH * 0.35f, -sW * 0.7f, sH * 0.45f, 0f, sH * 0.5f)
                        cubicTo(sW * 0.7f, sH * 0.45f, sW * 0.7f, -sH * 0.35f, 0f, -sH * 0.4f)
                    }
                    drawPath(pumpkin, color = secColor)
                    drawPath(pumpkin, color = baseColor, style = Stroke(strokeWidth * 1.5f))
                    // Triangle carved eyes & jagged mouth
                    val eyeL = Path().apply {
                        moveTo(-sW * 0.35f, -sH * 0.1f)
                        lineTo(-sW * 0.15f, -sH * 0.1f)
                        lineTo(-sW * 0.25f, -sH * 0.25f)
                        close()
                    }
                    drawPath(eyeL, color = baseColor)
                    val eyeR = Path().apply {
                        moveTo(sW * 0.35f, -sH * 0.1f)
                        lineTo(sW * 0.15f, -sH * 0.1f)
                        lineTo(sW * 0.25f, -sH * 0.25f)
                        close()
                    }
                    drawPath(eyeR, color = baseColor)
                    // Jagged smile
                    val mouth = Path().apply {
                        moveTo(-sW * 0.4f, sH * 0.15f)
                        lineTo(-sW * 0.25f, sH * 0.28f)
                        lineTo(-sW * 0.1f, sH * 0.15f)
                        lineTo(0f, sH * 0.28f)
                        lineTo(sW * 0.1f, sH * 0.15f)
                        lineTo(sW * 0.25f, sH * 0.28f)
                        lineTo(sW * 0.4f, sH * 0.15f)
                    }
                    drawPath(mouth, color = baseColor, style = Stroke(strokeWidth * 2f, cap = StrokeCap.Round, join = StrokeJoin.Round))
                }

                StencilPathType.HALLOWEEN_GHOST -> {
                    // Floating ghost silhouette with wavy bottom skirt
                    val ghost = Path().apply {
                        moveTo(0f, -sH * 0.6f)
                        cubicTo(-sW * 0.6f, -sH * 0.5f, -sW * 0.65f, sH * 0.3f, -sW * 0.5f, sH * 0.6f)
                        // Wavy bottom skirt
                        cubicTo(-sW * 0.3f, sH * 0.45f, -sW * 0.1f, sH * 0.65f, 0f, sH * 0.5f)
                        cubicTo(sW * 0.1f, sH * 0.65f, sW * 0.3f, sH * 0.45f, sW * 0.5f, sH * 0.6f)
                        cubicTo(sW * 0.65f, sH * 0.3f, sW * 0.6f, -sH * 0.5f, 0f, -sH * 0.6f)
                        close()
                    }
                    drawPath(ghost, color = Color.White)
                    drawPath(ghost, color = baseColor, style = Stroke(strokeWidth * 1.5f))
                    // Surprised hollow eyes & mouth
                    drawCircle(baseColor, radius = sW * 0.08f, center = Offset(-sW * 0.18f, -sH * 0.1f))
                    drawCircle(baseColor, radius = sW * 0.08f, center = Offset(sW * 0.18f, -sH * 0.1f))
                    val screamMouth = Path().apply {
                        moveTo(0f, sH * 0.05f)
                        cubicTo(-sW * 0.08f, sH * 0.12f, -sW * 0.08f, sH * 0.25f, 0f, sH * 0.3f)
                        cubicTo(sW * 0.08f, sH * 0.25f, sW * 0.08f, sH * 0.12f, 0f, sH * 0.05f)
                    }
                    drawPath(screamMouth, color = baseColor)
                }

                StencilPathType.HALLOWEEN_BAT_STARS -> {
                    // Flying bats
                    val bat1 = Path().apply {
                        moveTo(0f, -sH * 0.2f)
                        cubicTo(-sW * 0.2f, -sH * 0.4f, -sW * 0.7f, -sH * 0.35f, -sW * 0.7f, -sH * 0.1f)
                        cubicTo(-sW * 0.4f, -sH * 0.15f, -sW * 0.2f, 0f, 0f, 0f)
                        cubicTo(sW * 0.2f, 0f, sW * 0.4f, -sH * 0.15f, sW * 0.7f, -sH * 0.1f)
                        cubicTo(sW * 0.7f, -sH * 0.35f, sW * 0.2f, -sH * 0.4f, 0f, -sH * 0.2f)
                        close()
                    }
                    drawPath(bat1, color = baseColor)
                    // Smaller bat
                    drawStar(this, Offset(-sW * 0.4f, sH * 0.3f), strokeWidth * 2f, secColor)
                    drawStar(this, Offset(sW * 0.45f, -sH * 0.5f), strokeWidth * 3f, secColor)
                    drawStar(this, Offset(sW * 0.3f, sH * 0.4f), strokeWidth * 2.5f, secColor)
                }

                StencilPathType.HALLOWEEN_SPIDER_WEB -> {
                    // Spider web radiating from nail corner
                    val origin = Offset(-sW * 0.8f, -sH * 0.8f)
                    val r1 = sW * 0.5f
                    val r2 = sW * 0.9f
                    val r3 = sW * 1.3f
                    for (ang in 0..4) {
                        val rad = Math.toRadians((ang * 22).toDouble())
                        drawLine(baseColor, origin, Offset((origin.x + cos(rad) * r3).toFloat(), (origin.y + sin(rad) * r3).toFloat()), strokeWidth = strokeWidth * 0.9f)
                    }
                    // Hanging thread with spider
                    drawLine(baseColor, Offset(sW * 0.2f, -sH * 0.4f), Offset(sW * 0.2f, sH * 0.2f), strokeWidth = strokeWidth * 0.8f)
                    drawCircle(baseColor, radius = sW * 0.12f, center = Offset(sW * 0.2f, sH * 0.25f)) // Spider body
                    drawCircle(baseColor, radius = sW * 0.07f, center = Offset(sW * 0.2f, sH * 0.15f)) // Head
                }

                StencilPathType.HALLOWEEN_BLACK_CAT -> {
                    // Black cat sitting on curved base
                    val catBody = Path().apply {
                        moveTo(0f, sH * 0.5f)
                        cubicTo(-sW * 0.35f, sH * 0.45f, -sW * 0.35f, sH * 0.1f, -sW * 0.2f, -sH * 0.05f)
                        // Head & ears
                        lineTo(-sW * 0.25f, -sH * 0.35f)
                        lineTo(-sW * 0.08f, -sH * 0.2f)
                        lineTo(sW * 0.08f, -sH * 0.2f)
                        lineTo(sW * 0.25f, -sH * 0.35f)
                        lineTo(sW * 0.2f, -sH * 0.05f)
                        cubicTo(sW * 0.35f, sH * 0.1f, sW * 0.35f, sH * 0.45f, 0f, sH * 0.5f)
                        close()
                    }
                    drawPath(catBody, color = baseColor)
                    // Long curly tail
                    val tail = Path().apply {
                        moveTo(sW * 0.2f, sH * 0.35f)
                        cubicTo(sW * 0.6f, sH * 0.2f, sW * 0.6f, -sH * 0.1f, sW * 0.45f, -sH * 0.15f)
                    }
                    drawPath(tail, color = baseColor, style = Stroke(strokeWidth * 2f, cap = StrokeCap.Round))
                }

                StencilPathType.HALLOWEEN_VAMPIRE_LIPS -> {
                    // Red lips with white fangs & blood drip
                    val lips = Path().apply {
                        moveTo(-sW * 0.65f, 0f)
                        cubicTo(-sW * 0.25f, -sH * 0.2f, 0f, -sH * 0.1f, 0f, -sH * 0.15f)
                        cubicTo(0f, -sH * 0.1f, sW * 0.25f, -sH * 0.2f, sW * 0.65f, 0f)
                        cubicTo(sW * 0.35f, sH * 0.3f, -sW * 0.35f, sH * 0.3f, -sW * 0.65f, 0f)
                        close()
                    }
                    drawPath(lips, color = Color(0xFFC62828))
                    drawPath(lips, color = baseColor, style = Stroke(strokeWidth))
                    // Sharp white fangs
                    val fangL = Path().apply {
                        moveTo(-sW * 0.28f, -sH * 0.05f)
                        lineTo(-sW * 0.18f, sH * 0.22f)
                        lineTo(-sW * 0.12f, -sH * 0.05f)
                        close()
                    }
                    drawPath(fangL, color = Color.White)
                    val fangR = Path().apply {
                        moveTo(sW * 0.12f, -sH * 0.05f)
                        lineTo(sW * 0.18f, sH * 0.22f)
                        lineTo(sW * 0.28f, -sH * 0.05f)
                        close()
                    }
                    drawPath(fangR, color = Color.White)
                    // Blood drop
                    drawCircle(Color(0xFFB71C1C), radius = strokeWidth * 1.5f, center = Offset(sW * 0.18f, sH * 0.38f))
                }

                StencilPathType.HALLOWEEN_WITCH_HAT -> {
                    // Pointy witch hat with buckle
                    val hat = Path().apply {
                        moveTo(-sW * 0.75f, sH * 0.1f)
                        lineTo(sW * 0.75f, sH * 0.1f)
                        lineTo(sW * 0.35f, -sH * 0.1f)
                        cubicTo(sW * 0.2f, -sH * 0.4f, sW * 0.4f, -sH * 0.7f, 0f, -sH * 0.85f)
                        cubicTo(-sW * 0.15f, -sH * 0.6f, -sW * 0.35f, -sH * 0.2f, -sW * 0.35f, -sH * 0.1f)
                        close()
                    }
                    drawPath(hat, color = baseColor)
                    // Gold buckle
                    drawCircle(secColor, radius = strokeWidth * 2f, center = Offset(0f, 0f))
                }

                StencilPathType.HALLOWEEN_SKULL_COFFIN -> {
                    // Hexagonal coffin
                    val coffin = Path().apply {
                        moveTo(0f, -sH * 0.75f)
                        lineTo(sW * 0.45f, -sH * 0.35f)
                        lineTo(sW * 0.35f, sH * 0.75f)
                        lineTo(-sW * 0.35f, sH * 0.75f)
                        lineTo(-sW * 0.45f, -sH * 0.35f)
                        close()
                    }
                    drawPath(coffin, color = baseColor, style = Stroke(strokeWidth * 1.6f))
                    // Cross & skull in coffin
                    drawLine(secColor, Offset(0f, -sH * 0.4f), Offset(0f, sH * 0.35f), strokeWidth = strokeWidth * 1.5f)
                    drawLine(secColor, Offset(-sW * 0.22f, -sH * 0.15f), Offset(sW * 0.22f, -sH * 0.15f), strokeWidth = strokeWidth * 1.5f)
                }

                // ================= 4. FILIGREE, BUTTERFLIES & BOWS (PHOTOS #1, #5) =================
                StencilPathType.FILIGREE_SWIRL_ELEGANT -> {
                    // Russian / Baroque royal swirl flourish
                    val swirl1 = Path().apply {
                        moveTo(-sW * 0.6f, -sH * 0.5f)
                        cubicTo(0f, -sH * 0.7f, sW * 0.7f, -sH * 0.2f, 0f, 0f)
                        cubicTo(-sW * 0.6f, sH * 0.2f, sW * 0.2f, sH * 0.6f, sW * 0.5f, sH * 0.7f)
                    }
                    drawPath(swirl1, color = baseColor, style = Stroke(strokeWidth * 1.8f, cap = StrokeCap.Round))
                    // Filigree droplet leaves along swirl
                    drawCircle(secColor, radius = strokeWidth * 2.2f, center = Offset(-sW * 0.35f, -sH * 0.5f))
                    drawCircle(secColor, radius = strokeWidth * 2.2f, center = Offset(sW * 0.4f, -sH * 0.15f))
                    drawCircle(secColor, radius = strokeWidth * 1.8f, center = Offset(-sW * 0.25f, sH * 0.25f))
                    drawCircle(secColor, radius = strokeWidth * 2.4f, center = Offset(sW * 0.35f, sH * 0.55f))
                }

                StencilPathType.FILIGREE_BOTANICAL -> {
                    val botanical = Path().apply {
                        moveTo(-sW * 0.5f, sH * 0.6f)
                        cubicTo(-sW * 0.2f, sH * 0.1f, sW * 0.5f, 0f, 0f, -sH * 0.6f)
                    }
                    drawPath(botanical, color = baseColor, style = Stroke(strokeWidth * 1.5f, cap = StrokeCap.Round))
                    drawLeaf(this, Offset(-sW * 0.25f, sH * 0.3f), angle = -45f, size = sW * 0.3f, color = secColor)
                    drawLeaf(this, Offset(sW * 0.2f, -sH * 0.1f), angle = 45f, size = sW * 0.35f, color = baseColor)
                    drawLeaf(this, Offset(-sW * 0.1f, -sH * 0.4f), angle = -30f, size = sW * 0.25f, color = secColor)
                }

                StencilPathType.BUTTERFLY_HALF_TIP -> {
                    // Half butterfly wing positioned on lateral sidewall (from photo #5)
                    val halfWing = Path().apply {
                        moveTo(-sW * 0.85f, -sH * 0.45f)
                        cubicTo(-sW * 0.2f, -sH * 0.6f, sW * 0.1f, -sH * 0.1f, -sW * 0.85f, 0.05f)
                        cubicTo(-sW * 0.1f, sH * 0.15f, -sW * 0.3f, sH * 0.55f, -sW * 0.85f, sH * 0.45f)
                    }
                    drawPath(halfWing, color = baseColor, style = Stroke(strokeWidth * 1.8f, cap = StrokeCap.Round))
                    // Inner wing veins
                    drawLine(baseColor, Offset(-sW * 0.85f, -sH * 0.2f), Offset(-sW * 0.15f, -sH * 0.35f), strokeWidth = strokeWidth * 1.1f)
                    drawLine(baseColor, Offset(-sW * 0.85f, -sH * 0.1f), Offset(-sW * 0.05f, -sH * 0.15f), strokeWidth = strokeWidth * 1.1f)
                    drawLine(baseColor, Offset(-sW * 0.85f, sH * 0.2f), Offset(-sW * 0.2f, sH * 0.3f), strokeWidth = strokeWidth * 1.1f)
                    // Edge white dots
                    drawCircle(Color.White, radius = strokeWidth * 1.2f, center = Offset(-sW * 0.15f, -sH * 0.35f))
                    drawCircle(Color.White, radius = strokeWidth * 1.2f, center = Offset(-sW * 0.05f, -sH * 0.15f))
                }

                StencilPathType.BUTTERFLY_DUAL_WINGS -> {
                    val butterfly = Path().apply {
                        // Left top wing
                        moveTo(0f, -sH * 0.1f)
                        cubicTo(-sW * 0.6f, -sH * 0.5f, -sW * 0.8f, -sH * 0.1f, -sW * 0.4f, 0f)
                        // Left bottom wing
                        cubicTo(-sW * 0.7f, sH * 0.3f, -sW * 0.4f, sH * 0.5f, 0f, sH * 0.2f)
                        // Right bottom wing
                        cubicTo(sW * 0.4f, sH * 0.5f, sW * 0.7f, sH * 0.3f, sW * 0.4f, 0f)
                        // Right top wing
                        cubicTo(sW * 0.8f, -sH * 0.1f, sW * 0.6f, -sH * 0.5f, 0f, -sH * 0.1f)
                        close()
                    }
                    drawPath(butterfly, color = baseColor, style = Stroke(strokeWidth * 1.5f))
                    drawLine(baseColor, Offset(0f, -sH * 0.25f), Offset(0f, sH * 0.35f), strokeWidth = strokeWidth * 1.8f) // Body
                }

                StencilPathType.COQUETTE_BOW -> {
                    // Delicate ribbon bow with long flowing tails (from photo #5)
                    val bowCenter = Offset(0f, sH * 0.2f)
                    // Left loop
                    val loopL = Path().apply {
                        moveTo(bowCenter.x, bowCenter.y)
                        cubicTo(-sW * 0.5f, bowCenter.y - sH * 0.15f, -sW * 0.5f, bowCenter.y + sH * 0.15f, bowCenter.x, bowCenter.y)
                    }
                    drawPath(loopL, color = baseColor, style = Stroke(strokeWidth * 1.8f))
                    // Right loop
                    val loopR = Path().apply {
                        moveTo(bowCenter.x, bowCenter.y)
                        cubicTo(sW * 0.5f, bowCenter.y - sH * 0.15f, sW * 0.5f, bowCenter.y + sH * 0.15f, bowCenter.x, bowCenter.y)
                    }
                    drawPath(loopR, color = baseColor, style = Stroke(strokeWidth * 1.8f))
                    // Knot
                    drawCircle(baseColor, radius = strokeWidth * 2f, center = bowCenter)
                    // Flowing tails reaching top or bottom
                    val tailL = Path().apply {
                        moveTo(bowCenter.x - 4f, bowCenter.y)
                        cubicTo(-sW * 0.2f, -sH * 0.4f, -sW * 0.35f, -sH * 0.7f, -sW * 0.35f, -sH * 0.8f)
                    }
                    drawPath(tailL, color = baseColor, style = Stroke(strokeWidth * 1.8f, cap = StrokeCap.Round))
                    val tailR = Path().apply {
                        moveTo(bowCenter.x + 4f, bowCenter.y)
                        cubicTo(sW * 0.2f, -sH * 0.4f, sW * 0.35f, -sH * 0.7f, sW * 0.35f, -sH * 0.8f)
                    }
                    drawPath(tailR, color = baseColor, style = Stroke(strokeWidth * 1.8f, cap = StrokeCap.Round))
                }

                StencilPathType.FLOATING_DOUBLE_HEARTS -> {
                    // Double overlapping floating hearts (from photo #5)
                    val heart1 = Path().apply {
                        moveTo(sW * 0.15f, -sH * 0.25f)
                        cubicTo(-sW * 0.25f, -sH * 0.5f, -sW * 0.45f, -sH * 0.15f, sW * 0.15f, sH * 0.1f)
                        cubicTo(sW * 0.65f, -sH * 0.15f, sW * 0.45f, -sH * 0.5f, sW * 0.15f, -sH * 0.25f)
                    }
                    drawPath(heart1, color = baseColor, style = Stroke(strokeWidth * 2f, cap = StrokeCap.Round))
                    val heart2 = Path().apply {
                        moveTo(-sW * 0.15f, sH * 0.15f)
                        cubicTo(-sW * 0.55f, -sH * 0.05f, -sW * 0.65f, sH * 0.25f, -sW * 0.15f, sH * 0.45f)
                        cubicTo(sW * 0.3f, sH * 0.25f, sW * 0.15f, -sH * 0.05f, -sW * 0.15f, sH * 0.15f)
                    }
                    drawPath(heart2, color = secColor, style = Stroke(strokeWidth * 1.6f, cap = StrokeCap.Round))
                    // Vertical accent stroke
                    drawLine(baseColor, Offset(sW * 0.15f, -sH * 0.65f), Offset(sW * 0.15f, sH * 0.65f), strokeWidth = strokeWidth * 1.2f)
                }

                StencilPathType.CUSTOM_PHOTO_OVERLAY -> {
                    // Custom photo/stencil overlay placeholder
                    drawMangaFrame(this, sW * 0.9f, sH * 1.0f, baseColor, strokeWidth)
                    drawStar(this, Offset(0f, 0f), strokeWidth * 5f, secColor)
                }

                // ================= 5. CLASSIC ART & STENCILS =================
                StencilPathType.MINIMAL_LINES -> {
                    // Vertical refined lines with cross bars and accent dots
                    drawLine(baseColor, Offset(0f, -sH), Offset(0f, sH), strokeWidth = strokeWidth)
                    drawLine(baseColor, Offset(-sW * 0.5f, -sH * 0.2f), Offset(sW * 0.5f, -sH * 0.2f), strokeWidth = strokeWidth * 0.8f)
                    drawLine(secColor, Offset(-sW * 0.3f, sH * 0.3f), Offset(sW * 0.7f, sH * 0.3f), strokeWidth = strokeWidth * 1.2f)
                    drawCircle(baseColor, radius = strokeWidth * 1.6f, center = Offset(0f, -sH * 0.6f))
                    drawCircle(secColor, radius = strokeWidth * 2.2f, center = Offset(0f, -sH * 0.2f))
                    drawCircle(baseColor, radius = strokeWidth * 1.4f, center = Offset(0f, sH * 0.6f))
                }
                StencilPathType.MOON_ACCENT -> {
                    val moonPath = Path().apply {
                        moveTo(-sW * 0.6f, sH * 0.5f)
                        cubicTo(-sW * 0.2f, sH * 0.2f, sW * 0.2f, sH * 0.2f, sW * 0.6f, sH * 0.5f)
                        cubicTo(sW * 0.3f, sH * 0.35f, -sW * 0.3f, sH * 0.35f, -sW * 0.6f, sH * 0.5f)
                    }
                    drawPath(moonPath, color = secColor)
                    drawLine(baseColor, Offset(0f, -sH * 0.5f), Offset(0f, sH * 0.25f), strokeWidth = strokeWidth)
                    drawStar(this, Offset(0f, -sH * 0.55f), strokeWidth * 3f, secColor)
                }
                StencilPathType.ABSTRACT_FACE -> {
                    val facePath = Path().apply {
                        moveTo(-sW * 0.2f, -sH * 0.5f)
                        // Forehead to nose bridge
                        cubicTo(-sW * 0.1f, -sH * 0.4f, -sW * 0.05f, -sH * 0.2f, sW * 0.25f, -sH * 0.05f)
                        // Nose tip to lips
                        cubicTo(sW * 0.15f, 0f, 0f, 0.02f, sW * 0.1f, sH * 0.12f)
                        // Lips to chin
                        cubicTo(0f, sH * 0.18f, sW * 0.15f, sH * 0.25f, -sW * 0.05f, sH * 0.45f)
                        // Jawline
                        cubicTo(-sW * 0.3f, sH * 0.35f, -sW * 0.45f, sH * 0.1f, -sW * 0.35f, -sH * 0.1f)
                    }
                    drawPath(facePath, color = baseColor, style = Stroke(width = strokeWidth, cap = StrokeCap.Round, join = StrokeJoin.Round))
                    // Closed eye lash
                    val eyePath = Path().apply {
                        moveTo(-sW * 0.1f, -sH * 0.18f)
                        quadraticTo(sW * 0.05f, -sH * 0.15f, sW * 0.15f, -sH * 0.22f)
                    }
                    drawPath(eyePath, color = baseColor, style = Stroke(width = strokeWidth * 0.8f, cap = StrokeCap.Round))
                }
                StencilPathType.GEOMETRIC_DIAMOND -> {
                    val diamondPath = Path().apply {
                        moveTo(0f, -sH * 0.5f)
                        lineTo(sW * 0.6f, 0f)
                        lineTo(0f, sH * 0.5f)
                        lineTo(-sW * 0.6f, 0f)
                        close()
                    }
                    drawPath(diamondPath, color = baseColor, style = Stroke(width = strokeWidth))
                    val innerDiamond = Path().apply {
                        moveTo(0f, -sH * 0.25f)
                        lineTo(sW * 0.3f, 0f)
                        lineTo(0f, sH * 0.25f)
                        lineTo(-sW * 0.3f, 0f)
                        close()
                    }
                    drawPath(innerDiamond, color = secColor, style = Stroke(width = strokeWidth * 0.8f))
                    drawLine(baseColor, Offset(0f, -sH * 0.75f), Offset(0f, sH * 0.75f), strokeWidth = strokeWidth * 0.7f)
                    drawLine(baseColor, Offset(-sW * 0.85f, 0f), Offset(sW * 0.85f, 0f), strokeWidth = strokeWidth * 0.7f)
                }
                StencilPathType.GEOMETRIC_ABSTRACT -> {
                    drawLine(baseColor, Offset(-sW * 0.7f, -sH * 0.4f), Offset(sW * 0.7f, sH * 0.2f), strokeWidth = strokeWidth * 1.5f)
                    drawLine(secColor, Offset(-sW * 0.5f, -sH * 0.1f), Offset(sW * 0.5f, sH * 0.5f), strokeWidth = strokeWidth * 1.2f)
                    drawCircle(baseColor, radius = sW * 0.25f, center = Offset(sW * 0.2f, -sH * 0.25f), style = Stroke(width = strokeWidth))
                    val triangle = Path().apply {
                        moveTo(-sW * 0.4f, sH * 0.1f)
                        lineTo(-sW * 0.1f, sH * 0.45f)
                        lineTo(-sW * 0.6f, sH * 0.45f)
                        close()
                    }
                    drawPath(triangle, color = secColor)
                }
                StencilPathType.GEOMETRIC_GRID -> {
                    val step = sW * 0.3f
                    for (i in -2..2) {
                        drawLine(baseColor, Offset(i * step, -sH * 0.6f), Offset(i * step, sH * 0.6f), strokeWidth = strokeWidth * 0.7f)
                    }
                    for (j in -3..3) {
                        drawLine(baseColor, Offset(-sW * 0.7f, j * step), Offset(sW * 0.7f, j * step), strokeWidth = strokeWidth * 0.7f)
                    }
                    drawCircle(secColor, radius = strokeWidth * 2f, center = Offset(0f, 0f))
                    drawCircle(secColor, radius = strokeWidth * 1.5f, center = Offset(step, -step))
                }
                StencilPathType.FLORAL_BRANCH -> {
                    // Curved stem
                    val stem = Path().apply {
                        moveTo(-sW * 0.5f, sH * 0.6f)
                        cubicTo(-sW * 0.1f, sH * 0.2f, sW * 0.4f, -sH * 0.1f, 0f, -sH * 0.7f)
                    }
                    drawPath(stem, color = baseColor, style = Stroke(width = strokeWidth, cap = StrokeCap.Round))
                    // Delicate leaves
                    drawLeaf(this, Offset(-sW * 0.25f, sH * 0.35f), angle = -40f, size = sW * 0.28f, color = secColor)
                    drawLeaf(this, Offset(-sW * 0.05f, sH * 0.15f), angle = 45f, size = sW * 0.32f, color = baseColor)
                    drawLeaf(this, Offset(sW * 0.15f, -sH * 0.05f), angle = -30f, size = sW * 0.3f, color = secColor)
                    drawLeaf(this, Offset(sW * 0.2f, -sH * 0.3f), angle = 50f, size = sW * 0.25f, color = baseColor)
                    drawLeaf(this, Offset(0f, -sH * 0.7f), angle = -10f, size = sW * 0.22f, color = secColor)
                }
                StencilPathType.FLORAL_ROSE -> {
                    // Elegant rose swirls
                    val rose = Path().apply {
                        moveTo(0f, 0f)
                        cubicTo(sW * 0.15f, -sH * 0.1f, sW * 0.35f, 0f, sW * 0.25f, sH * 0.2f)
                        cubicTo(sW * 0.1f, sH * 0.35f, -sW * 0.2f, sH * 0.3f, -sW * 0.35f, sH * 0.1f)
                        cubicTo(-sW * 0.45f, -sH * 0.15f, -sW * 0.15f, -sH * 0.35f, sW * 0.15f, -sH * 0.35f)
                        cubicTo(sW * 0.45f, -sH * 0.3f, sW * 0.5f, sH * 0.1f, sW * 0.4f, sH * 0.35f)
                        cubicTo(sW * 0.25f, sH * 0.55f, -sW * 0.25f, sH * 0.55f, -sW * 0.5f, sH * 0.3f)
                    }
                    drawPath(rose, color = baseColor, style = Stroke(width = strokeWidth, cap = StrokeCap.Round))
                    drawLeaf(this, Offset(-sW * 0.45f, -sH * 0.3f), angle = -120f, size = sW * 0.3f, color = secColor)
                    drawLeaf(this, Offset(sW * 0.45f, sH * 0.3f), angle = 60f, size = sW * 0.3f, color = secColor)
                }
                StencilPathType.FLORAL_LEAVES -> {
                    drawLeaf(this, Offset(0f, -sH * 0.2f), angle = 0f, size = sW * 0.5f, color = baseColor)
                    drawLeaf(this, Offset(-sW * 0.3f, sH * 0.1f), angle = -45f, size = sW * 0.4f, color = secColor)
                    drawLeaf(this, Offset(sW * 0.3f, sH * 0.1f), angle = 45f, size = sW * 0.4f, color = secColor)
                }
                StencilPathType.FRENCH_CLASSIC -> {
                    val smile = Path().apply {
                        moveTo(-sW * 0.85f, -sH * 0.35f)
                        cubicTo(-sW * 0.4f, -sH * 0.15f, sW * 0.4f, -sH * 0.15f, sW * 0.85f, -sH * 0.35f)
                        lineTo(sW * 0.85f, -sH * 0.75f)
                        lineTo(-sW * 0.85f, -sH * 0.75f)
                        close()
                    }
                    drawPath(smile, color = baseColor)
                    // Smile boundary accent line
                    val boundary = Path().apply {
                        moveTo(-sW * 0.85f, -sH * 0.35f)
                        cubicTo(-sW * 0.4f, -sH * 0.15f, sW * 0.4f, -sH * 0.15f, sW * 0.85f, -sH * 0.35f)
                    }
                    drawPath(boundary, color = secColor, style = Stroke(width = strokeWidth * 0.8f))
                }
                StencilPathType.FRENCH_V_SHAPE -> {
                    val vFrench = Path().apply {
                        moveTo(-sW * 0.85f, -sH * 0.4f)
                        lineTo(0f, -sH * 0.1f)
                        lineTo(sW * 0.85f, -sH * 0.4f)
                        lineTo(sW * 0.85f, -sH * 0.75f)
                        lineTo(-sW * 0.85f, -sH * 0.75f)
                        close()
                    }
                    drawPath(vFrench, color = baseColor)
                    val vLine = Path().apply {
                        moveTo(-sW * 0.85f, -sH * 0.4f)
                        lineTo(0f, -sH * 0.1f)
                        lineTo(sW * 0.85f, -sH * 0.4f)
                    }
                    drawPath(vLine, color = secColor, style = Stroke(width = strokeWidth * 1.2f, cap = StrokeCap.Round, join = StrokeJoin.Miter))
                }
                StencilPathType.FRENCH_DOUBLE_WAVE -> {
                    val wave1 = Path().apply {
                        moveTo(-sW * 0.8f, -sH * 0.45f)
                        cubicTo(-sW * 0.3f, -sH * 0.15f, sW * 0.2f, -sH * 0.55f, sW * 0.8f, -sH * 0.25f)
                    }
                    drawPath(wave1, color = baseColor, style = Stroke(width = strokeWidth * 1.5f, cap = StrokeCap.Round))
                    val wave2 = Path().apply {
                        moveTo(-sW * 0.8f, -sH * 0.25f)
                        cubicTo(-sW * 0.2f, 0.05f, sW * 0.3f, -sH * 0.35f, sW * 0.8f, -sH * 0.05f)
                    }
                    drawPath(wave2, color = secColor, style = Stroke(width = strokeWidth * 1.2f, cap = StrokeCap.Round))
                }
                StencilPathType.MARBLE_VEINS -> {
                    val vein1 = Path().apply {
                        moveTo(-sW * 0.6f, sH * 0.5f)
                        cubicTo(-sW * 0.2f, sH * 0.3f, -sW * 0.4f, 0f, 0f, -sH * 0.2f)
                        cubicTo(sW * 0.3f, -sH * 0.35f, sW * 0.1f, -sH * 0.5f, sW * 0.5f, -sH * 0.7f)
                    }
                    drawPath(vein1, color = baseColor, style = Stroke(width = strokeWidth * 1.2f, cap = StrokeCap.Round))
                    val veinBranch = Path().apply {
                        moveTo(-sW * 0.15f, sH * 0.05f)
                        cubicTo(sW * 0.2f, sH * 0.15f, sW * 0.4f, sH * 0.35f, sW * 0.6f, sH * 0.45f)
                    }
                    drawPath(veinBranch, color = baseColor, style = Stroke(width = strokeWidth * 0.8f, cap = StrokeCap.Round))
                    // Gold leaf flecks along veins
                    drawStar(this, Offset(sW * 0.1f, -sH * 0.3f), strokeWidth * 2f, secColor)
                    drawCircle(secColor, radius = strokeWidth * 1.2f, center = Offset(-sW * 0.3f, sH * 0.25f))
                    drawCircle(secColor, radius = strokeWidth * 1.6f, center = Offset(sW * 0.35f, sH * 0.2f))
                }
                StencilPathType.FOIL_SPLASH -> {
                    val foilPoints = listOf(
                        Offset(-sW * 0.3f, -sH * 0.3f) to sW * 0.18f,
                        Offset(sW * 0.2f, -sH * 0.1f) to sW * 0.22f,
                        Offset(-sW * 0.1f, sH * 0.2f) to sW * 0.25f,
                        Offset(sW * 0.35f, sH * 0.35f) to sW * 0.15f,
                        Offset(0f, -sH * 0.5f) to sW * 0.12f
                    )
                    foilPoints.forEach { (pos, size) ->
                        val splash = Path().apply {
                            moveTo(pos.x - size, pos.y)
                            lineTo(pos.x - size * 0.3f, pos.y - size * 0.8f)
                            lineTo(pos.x + size * 0.4f, pos.y - size * 0.6f)
                            lineTo(pos.x + size, pos.y + size * 0.2f)
                            lineTo(pos.x + size * 0.2f, pos.y + size * 0.9f)
                            lineTo(pos.x - size * 0.6f, pos.y + size * 0.5f)
                            close()
                        }
                        drawPath(splash, color = secColor)
                    }
                }
                StencilPathType.CELESTIAL_STARS -> {
                    drawStar(this, Offset(0f, -sH * 0.3f), strokeWidth * 4.5f, secColor)
                    drawStar(this, Offset(-sW * 0.4f, sH * 0.1f), strokeWidth * 3f, baseColor)
                    drawStar(this, Offset(sW * 0.35f, sH * 0.25f), strokeWidth * 3.5f, secColor)
                    drawStar(this, Offset(sW * 0.25f, -sH * 0.5f), strokeWidth * 2.2f, baseColor)
                    // Constellation line
                    val constLine = Path().apply {
                        moveTo(-sW * 0.4f, sH * 0.1f)
                        lineTo(0f, -sH * 0.3f)
                        lineTo(sW * 0.35f, sH * 0.25f)
                    }
                    drawPath(constLine, color = secColor.copy(alpha = 0.4f), style = Stroke(width = strokeWidth * 0.5f, pathEffect = PathEffect.dashPathEffect(floatArrayOf(6f, 6f))))
                }
                StencilPathType.HEART_SWIRL -> {
                    val heart = Path().apply {
                        moveTo(0f, -sH * 0.1f)
                        cubicTo(-sW * 0.5f, -sH * 0.45f, -sW * 0.65f, 0f, 0f, sH * 0.4f)
                        cubicTo(sW * 0.65f, 0f, sW * 0.5f, -sH * 0.45f, 0f, -sH * 0.1f)
                    }
                    drawPath(heart, color = baseColor, style = Stroke(width = strokeWidth, cap = StrokeCap.Round))
                    drawStar(this, Offset(0f, -sH * 0.1f), strokeWidth * 2f, secColor)
                }
                StencilPathType.LEOPARD_PRINT -> {
                    val spots = listOf(
                        Offset(-sW * 0.35f, -sH * 0.35f),
                        Offset(sW * 0.25f, -sH * 0.25f),
                        Offset(-sW * 0.1f, 0f),
                        Offset(sW * 0.3f, sH * 0.2f),
                        Offset(-sW * 0.3f, sH * 0.35f),
                        Offset(0f, sH * 0.45f)
                    )
                    spots.forEach { spot ->
                        // Spot center
                        drawCircle(secColor, radius = strokeWidth * 2.2f, center = spot)
                        // Outer broken c-ring
                        val c1 = Path().apply {
                            moveTo(spot.x - strokeWidth * 3.5f, spot.y - strokeWidth * 2f)
                            cubicTo(spot.x - strokeWidth * 4f, spot.y + strokeWidth * 3.5f, spot.x + strokeWidth * 2f, spot.y + strokeWidth * 4f, spot.x + strokeWidth * 3.5f, spot.y + strokeWidth * 2f)
                        }
                        drawPath(c1, color = baseColor, style = Stroke(width = strokeWidth * 0.9f, cap = StrokeCap.Round))
                    }
                }
                StencilPathType.FLAME_ART -> {
                    val flame = Path().apply {
                        moveTo(-sW * 0.7f, -sH * 0.65f)
                        cubicTo(-sW * 0.6f, -sH * 0.3f, -sW * 0.45f, -sH * 0.1f, -sW * 0.35f, -sH * 0.4f)
                        cubicTo(-sW * 0.2f, -sH * 0.05f, -sW * 0.1f, 0.1f, 0f, -sH * 0.55f)
                        cubicTo(sW * 0.1f, 0.1f, sW * 0.2f, -sH * 0.05f, sW * 0.35f, -sH * 0.4f)
                        cubicTo(sW * 0.45f, -sH * 0.1f, sW * 0.6f, -sH * 0.3f, sW * 0.7f, -sH * 0.65f)
                        lineTo(sW * 0.7f, -sH * 0.75f)
                        lineTo(-sW * 0.7f, -sH * 0.75f)
                        close()
                    }
                    drawPath(flame, color = baseColor, style = Stroke(width = strokeWidth * 1.2f, cap = StrokeCap.Round))
                }
                StencilPathType.BUTTERFLY_WING -> {
                    val wing = Path().apply {
                        moveTo(0f, -sH * 0.5f)
                        cubicTo(sW * 0.7f, -sH * 0.6f, sW * 0.8f, -sH * 0.1f, sW * 0.4f, 0f)
                        cubicTo(sW * 0.75f, sH * 0.15f, sW * 0.6f, sH * 0.5f, 0f, sH * 0.3f)
                        close()
                    }
                    drawPath(wing, color = baseColor, style = Stroke(width = strokeWidth))
                    drawLine(secColor, Offset(0f, 0f), Offset(sW * 0.55f, -sH * 0.35f), strokeWidth = strokeWidth * 0.8f)
                    drawLine(secColor, Offset(0f, 0f), Offset(sW * 0.45f, sH * 0.25f), strokeWidth = strokeWidth * 0.8f)
                }
                StencilPathType.TIE_DYE_WAVE -> {
                    for (k in -2..2) {
                        val wave = Path().apply {
                            moveTo(-sW * 0.8f, k * sH * 0.25f)
                            cubicTo(-sW * 0.3f, (k - 0.4f) * sH * 0.25f, sW * 0.3f, (k + 0.4f) * sH * 0.25f, sW * 0.8f, k * sH * 0.25f)
                        }
                        val c = if (k % 2 == 0) baseColor else secColor
                        drawPath(wave, color = c, style = Stroke(width = strokeWidth * 1.3f, cap = StrokeCap.Round))
                    }
                }
            }
        }
    }

    private fun drawLeaf(drawScope: DrawScope, center: Offset, angle: Float, size: Float, color: Color) {
        drawScope.withTransform({
            translate(center.x, center.y)
            rotate(angle)
        }) {
            val leaf = Path().apply {
                moveTo(0f, 0f)
                cubicTo(size * 0.5f, -size * 0.4f, size * 0.8f, -size * 0.2f, size, 0f)
                cubicTo(size * 0.8f, size * 0.2f, size * 0.5f, size * 0.4f, 0f, 0f)
                close()
            }
            drawPath(leaf, color = color)
        }
    }

    private fun drawStar(drawScope: DrawScope, center: Offset, size: Float, color: Color) {
        val star = Path().apply {
            moveTo(center.x, center.y - size)
            quadraticTo(center.x, center.y, center.x + size, center.y)
            quadraticTo(center.x, center.y, center.x, center.y + size)
            quadraticTo(center.x, center.y, center.x - size, center.y)
            quadraticTo(center.x, center.y, center.x, center.y - size)
            close()
        }
        drawScope.drawPath(star, color = color)
    }

    fun drawCustomStrokes(drawScope: DrawScope, strokes: List<DrawingStroke>) {
        strokes.forEach { stroke ->
            if (stroke.points.size > 1) {
                val path = Path().apply {
                    moveTo(stroke.points[0].x, stroke.points[0].y)
                    for (i in 1 until stroke.points.size) {
                        lineTo(stroke.points[i].x, stroke.points[i].y)
                    }
                }
                drawScope.drawPath(
                    path,
                    color = Color(stroke.color),
                    style = Stroke(
                        width = stroke.strokeWidth,
                        cap = StrokeCap.Round,
                        join = StrokeJoin.Round
                    )
                )
            } else if (stroke.points.size == 1) {
                drawScope.drawCircle(
                    color = Color(stroke.color),
                    radius = stroke.strokeWidth / 2f,
                    center = stroke.points[0]
                )
            }
        }
    }

    fun drawNailGlossShine(drawScope: DrawScope, nailPath: Path, bounds: Rect) {
        // High-end salon specular light reflection
        val shinePath = Path().apply {
            moveTo(bounds.left + bounds.width * 0.25f, bounds.top + bounds.height * 0.15f)
            cubicTo(
                bounds.left + bounds.width * 0.22f, bounds.center.y,
                bounds.left + bounds.width * 0.28f, bounds.bottom - bounds.height * 0.2f,
                bounds.left + bounds.width * 0.32f, bounds.bottom - bounds.height * 0.15f
            )
        }
        drawScope.drawPath(
            shinePath,
            color = Color(0x66FFFFFF),
            style = Stroke(width = 5f, cap = StrokeCap.Round)
        )
    }
    fun drawMangaFrame(
        drawScope: DrawScope,
        width: Float,
        height: Float,
        color: Color,
        strokeWidth: Float
    ) {
        val rect = Rect(-width, -height, width, height)
        drawScope.drawRect(
            color = color,
            topLeft = Offset(rect.left, rect.top),
            size = Size(rect.width, rect.height),
            style = Stroke(width = strokeWidth * 1.5f)
        )
        // Inner double comic frame line
        val inset = strokeWidth * 2.5f
        drawScope.drawRect(
            color = color.copy(alpha = 0.5f),
            topLeft = Offset(rect.left + inset, rect.top + inset),
            size = Size(rect.width - inset * 2, rect.height - inset * 2),
            style = Stroke(width = strokeWidth * 0.7f)
        )
    }

    fun drawMangaHatching(
        drawScope: DrawScope,
        start: Offset,
        end: Offset,
        linesCount: Int,
        color: Color,
        strokeWidth: Float
    ) {
        val dx = (end.x - start.x) / linesCount.coerceAtLeast(1)
        val dy = (end.y - start.y) / linesCount.coerceAtLeast(1)
        val lineLen = 14f
        for (i in 0..linesCount) {
            val px = start.x + dx * i
            val py = start.y + dy * i
            drawScope.drawLine(
                color = color,
                start = Offset(px, py),
                end = Offset(px + lineLen, py - lineLen),
                strokeWidth = strokeWidth,
                cap = StrokeCap.Round
            )
        }
    }
}
