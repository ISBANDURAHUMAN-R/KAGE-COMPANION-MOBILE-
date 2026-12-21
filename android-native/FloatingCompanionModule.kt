package com.isbandu.kagecompanion.mobile

import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.PowerManager
import android.provider.Settings
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class FloatingCompanionModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "FloatingCompanionModule"

    @ReactMethod
    fun hasOverlayPermission(promise: Promise) {
        val granted = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            Settings.canDrawOverlays(reactContext)
        } else {
            true
        }
        promise.resolve(granted)
    }

    @ReactMethod
    fun requestOverlayPermission(promise: Promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(reactContext)) {
            val intent = Intent(
                Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                Uri.parse("package:${reactContext.packageName}")
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactContext.startActivity(intent)
            promise.resolve(false)
        } else {
            promise.resolve(true)
        }
    }

    @ReactMethod
    fun startOverlay(characterId: String, scale: Double, x: Int, y: Int, promise: Promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !Settings.canDrawOverlays(reactContext)) {
            promise.resolve(false)
            return
        }

        val intent = Intent(reactContext, FloatingCompanionService::class.java).apply {
            putExtra(FloatingCompanionService.EXTRA_CHARACTER_ID, characterId)
            putExtra(FloatingCompanionService.EXTRA_SCALE, scale.toFloat())
            putExtra(FloatingCompanionService.EXTRA_X, x)
            putExtra(FloatingCompanionService.EXTRA_Y, y)
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            reactContext.startForegroundService(intent)
        } else {
            reactContext.startService(intent)
        }
        promise.resolve(true)
    }

    @ReactMethod
    fun stopOverlay(promise: Promise) {
        val intent = Intent(reactContext, FloatingCompanionService::class.java)
        reactContext.stopService(intent)
        promise.resolve(true)
    }

    @ReactMethod
    fun isOverlayRunning(promise: Promise) {
        promise.resolve(FloatingCompanionService.isRunning)
    }

    @ReactMethod
    fun updateOverlayState(characterId: String, mood: String, scale: Double, promise: Promise) {
        if (!FloatingCompanionService.isRunning) {
            promise.resolve(false)
            return
        }
        val intent = Intent(reactContext, FloatingCompanionService::class.java).apply {
            putExtra(FloatingCompanionService.EXTRA_CHARACTER_ID, characterId)
            putExtra(FloatingCompanionService.EXTRA_MOOD, mood)
            putExtra(FloatingCompanionService.EXTRA_SCALE, scale.toFloat())
        }
        reactContext.startService(intent)
        promise.resolve(true)
    }

    @ReactMethod
    fun getLastPosition(promise: Promise) {
        val map = Arguments.createMap().apply {
            putInt("x", FloatingCompanionService.getSavedX(reactContext))
            putInt("y", FloatingCompanionService.getSavedY(reactContext))
        }
        promise.resolve(map)
    }

    @ReactMethod
    fun isIgnoringBatteryOptimizations(promise: Promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val pm = reactContext.getSystemService(PowerManager::class.java)
            promise.resolve(pm.isIgnoringBatteryOptimizations(reactContext.packageName))
        } else {
            promise.resolve(true)
        }
    }

    @ReactMethod
    fun openBatteryOptimizationSettings(promise: Promise) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            val intent = Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            reactContext.startActivity(intent)
        }
        promise.resolve(true)
    }
}
