# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# react-native-reanimated & worklets
-keep class com.swmansion.reanimated.** { *; }
-keep class com.swmansion.worklets.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

# Expo modules autolinking & Expo SDK 58 v2 ServiceLoader (SQLite, SecureStore, Camera, etc.)
-keep class expo.modules.ExpoModulesPackageList { *; }
-keep class expo.modules.** { *; }
-keep class io.github.expo.modules.** { *; }

# Tigomara native OCR & Google ML Kit
-keep class com.tigomara.ocr.** { *; }
-keep class com.google.mlkit.vision.text.** { *; }
