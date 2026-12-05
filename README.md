# MCU Animation Studio — Mobile 3D Prototype

This is the first phone-friendly prototype. It uses Three.js for the 3D viewport and Capacitor 7 to package the app for Android.

## Build without a computer
1. Create a GitHub repository named `MCU-Animation-Studio`.
2. Upload the contents of this ZIP to the repository root (make sure `.github/workflows/build-apk.yml` is included).
3. Open the repository's **Actions** tab.
4. Run **Build MCU Animation Studio APK** (or push to `main`).
5. Open the completed workflow run and download the `MCU-Animation-Studio-debug-apk` artifact.
6. Extract the ZIP artifact and install `app-debug.apk` on your Android phone. You may need to allow installation from your browser/file manager.

## Current prototype features
- Three.js 3D scene and orbit camera controls
- Starter stylized hero made from 3D meshes
- Add hero, cube, sphere and energy-bolt objects
- Basic procedural idle motion and timeline playback
- Experimental WebM recording where supported by the Android WebView

## Not implemented yet
- Full character skeleton/rigging and imported 3D models
- Editable keyframe tracks and animation curves
- Physics, advanced VFX and scene management
- Native MP4 export

The first build is a foundation, not a finished professional 3D editor. WebM recording support varies by Android WebView. MP4 export will need a native Android encoding step in a later version.
