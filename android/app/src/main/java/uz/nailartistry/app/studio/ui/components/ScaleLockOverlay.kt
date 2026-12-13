package uz.nailartistry.app.studio.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.ArrowDownward
import androidx.compose.material.icons.filled.ArrowForward
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.LockOpen
import androidx.compose.material.icons.filled.Remove
import androidx.compose.material.icons.filled.RotateLeft
import androidx.compose.material.icons.filled.RotateRight
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilledIconButton
import androidx.compose.material3.FilledTonalIconButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import uz.nailartistry.app.studio.ui.theme.NailPlumDark
import uz.nailartistry.app.studio.ui.theme.NailRoseGold

@Composable
fun ScaleLockOverlay(
    isScaleLocked: Boolean,
    scalePercent: Int,
    rotationDeg: Int,
    onToggleLock: () -> Unit,
    onNudgeX: (Float) -> Unit,
    onNudgeY: (Float) -> Unit,
    onRotate: (Float) -> Unit,
    onScaleStep: (Float) -> Unit,
    modifier: Modifier = Modifier
) {
    Card(
        modifier = modifier.testTag("scale_lock_dpad_card"),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surface.copy(alpha = 0.95f)
        ),
        elevation = CardDefaults.cardElevation(defaultElevation = 6.dp)
    ) {
        Column(
            modifier = Modifier.padding(12.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // Header: Scale Lock Status
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = if (isScaleLocked) Icons.Default.Lock else Icons.Default.LockOpen,
                        contentDescription = null,
                        tint = if (isScaleLocked) Color(0xFF00C853) else NailPlumDark,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(
                        text = if (isScaleLocked) "Масштаб: ЗАФИКСИРОВАН (1:1)" else "Масштаб: Регулируется",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (isScaleLocked) Color(0xFF00C853) else MaterialTheme.colorScheme.onSurface
                    )
                }

                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = NailRoseGold.copy(alpha = 0.2f)
                ) {
                    Text(
                        text = "${scalePercent}% • ${rotationDeg}°",
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onSurface,
                        modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(8.dp))

            // D-Pad and Fine Nudge Controls
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Scale +/- Buttons
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    FilledTonalIconButton(
                        onClick = { onScaleStep(0.03f) },
                        modifier = Modifier.size(34.dp).testTag("zoom_in_btn")
                    ) {
                        Icon(Icons.Default.Add, contentDescription = "Увеличить", modifier = Modifier.size(16.dp))
                    }
                    Text("Зум", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    FilledTonalIconButton(
                        onClick = { onScaleStep(-0.03f) },
                        modifier = Modifier.size(34.dp).testTag("zoom_out_btn")
                    ) {
                        Icon(Icons.Default.Remove, contentDescription = "Уменьшить", modifier = Modifier.size(16.dp))
                    }
                }

                // D-Pad Center Cross
                Box(
                    modifier = Modifier
                        .size(110.dp)
                        .clip(CircleShape)
                        .background(MaterialTheme.colorScheme.surfaceContainerHigh)
                        .border(1.dp, MaterialTheme.colorScheme.outlineVariant, CircleShape),
                    contentAlignment = Alignment.Center
                ) {
                    // Up
                    IconButton(
                        onClick = { onNudgeY(-4f) },
                        modifier = Modifier
                            .align(Alignment.TopCenter)
                            .size(32.dp)
                            .testTag("dpad_up")
                    ) {
                        Icon(Icons.Default.ArrowUpward, contentDescription = "Вверх", modifier = Modifier.size(16.dp))
                    }

                    // Down
                    IconButton(
                        onClick = { onNudgeY(4f) },
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .size(32.dp)
                            .testTag("dpad_down")
                    ) {
                        Icon(Icons.Default.ArrowDownward, contentDescription = "Вниз", modifier = Modifier.size(16.dp))
                    }

                    // Left
                    IconButton(
                        onClick = { onNudgeX(-4f) },
                        modifier = Modifier
                            .align(Alignment.CenterStart)
                            .size(32.dp)
                            .testTag("dpad_left")
                    ) {
                        Icon(Icons.Default.ArrowBack, contentDescription = "Влево", modifier = Modifier.size(16.dp))
                    }

                    // Right
                    IconButton(
                        onClick = { onNudgeX(4f) },
                        modifier = Modifier
                            .align(Alignment.CenterEnd)
                            .size(32.dp)
                            .testTag("dpad_right")
                    ) {
                        Icon(Icons.Default.ArrowForward, contentDescription = "Вправо", modifier = Modifier.size(16.dp))
                    }

                    // Center Lock Toggle
                    FilledIconButton(
                        onClick = onToggleLock,
                        modifier = Modifier.size(32.dp).testTag("dpad_center_lock"),
                        colors = IconButtonDefaults.filledIconButtonColors(
                            containerColor = if (isScaleLocked) Color(0xFF00C853) else NailRoseGold
                        )
                    ) {
                        Icon(
                            imageVector = if (isScaleLocked) Icons.Default.Lock else Icons.Default.LockOpen,
                            contentDescription = "Замок",
                            tint = Color.White,
                            modifier = Modifier.size(16.dp)
                        )
                    }
                }

                // Rotation ⟲ ⟳ Buttons
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    FilledTonalIconButton(
                        onClick = { onRotate(-5f) },
                        modifier = Modifier.size(34.dp).testTag("rotate_left_btn")
                    ) {
                        Icon(Icons.Default.RotateLeft, contentDescription = "Поворот влево", modifier = Modifier.size(16.dp))
                    }
                    Text("Угол", fontSize = 10.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    FilledTonalIconButton(
                        onClick = { onRotate(5f) },
                        modifier = Modifier.size(34.dp).testTag("rotate_right_btn")
                    ) {
                        Icon(Icons.Default.RotateRight, contentDescription = "Поворот вправо", modifier = Modifier.size(16.dp))
                    }
                }
            }
        }
    }
}
