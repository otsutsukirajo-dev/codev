# Application Android

L’application Android utilise Capacitor pour embarquer le frontend React dans
une WebView. Le build APK inclut les fichiers produits par Vite.

## Prérequis

- Node.js 22 ou plus récent
- Android Studio avec Android SDK installé
- JDK 21 (le JDK fourni avec Android Studio convient)

## Générer l’APK debug

Configurez l’URL du backend, accessible depuis le téléphone, dans
`frontend/.env.mobile` (sans le suffixe `/api`). Copiez l’exemple puis remplacez
la valeur vide :

```powershell
Copy-Item frontend\.env.mobile.example frontend\.env.mobile
```

Le site et l’application doivent utiliser le même serveur API. C’est le
backend qui se connecte à PostgreSQL via `DATABASE_URL`; l’APK n’embarque pas
une seconde base. Pour le serveur de production, configurez aussi
`CLIENT_ORIGIN` comme liste séparée par des virgules contenant l’origine du
site et `https://localhost` (origine Android Capacitor).

Depuis la racine du projet, dans PowerShell :

```powershell
npm install
npm run android:setup
$env:JAVA_HOME = "$env:LOCALAPPDATA\Programs\Temurin\jdk-21.0.13.1+2"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
npm run android:apk
```

Adaptez `JAVA_HOME` et `ANDROID_HOME` si le JDK ou le SDK sont installés ailleurs.

Le fichier APK se trouve ici :

```text
mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

Pour ouvrir le projet natif dans Android Studio, ouvrez le dossier
`mobile/android`.

Avec un téléphone connecté et autorisé pour le débogage USB, lancez
`npm run android:install` depuis la racine du projet pour installer l’application.

L’APK embarque le frontend, mais ne démarre pas le serveur backend. Les
fonctionnalités qui nécessitent l’API demandent un backend accessible et une
configuration réseau adaptée.
