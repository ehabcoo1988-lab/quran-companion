# Releasing Quran Companion to the App Stores

This project builds via **EAS Build** (Expo's cloud build service), which means
you don't need Xcode or Android Studio installed locally — builds run in
Expo's cloud and produce an installable app.

`eas.json` is already configured with three profiles:
- **development** — installs a dev client on your device for local development with hot reload
- **preview** — internal test builds (Android produces a directly-installable `.apk`)
- **production** — what you submit to the App Store / Play Store

## What only you can do (needs your accounts/credentials)

### 1. Create an Expo account
Free. Sign up at https://expo.dev/signup if you don't have one.

### 2. Log in from this machine
```
npx eas-cli login
```
This opens an interactive prompt (email/password or browser) — has to be run
by you, not something that can be scripted.

### 3. Link this project to your EAS account
```
npx eas-cli init
```
Creates a project on expo.dev and writes its ID into `app.json` under
`extra.eas.projectId`.

### 4. Build

**Android — no developer account needed to just test:**
```
npx eas-cli build --platform android --profile preview
```
Produces a downloadable `.apk` you can sideload straight onto any Android
phone — no Google Play account required for this step.

**iOS — requires an Apple Developer Program membership ($99/year)** even for
internal testing, because Apple requires app signing through their program:
```
npx eas-cli build --platform ios --profile preview
```
EAS will walk you through connecting your Apple Developer account and
registering test devices the first time.

### 5. Submit to the stores (production builds only)

- **Google Play**: requires a Google Play Console account ($25 one-time). Create
  your app listing there first, then:
  ```
  npx eas-cli build --platform android --profile production
  npx eas-cli submit --platform android
  ```
- **Apple App Store**: requires the Apple Developer Program membership from
  step 4, plus an App Store Connect listing. Then:
  ```
  npx eas-cli build --platform ios --profile production
  npx eas-cli submit --platform ios
  ```

### 6. Store listing requirements

Both stores will ask for a **privacy policy URL** during listing setup —
`PRIVACY.md` in this repo covers it. Easiest way to get a URL: enable **GitHub
Pages** for this repo (Settings → Pages → deploy from `main` branch) and point
it at that file, or paste it into any static host.

You'll also need: a short app description, screenshots (can be taken from a
build running in Expo Go or a preview build), and a support contact email —
fill in the `[your email here]` placeholder in `PRIVACY.md` before publishing it.

## What I can help with in the meantime

- Custom app icon/splash screen (currently the generic Expo placeholder logo —
  worth replacing before a real release)
- Store listing copy (description, keywords)
- Anything in `app.json` / `eas.json` config
- Debugging a failed EAS build log if you paste it here
