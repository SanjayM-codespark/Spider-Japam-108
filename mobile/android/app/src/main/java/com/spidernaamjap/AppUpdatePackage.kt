package com.spidernaamjap

import android.view.View
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ReactShadowNode
import com.facebook.react.uimanager.ViewManager

class AppUpdatePackage : ReactPackage {
  @Deprecated("Deprecated in ReactPackage, still how an app registers its own module")
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
      listOf(AppUpdateModule(context))

  override fun createViewManagers(
      context: ReactApplicationContext
  ): List<ViewManager<View, ReactShadowNode<*>>> = emptyList()
}
