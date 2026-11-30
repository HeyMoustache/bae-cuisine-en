# Bae best bae cuisine (English version)

### Your Monsieur Cuisine Connect, made better. And your phone becomes the remote.

![Bae best bae cuisine](docs/captures/hero.webp)

An English translation of [**Bae best bae cuisine**](https://github.com/rhaiza93/bae-cuisine) by
rhaiza93: a free, open-source replacement app for Lidl's **SilverCrest Monsieur Cuisine Connect
(SKMC 1200)**.

- **About 2,000 recipes on the robot**: 180 bundled ones (world cuisines and family dishes),
  plus the official Monsieur Cuisine catalogue synced from Lidl, sorted, filtered and adapted to
  your diet.
- **The robot runs a whole recipe on its own.** It chops, cooks, stops and beeps when it's time to
  add something, weighs for you, and carries on as soon as you close the lid.
- **The robot is its own web server.** Any phone on your home Wi-Fi opens **`bae.local`** and
  controls it. No app store, no account, no cloud.
- **Smart extras:** "I fancy…" search in plain English, "what's in my fridge" ideas, a week
  planner with a shopping list, batch cooking, diet and allergy filters, ingredient substitutes.

👉 **To install it, follow [docs/INSTALL-ENGLISH.md](docs/INSTALL-ENGLISH.md)**, a step-by-step
guide written for complete beginners.

> **Independent project**, not affiliated with Lidl, SilverCrest or Hoyer. Installing it means
> rooting the robot's tablet: a mistake can make the tablet unusable, and the warranty may no
> longer apply. The robot heats to 130 °C and its blade cuts. Use at your own risk, and follow the
> first-run safety test in the guide.

## What's different from the original

- The whole robot screen and phone app are in English, and English is the default language.
- The "smart" features understand **English recipes**:
  - hands-free stops, timers and step reminders
  - the diet and allergy filters (gluten, nuts, dairy, pork, alcohol…)
  - "I fancy…" search, the fridge, the shopping list and substitutes
- The 180 bundled recipes are translated into English.
- Import from the robot's original Lidl app now takes recipes in the app's language (a UK robot's
  English recipes used to be skipped).
- The Windows install wizard is in English.
- Updates come from this repository's Releases page, so they stay in English.

## Phone app

![The phone screens](docs/captures/telephone.webp)

On the home Wi-Fi, open **`bae.local`** in the phone's browser, then enter the code shown on the
robot. Works on Android and iPhone. Add it to your home screen and it opens like a normal app.

## Security, in short

- Every command needs a phone **paired** with the 4-digit code on the robot.
- The robot re-checks every limit, whatever the phone sends: no high speed when hot, Turbo only
  when cold, limited cooking times, lid checked, bowl over 2.2 kg refused.
- The phone app only works on your **home Wi-Fi**. Never expose ports 80, 8080 or 5555 of the
  robot to the internet: it runs Android 6, with no security updates.
- The signing key is public (as in the original project). **Only install APKs you built yourself,
  or from a source you trust.**

## Building it

GitHub builds it for you: every push to `main` that changes `versionName` in
`app/build.gradle.kts` runs the tests and publishes a release (APK + Windows installer zip). See
`.github/workflows/release.yml`.

To build locally with Android Studio: `gradlew :core:test :app:assembleRelease`.

## Credits and licences

- **Bae best bae cuisine** by [rhaiza93](https://github.com/rhaiza93/bae-cuisine) (MIT), based on
  [Toque](https://github.com/Wuki60/MrCuisineVibeConnect) by Wuki60 (MIT). This repository is an
  English translation of that work, under the same MIT licence ([LICENSE](LICENSE)).
- Protocol based on the [Monsieur Cuisine Developer SDK](https://github.com/antrea/monsieur-cuisine-developer-sdk) (MIT).
- Icons by [Lucide](https://lucide.dev) (ISC, [docs/LICENSE-lucide.txt](docs/LICENSE-lucide.txt)).
- No Lidl recipes, images or nutrition values are stored in this repository: the robot downloads
  them itself.
- The original French README is in [README.fr.md](README.fr.md).
