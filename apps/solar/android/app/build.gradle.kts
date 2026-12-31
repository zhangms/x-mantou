plugins {
    id("com.android.application")
}

val solarApplicationId = providers.gradleProperty("solarAppId")
    .orElse("com.xserver.solar")

android {
    namespace = "com.xserver.solar"

    compileSdk {
        version = release(37)
    }

    defaultConfig {
        applicationId = solarApplicationId.get()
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
