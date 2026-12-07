// capacitor-rate-app still asks for 'proguard-android.txt', which Android Gradle Plugin 9 refuses; swap in the optimize file.
import fs from 'fs';
const f = 'node_modules/capacitor-rate-app/android/build.gradle';
if (fs.existsSync(f)) fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace("getDefaultProguardFile('proguard-android.txt')", "getDefaultProguardFile('proguard-android-optimize.txt')"));
