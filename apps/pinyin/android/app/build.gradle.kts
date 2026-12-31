plugins {
    id("com.android.application")
}

val pinyinApplicationId = providers.gradleProperty("pinyinAppId")
    .orElse("com.xserver.pinyin")

android {
    namespace = "com.xserver.pinyin"

    compileSdk {
        version = release(37)
    }

    defaultConfig {
        applicationId = pinyinApplicationId.get()
        minSdk = 24
        targetSdk = 37
        versionCode = 1
        versionName = "0.1.0"
    }

    sourceSets["main"].assets.directories.add("../../dist")

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}
