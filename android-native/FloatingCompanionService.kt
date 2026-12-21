package com.isbandu.kagecompanion.mobile

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.util.DisplayMetrics
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.TextView
import androidx.core.app.NotificationCompat

class FloatingCompanionService : Service() {

    private var windowManager: WindowManager? = null
    private var overlayView: View? = null
    private var layoutParams: WindowManager.LayoutParams? = null
    private var badgeText: TextView? = null

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onCreate() {
        super.onCreate()
        isRunning = true
        createNotificationChannel()
        startForeground(NOTIFICATION_ID, buildNotification("KAGE Companion is active"))
        createOverlayView()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val action = intent?.action
        if (action == ACTION_STOP) {
            stopSelf()
            return START_NOT_STICKY
        }

        val characterId = intent?.getStringExtra(EXTRA_CHARACTER_ID) ?: "kage-chan"
        val mood = intent?.getStringExtra(EXTRA_MOOD) ?: "idle"
        val scale = intent?.getFloatExtra(EXTRA_SCALE, 1.0f) ?: 1.0f
        val x = intent?.getIntExtra(EXTRA_X, getSavedX(this)) ?: getSavedX(this)
        val y = intent?.getIntExtra(EXTRA_Y, getSavedY(this)) ?: getSavedY(this)

        updateOverlay(characterId, mood, scale, x, y)
        return START_STICKY
    }

    private fun createOverlayView() {
        windowManager = getSystemService(Context.WINDOW_SERVICE) as WindowManager

        val container = FrameLayout(this).apply {
            setBackgroundColor(Color.parseColor("#CC0F0F14"))
            setPadding(24, 16, 24, 16)
        }

        badgeText = TextView(this).apply {
            text = "KAGE"
            setTextColor(Color.parseColor("#FF1A2B"))
            textSize = 13f
            gravity = Gravity.CENTER
        }
        container.addView(badgeText)

        val overlayType = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY
        } else {
            @Suppress("DEPRECATION")
            WindowManager.LayoutParams.TYPE_PHONE
        }

        layoutParams = WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            overlayType,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = getSavedX(this@FloatingCompanionService)
            y = getSavedY(this@FloatingCompanionService)
        }

        container.setOnTouchListener(object : View.OnTouchListener {
            private var initialX = 0
            private var initialY = 0
            private var initialTouchX = 0f
            private var initialTouchY = 0f

            override fun onTouch(v: View, event: MotionEvent): Boolean {
                val params = layoutParams ?: return false
                val wm = windowManager ?: return false
                val metrics = DisplayMetrics()
                @Suppress("DEPRECATION")
                wm.defaultDisplay.getMetrics(metrics)

                when (event.action) {
                    MotionEvent.ACTION_DOWN -> {
                        initialX = params.x
                        initialY = params.y
                        initialTouchX = event.rawX
                        initialTouchY = event.rawY
                        return true
                    }
                    MotionEvent.ACTION_MOVE -> {
                        val nextX = initialX + (event.rawX - initialTouchX).toInt()
                        val nextY = initialY + (event.rawY - initialTouchY).toInt()
                        val maxX = (metrics.widthPixels - v.width).coerceAtLeast(0)
                        val maxY = (metrics.heightPixels - v.height).coerceAtLeast(0)

                        params.x = nextX.coerceIn(0, maxX)
                        params.y = nextY.coerceIn(0, maxY)
                        wm.updateViewLayout(overlayView, params)
                        return true
                    }
                    MotionEvent.ACTION_UP -> {
                        savePosition(this@FloatingCompanionService, params.x, params.y)
                        return true
                    }
                }
                return false
            }
        })

        overlayView = container
        windowManager?.addView(overlayView, layoutParams)
    }

    private fun updateOverlay(characterId: String, mood: String, scale: Float, x: Int, y: Int) {
        val label = if (characterId == "kage") "KAGE" else "KAGE-CHAN"
        badgeText?.text = "$label · ${mood.uppercase()}"
        overlayView?.scaleX = scale.coerceIn(0.6f, 1.8f)
        overlayView?.scaleY = scale.coerceIn(0.6f, 1.8f)

        val params = layoutParams
        val wm = windowManager
        if (params != null && wm != null && overlayView != null) {
            params.x = x.coerceAtLeast(0)
            params.y = y.coerceAtLeast(0)
            wm.updateViewLayout(overlayView, params)
            savePosition(this, params.x, params.y)
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "KAGE Floating Companion",
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = "Keeps the optional KAGE floating companion visible."
            }
            val nm = getSystemService(NotificationManager::class.java)
            nm.createNotificationChannel(channel)
        }
    }

    private fun buildNotification(text: String): Notification {
        val stopIntent = Intent(this, FloatingCompanionService::class.java).apply {
            action = ACTION_STOP
        }
        val stopPendingIntent = PendingIntent.getService(
            this,
            0,
            stopIntent,
            PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setContentTitle("KAGE Companion")
            .setContentText(text)
            .setSmallIcon(android.R.drawable.ic_menu_view)
            .setOngoing(true)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Disable", stopPendingIntent)
            .build()
    }

    override fun onDestroy() {
        isRunning = false
        overlayView?.let { view ->
            try {
                windowManager?.removeView(view)
            } catch (_: Exception) {
            }
        }
        overlayView = null
        super.onDestroy()
    }

    companion object {
        const val CHANNEL_ID = "kage_floating_companion"
        const val NOTIFICATION_ID = 4109
        const val PREFS_NAME = "kage_overlay_prefs"
        const val KEY_X = "overlay_x"
        const val KEY_Y = "overlay_y"

        const val ACTION_STOP = "com.isbandu.kagecompanion.mobile.STOP_OVERLAY"
        const val EXTRA_CHARACTER_ID = "character_id"
        const val EXTRA_MOOD = "mood"
        const val EXTRA_SCALE = "scale"
        const val EXTRA_X = "x"
        const val EXTRA_Y = "y"

        @Volatile
        var isRunning: Boolean = false
            private set

        fun savePosition(context: Context, x: Int, y: Int) {
            context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putInt(KEY_X, x)
                .putInt(KEY_Y, y)
                .apply()
        }

        fun getSavedX(context: Context): Int =
            context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).getInt(KEY_X, 40)

        fun getSavedY(context: Context): Int =
            context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).getInt(KEY_Y, 220)
    }
}
