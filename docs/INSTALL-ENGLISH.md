# Installing Bae best bae cuisine (English version), step by step

This guide assumes you have never done anything like this before. Read it all the way through once
before you start, then follow it with the robot in front of you.

**Time:** allow 2 hours the first time (most of it is waiting).
**Difficulty:** you follow on-screen instructions; there is no typing of commands.

> **Please read this first, honestly.**
> Installing Bae means *rooting* the robot's built-in tablet (giving yourself full control of it).
> The wizard backs up the robot before it changes anything and stops at the slightest doubt, but a
> mistake (for example unplugging the cable while it is writing) **can leave the tablet unusable**.
> Your Lidl warranty may no longer apply. The robot heats to 130 °C and its blade cuts: do the
> first test with an empty bowl and your hand near the main switch.
> This is an independent project, not made or supported by Lidl, SilverCrest or Hoyer.

---

## Part 1 — Check you have the right robot (2 minutes)

Turn the robot over carefully (bowl removed) and read the rating plate underneath.

| What the plate says | Can you install Bae? |
|---|---|
| **Monsieur Cuisine Connect**, model **SKMC 1200** (A1, B2, C3, D4 or E5) | ✅ Yes, this guide is for you |
| Monsieur Cuisine Connect **SKMC 1100** | ⚠️ Not with this wizard. Stop here |
| Monsieur Cuisine **Smart** (the newer model) or **Trend**/**Plus** | ❌ No |

---

## Part 2 — What you need

- A **Windows 10 or 11 PC**, connected to the internet. (Mac and Linux: not with this wizard.)
- A **USB-A to USB-A cable** (a plug like a normal USB stick on *both* ends), and it must be a
  *data* cable. Search for "USB A male to A male data cable". A USB-C cable will **not** work.
- A **small Torx screwdriver**, for the maintenance cover under the robot.
- Your home **Wi-Fi password** (to connect the robot at the end).
- Somewhere to keep a backup: a **USB stick** or cloud storage (OneDrive, Google Drive…).

---

## Part 3 — Put the English version on your GitHub (one time, about 15 minutes)

The robot and the wizard download the app from **your** GitHub page
(`github.com/HeyMoustache/bae-cuisine-en`). GitHub then builds the app for you, for free.

1. Go to <https://github.com/new> (signed in as **HeyMoustache**).
2. **Repository name:** `bae-cuisine-en` (exactly this, it is written into the app).
3. Choose **Public**, so the robot can download updates without a password.
4. Leave every "Initialize this repository with…" box **unticked**, then click **Create repository**.
5. Upload the code. The easiest way is to ask Claude to push it for you, now that the empty
   repository exists. If you'd rather do it yourself, see "Uploading the code yourself" at the end
   of this guide.
6. On your repository page, click the **Actions** tab. If GitHub asks, click
   **I understand my workflows, go ahead and enable them**.
7. A job called **Publish a release** starts by itself. Wait for the green tick (about 5 to 10
   minutes). If it doesn't start, click **Publish a release** on the left, then
   **Run workflow**.
8. Click the **Code** tab, then **Releases** on the right. You should see
   **Bae best bae cuisine (English) 1.4.1** with two files:
   - `BaeCuisine-1.4.1.apk`: the app itself
   - `BaeCuisine-Installer.zip`: the Windows install wizard

> **If the job shows a red ✗:** click it, then click the red step to see the error. The usual cause
> is permissions: on your repository go to **Settings › Actions › General › Workflow permissions**,
> choose **Read and write permissions**, click **Save**, then run the workflow again (step 7).

---

## Part 4 — Prepare the PC (10 minutes)

1. From your **Releases** page, download **`BaeCuisine-Installer.zip`**.
2. Right-click the zip and choose **Extract All…**, then **Extract**. Pick a simple place such as
   your Desktop (not inside OneDrive if you can avoid it).
3. Open the extracted folder. You should see **`Install Bae.cmd`** and a **`tools`** folder.

**Windows might warn you:**
- *"Windows protected your PC"*: click **More info**, then **Run anyway**.
- Your antivirus might query `adb.exe` or SP Flash Tool. These are standard Android tools.

---

## Part 5 — Run the wizard (1 to 2 hours)

Double-click **`Install Bae.cmd`**. A dark window called **Install Bae best bae cuisine (English)**
opens, with 9 steps listed on the left.

Read the welcome page, tick **"I understand: I could damage my robot…"** and click **Start**.
For each step, the wizard tells you what is about to happen. Click **Run this step**, do what it
asks, then click **Done, continue**. All its files go into `C:\BaeCuisine`.

Here is what to expect at each step, so nothing surprises you:

### Step 1: Downloads
The wizard downloads about 150 MB of tools and checks each one. Nothing touches the robot yet.

### Step 2: USB driver
Windows asks permission for **"PnP Utility"**: click **Yes**.
If the wizard says **Memory integrity** is blocking the driver:
1. Open **Windows Security › Device security › Core isolation details**.
2. Turn **Memory integrity** off.
3. Restart the PC, then double-click `Install Bae.cmd` again. It picks up where it left off.

(You can turn it back on at the very end.)

### Step 3: Robot backup (the most important step)
1. Switch the robot **off** with the switch at the back. It can stay plugged into the mains.
2. Remove the bowl and gently lay the robot on its side on a towel. Unscrew the **maintenance
   cover** underneath with the Torx screwdriver.
3. You'll see two USB ports. Plug the cable into the **right-hand port marked "Android USB"**.
   **Never use the other port: it can destroy the robot's board.** Plug the other end into a
   USB port on the PC.
4. When the wizard says **"SWITCH THE ROBOT ON NOW"**, switch it on with the back switch.
5. Wait. When the backup has been checked, **copy the folder `C:\BaeCuisine\backup` to a USB stick
   or cloud storage.** It is your only way back to the original robot.

### Step 4: Repair tool (TWRP)
The wizard writes a repair tool to the robot. **Do not unplug anything while it is writing.**
When it has finished:
1. Switch the robot off.
2. **Unplug** the USB cable.
3. Switch the robot back on. A **blue and black TWRP screen** appears.
4. Plug the cable back in.

> **Remember this rule:** apart from the backup step, always switch the robot on with the cable
> **unplugged**, then plug it in. If it's switched on with the cable already in, it stops on a
> battery (charging) screen. That isn't a fault: switch off, unplug, and switch on again.

### Step 5: Preparing the root
The robot must be showing TWRP with the cable plugged in. Nothing is written in this step.

### Step 6: Rooting the robot
The wizard writes the modified start-up. **Don't unplug anything.** When it has finished:
switch off, **unplug**, switch on (the original Monsieur Cuisine app starts), then plug the cable
back in.

### Step 7: Checking the root
Watch the robot's screen:
- If it asks to **allow USB debugging**, tick **Always allow** and press **OK**.
- If **Magisk** asks for **superuser** access for "Shell", press **Allow / Grant** within
  10 seconds.

### Step 8: Installing Bae
The wizard installs the English app and sets it to open when the robot starts.

**Then do the first safety test.** You only do this once:
1. **Empty bowl** in place, **lid closed**, your **hand near the main switch**.
2. On the robot, go to **Settings › Machine › Real machine › Apply**.
3. The badge at the top right should change to **Ready**.
4. Try a manual cook: **10 seconds, speed 2**. The blade turns, then stops by itself.
5. Open the lid while it's running: it must stop straight away.

If anything seems wrong, **switch off at the main switch** and see Part 8.

### Step 9: Wi-Fi (optional, recommended)
This lets you update later without the cable, and lets your phone control the robot.
If the robot isn't on Wi-Fi yet: in Bae, **tap the clock at the top right 5 times quickly**. The
Android settings open. Connect to your home Wi-Fi, then come back with the **Back** button.

Finally: unplug the cable, **screw the maintenance cover back on**, and turn Memory integrity back
on if you turned it off. All done!

---

## Part 6 — Getting the recipes (in English)

The app ships with 180 recipes. The rest come from Lidl:

1. Make sure the robot is on Wi-Fi.
2. On the robot: **Settings › Recipes**, then in the **Lidl recipes** section, tap **Sync**. The first time takes about 15 minutes; after that it
   updates every night.
3. You can also import the recipes already stored in the robot's original Lidl app:
   **Import from the stock app** (same place). On a UK robot, these are in English.

The language is set to **English** by default. You'll find it under **Settings › Language**.

> Some of the downloaded Lidl recipes may show up in French. That depends on what Lidl's servers
> send, which couldn't be tested before release. If that happens, use **Import from the stock
> app** instead, then tell Claude so the language setting can be adjusted.

---

## Part 7 — Using your phone as a remote

1. Connect your phone to the **same Wi-Fi** as the robot.
2. In the phone's web browser, go to **`bae.local`**. If that doesn't open, use the address shown
   on the robot under **Settings › Connection › Phone app**.
3. Type the **4-digit code** shown on the robot's screen (only once per phone).
4. Optional: use your browser's **Add to Home Screen** so it opens like a normal app.

No app store, no account. Everything stays in your house.

---

## Part 8 — Undoing it / going back to the original app

- **Back to the Lidl app, keeping the root:** on the robot, **Settings › Advanced › Original app ›
  Go back to the original app for good**.
- **Full restore of the original robot:** use the backup you saved in step 3
  (`boot-original.img` and `recovery-original.img`) with SP Flash Tool. The technical details are
  in [INSTALLATION.md](INSTALLATION.md), section 2 ("To undo the root").
- **Emergency:** the main switch at the back always cuts everything.

---

## Troubleshooting

| Problem | What to do |
|---|---|
| Stuck on a battery/charging picture | It was switched on with the cable plugged in. Switch off, unplug, switch on, then plug in |
| "The PC can't see TWRP / the robot" | Unplug and re-plug the cable *after* the robot has started. Try another USB port on the PC (a USB-A port directly on the PC, not a hub) |
| The driver won't install | Turn off Memory integrity (step 2), restart, run the wizard again |
| The wizard stopped with a "Safety stop" | Click **Try again**. If it happens again, keep `C:\BaeCuisine\setup-log.txt` and ask for help |
| Robot badge never shows "Ready" | Settings › Tools › Motor base diagnostics. If Magisk asked for permission and you missed it, open Magisk and allow Bae |
| Phone can't open `bae.local` | Use the IP address from Settings › Connection › Phone app, and check the phone isn't on mobile data |

---

## Uploading the code yourself (if you're not using Claude to push it)

The easiest route is **GitHub Desktop** (free):
1. Install GitHub Desktop from <https://desktop.github.com> and sign in.
2. **File › Add local repository…**, then pick the unzipped `bae-cuisine-en` folder. If it says it
   isn't a repository, click **create a repository** and keep the name `bae-cuisine-en`.
3. Click **Publish repository**, untick **Keep this code private**, and publish. If you created the
   empty repository in Part 3 first, choose **Repository › Repository settings › Remote** and paste
   `https://github.com/HeyMoustache/bae-cuisine-en.git` instead, then **Push origin**.

(Uploading through the GitHub website doesn't work well here: it skips the hidden `.github`
folder that tells GitHub how to build the app.)

---

*Bae best bae cuisine is by rhaiza93 (MIT licence), based on Toque by Wuki60 (MIT). This English
version is a translation of that work.*
