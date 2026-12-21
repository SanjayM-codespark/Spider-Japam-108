package com.spidernaamjap

import android.provider.Settings
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.google.android.play.core.appupdate.AppUpdateManagerFactory
import com.google.android.play.core.install.model.AppUpdateType
import com.google.android.play.core.install.model.UpdateAvailability

/**
 * Google Play's in-app updates, for forcing an update when the Play Store has a
 * newer versionCode. Play only answers for copies installed from the Play Store;
 * for any other build the calls fail.
 */
class AppUpdateModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {

  private val manager by lazy { AppUpdateManagerFactory.create(reactApplicationContext) }

  override fun getName() = "AppUpdate"

  /** Android's id for this app on this device; it survives a reinstall. */
  @ReactMethod
  fun deviceId(promise: Promise) {
    promise.resolve(
        Settings.Secure.getString(
            reactApplicationContext.contentResolver, Settings.Secure.ANDROID_ID))
  }

  /** Resolves "none", "available" or "inProgress" (started but not finished). */
  @ReactMethod
  fun check(promise: Promise) {
    manager.appUpdateInfo
        .addOnSuccessListener { info ->
          promise.resolve(
              when {
                info.updateAvailability() ==
                    UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS -> "inProgress"
                info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE &&
                    info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE) -> "available"
                else -> "none"
              })
        }
        .addOnFailureListener { promise.reject("update_check", it) }
  }
}
