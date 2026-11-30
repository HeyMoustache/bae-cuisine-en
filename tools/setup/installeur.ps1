# Bae best bae cuisine install wizard (Windows, English window).
# Il enchaîne les étapes de toque-setup.ps1 et traduit ce que la personne doit faire.
# Launch: double-click "Install Bae.cmd".
param([string]$Work = "C:\BaeCuisine")
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
[Windows.Forms.Application]::EnableVisualStyles()

$Setup = Join-Path $PSScriptRoot "toque-setup.ps1"
$StateFile = Join-Path $Work "state.json"
New-Item -ItemType Directory -Force -Path $Work | Out-Null

$Etapes = @(
    @{ Id = "prepare"; Titre = "Downloads"; Avant = "The wizard downloads the tools it needs (about 150 MB) and checks each one against its fingerprint: adb (Google), Magisk, TWRP, the MediaTek driver (Microsoft), SP Flash Tool and the latest English version of Bae.`r`n`r`nNothing is done to the robot yet." },
    @{ Id = "driver"; Titre = "USB driver"; Avant = "Installs the driver that lets the PC talk to the robot while it is switched off.`r`n`r`nWindows will ask for permission: click Yes." },
    @{ Id = "backup"; Titre = "Robot backup"; Avant = "The wizard copies the robot's original start-up software. This is your only way back: it checks the copy before going any further.`r`n`r`nYou need: the robot switched off, the cover under the robot unscrewed, the USB A-to-A cable." },
    @{ Id = "flash-twrp"; Titre = "Repair tool"; Avant = "The wizard writes TWRP (a repair tool) to the robot, so it can be rooted.`r`n`r`nDon't unplug anything while it is writing." },
    @{ Id = "root"; Titre = "Preparing the root"; Avant = "The robot must show TWRP (blue and black screen), cable plugged in. The wizard prepares the modified start-up with Magisk. Nothing is written during this step." },
    @{ Id = "flash-root"; Titre = "Rooting the robot"; Avant = "The wizard writes the modified start-up to the robot.`r`n`r`nDon't unplug anything while it is writing." },
    @{ Id = "android"; Titre = "Checking the root"; Avant = "The robot has restarted into its original app, cable plugged in. The wizard checks that the root works. Keep an eye on the robot's screen: it may ask for permission." },
    @{ Id = "install"; Titre = "Installing Bae"; Avant = "The wizard installs Bae best bae cuisine and sets it to open when the robot starts." },
    @{ Id = "wifi"; Titre = "Wi-Fi (optional)"; Avant = "For future updates without the cable. The robot must be connected to your home Wi-Fi." }
)

# Traduction des lignes « HUMAN: » du script (repérées par un morceau de phrase).
$Traductions = [ordered]@{
    "memory integrity is ON" = "Windows Memory integrity is blocking the robot's driver.`r`n`r`n1. Open Windows Security > Device security > Core isolation details.`r`n2. Turn off 'Memory integrity'.`r`n3. Restart the PC, then run 'Install Bae' again.`r`n`r`nYou can turn it back on at the end."
    "PnP Utility" = "Windows asks for permission for 'PnP Utility': click Yes."
    "it can stay plugged into the mains" = "1. Switch the robot off with the switch at the back (it can stay plugged into the mains).`r`n2. Unscrew the maintenance cover under the robot (small Torx).`r`n3. Plug the USB A-to-A cable into the RIGHT-hand port marked 'Android USB', never the other one (it can fry the board), and into a USB-A port on the PC."
    "Copy the folder" = "Backup checked. Copy the folder C:\BaeCuisine\backup to a USB stick or the cloud: it is your only way back."
    "Switch the robot ON as soon as the next line appears" = "Robot off, cable plugged into the 'Android USB' port.`r`n`r`n>>> SWITCH THE ROBOT ON NOW with the switch at the back. <<<`r`n`r`nThe wizard waits up to an hour. Don't unplug anything while it is writing."
    "switch it ON: TWRP" = "Writing finished.`r`n`r`n1. Switch the robot off.`r`n2. UNPLUG the USB cable.`r`n3. Switch the robot back on: TWRP appears (blue and black screen).`r`n4. Plug the cable back in.`r`n`r`n(If you switch it on with the cable plugged in, the robot gets stuck on a battery screen.)"
    "adb does not see TWRP" = "The PC can't see TWRP. The robot must show TWRP, and the cable must be plugged in AFTER switching on. Unplug and plug the cable back in."
    "switch it ON: the stock" = "Writing finished.`r`n`r`n1. Switch the robot off.`r`n2. UNPLUG the USB cable.`r`n3. Switch the robot back on: the original Monsieur Cuisine app starts.`r`n4. Plug the cable back in."
    "allow USB debugging" = "On the robot's screen: tick 'Always allow' and press OK."
    "adb does not see Android" = "The PC can't see the robot. The original app must be on screen, and the cable plugged in after start-up. Unplug and plug the cable back in."
    "superuser access" = "On the robot's screen, Magisk asks for superuser access for 'Shell': press ALLOW / GRANT (within 10 seconds)."
    "EMPTY bowl" = "Bae is installed.`r`n`r`nLast setting, on the robot: EMPTY bowl, lid closed, hand near the switch.`r`nSettings > Machine > Real machine > Apply. The badge at the top right must show 'Ready'.`r`nThen try a manual cook: 10 s, speed 2."
    "Connect the robot with the USB cable" = "Plug the USB cable into the robot (app started)."
    "not on Wi-Fi" = "The robot isn't on Wi-Fi. In Bae, tap the clock at the top right 5 times quickly to open the Android settings, connect to your home Wi-Fi, then come back with the 'Back' button."
    "no longer needed" = "The cable is no longer needed: screw the maintenance cover back on. All done, enjoy!"
    "turn Windows memory integrity back on" = "You can turn Memory integrity back on: Windows Security > Device security > Core isolation, then restart."
}
function Traduire([string]$ligne) {
    foreach ($k in $Traductions.Keys) { if ($ligne -like "*$k*") { return $Traductions[$k] } }
    return $ligne
}

function Get-Faites {
    $faites = @{}
    if (Test-Path $StateFile) {
        try {
            $o = Get-Content $StateFile -Raw | ConvertFrom-Json
            foreach ($p in $o.PSObject.Properties) { if ($p.Name -like "done-*") { $faites[$p.Name.Substring(5)] = $true } }
        } catch {}
    }
    return $faites
}

# ------------------------------------------------------------------ fenêtre
$Fond = [Drawing.Color]::FromArgb(20, 23, 28)
$Carte = [Drawing.Color]::FromArgb(30, 34, 41)
$Clair = [Drawing.Color]::FromArgb(236, 238, 241)
$Gris = [Drawing.Color]::FromArgb(150, 156, 166)
$Orange = [Drawing.Color]::FromArgb(242, 140, 40)
$Police = "Segoe UI"

$f = New-Object Windows.Forms.Form
$f.Text = "Install Bae best bae cuisine (English)"
$f.ClientSize = New-Object Drawing.Size(1000, 660)
$f.MinimumSize = New-Object Drawing.Size(1016, 699)
$f.StartPosition = "CenterScreen"
$f.BackColor = $Fond
$f.ForeColor = $Clair
$f.Font = New-Object Drawing.Font($Police, 10)
$f.AutoScaleMode = "Dpi"

$liste = New-Object Windows.Forms.Panel
$liste.Dock = "Left"
$liste.Width = 260
$liste.BackColor = $Carte
$f.Controls.Add($liste)

$logo = New-Object Windows.Forms.Label
$logo.Text = "Bae"
$logo.Font = New-Object Drawing.Font($Police, 22, [Drawing.FontStyle]::Bold)
$logo.ForeColor = $Orange
$logo.Location = New-Object Drawing.Point(24, 20)
$logo.AutoSize = $true
$liste.Controls.Add($logo)
$sous = New-Object Windows.Forms.Label
$sous.Text = "Installing on the robot"
$sous.ForeColor = $Gris
$sous.Location = New-Object Drawing.Point(26, 64)
$sous.AutoSize = $true
$liste.Controls.Add($sous)

$lignes = @()
for ($i = 0; $i -lt $Etapes.Count; $i++) {
    $l = New-Object Windows.Forms.Label
    $l.Location = New-Object Drawing.Point(24, (110 + $i * 40))
    $l.Size = New-Object Drawing.Size(230, 30)
    $l.Font = New-Object Drawing.Font($Police, 10.5)
    $liste.Controls.Add($l)
    $lignes += $l
}

$aide = New-Object Windows.Forms.LinkLabel
$aide.Text = "Step-by-step guide and help"
$aide.LinkColor = $Orange
$aide.Location = New-Object Drawing.Point(26, 622)
$aide.AutoSize = $true
$aide.Anchor = "Bottom,Left"
$aide.Add_LinkClicked({ Start-Process "https://github.com/HeyMoustache/bae-cuisine-en/blob/main/docs/INSTALL-ENGLISH.md" })
$liste.Controls.Add($aide)

# Après l'installation, pour gérer le robot depuis le PC (installer, nettoyer des applis) : ADB Pilot de rerem8433
$pilote = New-Object Windows.Forms.LinkLabel
$pilote.Text = "Manage the robot afterwards: ADB Pilot"
$pilote.LinkColor = $Gris
$pilote.Location = New-Object Drawing.Point(26, 594)
$pilote.AutoSize = $true
$pilote.Anchor = "Bottom,Left"
$pilote.Add_LinkClicked({ Start-Process "https://github.com/rerem8433/adb_pilot" })
$liste.Controls.Add($pilote)

$titre = New-Object Windows.Forms.Label
$titre.Location = New-Object Drawing.Point(290, 24)
$titre.Size = New-Object Drawing.Size(680, 44)
$titre.Font = New-Object Drawing.Font($Police, 19, [Drawing.FontStyle]::Bold)
$titre.Anchor = "Top,Left,Right"
$f.Controls.Add($titre)

$texte = New-Object Windows.Forms.Label
$texte.Location = New-Object Drawing.Point(292, 76)
$texte.Size = New-Object Drawing.Size(680, 480)
$texte.Font = New-Object Drawing.Font($Police, 11)
$texte.ForeColor = $Clair
$texte.Anchor = "Top,Left,Right"
$f.Controls.Add($texte)

$aFaire = New-Object Windows.Forms.Label
$aFaire.Location = New-Object Drawing.Point(292, 196)
$aFaire.Size = New-Object Drawing.Size(680, 220)
$aFaire.Padding = New-Object Windows.Forms.Padding(16)
$aFaire.Font = New-Object Drawing.Font($Police, 12, [Drawing.FontStyle]::Bold)
$aFaire.BackColor = [Drawing.Color]::FromArgb(58, 40, 18)
$aFaire.ForeColor = [Drawing.Color]::FromArgb(255, 214, 170)
$aFaire.Anchor = "Top,Left,Right"
$aFaire.Visible = $false
$f.Controls.Add($aFaire)

$journal = New-Object Windows.Forms.TextBox
$journal.Multiline = $true
$journal.ReadOnly = $true
$journal.ScrollBars = "Vertical"
$journal.Location = New-Object Drawing.Point(292, 428)
$journal.Size = New-Object Drawing.Size(680, 140)
$journal.Font = New-Object Drawing.Font("Consolas", 8.5)
$journal.BackColor = [Drawing.Color]::FromArgb(12, 14, 17)
$journal.ForeColor = $Gris
$journal.BorderStyle = "None"
$journal.Anchor = "Top,Bottom,Left,Right"
$journal.Visible = $false
$f.Controls.Add($journal)

$bouton = New-Object Windows.Forms.Button
$bouton.Size = New-Object Drawing.Size(250, 46)
$bouton.Location = New-Object Drawing.Point(722, 590)
$bouton.Anchor = "Bottom,Right"
$bouton.FlatStyle = "Flat"
$bouton.FlatAppearance.BorderSize = 0
$bouton.BackColor = $Orange
$bouton.ForeColor = [Drawing.Color]::FromArgb(26, 18, 8)
$bouton.Font = New-Object Drawing.Font($Police, 11.5, [Drawing.FontStyle]::Bold)
$f.Controls.Add($bouton)

$accord = New-Object Windows.Forms.CheckBox
$accord.Text = "I understand: I could damage my robot, and I do this at my own risk."
$accord.Location = New-Object Drawing.Point(292, 598)
$accord.Size = New-Object Drawing.Size(420, 30)
$accord.Anchor = "Bottom,Left"
$f.Controls.Add($accord)

# ------------------------------------------------------------------ logique
$script:courante = 0
$script:proc = $null
$script:sortie = $null
$script:lu = 0
$script:mode = "accueil"   # accueil, pret, encours, attente, erreur, fini

function Maj-Liste {
    $faites = Get-Faites
    for ($i = 0; $i -lt $Etapes.Count; $i++) {
        $e = $Etapes[$i]
        if ($faites.ContainsKey($e.Id)) { $lignes[$i].Text = [string][char]0x2713 + "  " + $e.Titre; $lignes[$i].ForeColor = [Drawing.Color]::FromArgb(120, 200, 140) }
        elseif ($i -eq $script:courante -and $script:mode -ne "accueil") { $lignes[$i].Text = [string][char]0x25B6 + "  " + $e.Titre; $lignes[$i].ForeColor = $Orange }
        else { $lignes[$i].Text = [string][char]0x25CB + "  " + $e.Titre; $lignes[$i].ForeColor = $Gris }
    }
}

function Prochaine {
    $faites = Get-Faites
    for ($i = 0; $i -lt $Etapes.Count; $i++) { if (-not $faites.ContainsKey($Etapes[$i].Id)) { return $i } }
    return -1
}

function Mode-Etape {
    $texte.Size = New-Object Drawing.Size(680, 110)
    $texte.ForeColor = $Gris
    $accord.Visible = $false
    $journal.Visible = $true
}

function Afficher-Etape {
    $i = Prochaine
    if ($i -lt 0) {
        $script:mode = "fini"
        $titre.Text = "It's installed!"
        $texte.Text = "Bae best bae cuisine is running on the robot. On a phone connected to the same Wi-Fi, open the address shown in Bae, Settings > Connection > Phone app, to control it."
        $bouton.Text = "Close"
        $bouton.Enabled = $true
        Maj-Liste
        return
    }
    $script:courante = $i
    $script:mode = "pret"
    $e = $Etapes[$i]
    $titre.Text = ("Step {0} of {1}: {2}" -f ($i + 1), $Etapes.Count, $e.Titre)
    $texte.Text = $e.Avant
    $aFaire.Visible = $false
    $bouton.Text = "Run this step"
    $bouton.Enabled = $true
    Maj-Liste
}

function Lancer {
    $e = $Etapes[$script:courante]
    $script:sortie = Join-Path $Work ("assistant-" + $e.Id + ".txt")
    if (Test-Path $script:sortie) { Remove-Item -Force $script:sortie }
    $script:lu = 0
    $script:mode = "encours"
    $titre.Text = ("Step {0} of {1}: {2}" -f ($script:courante + 1), $Etapes.Count, $e.Titre)
    $texte.Text = $e.Avant
    $bouton.Text = "Working" + [char]0x2026
    $bouton.Enabled = $false
    $aFaire.Visible = $false
    $journal.AppendText("`r`n=== " + $e.Titre + " ===`r`n")
    $argv = @("-NoProfile", "-ExecutionPolicy", "Bypass", "-File", "`"$Setup`"", "-Step", $e.Id, "-Work", "`"$Work`"")
    $script:proc = Start-Process -FilePath powershell.exe -ArgumentList $argv -WindowStyle Hidden -PassThru -RedirectStandardOutput $script:sortie
    [void]$script:proc.Handle   # garde le handle, sinon ExitCode revient vide
    Maj-Liste
    $minuteur.Start()
}

function Lire-Sortie {
    if (-not $script:sortie -or -not (Test-Path $script:sortie)) { return }
    $neuf = ""
    try {
        $fs = [IO.File]::Open($script:sortie, "Open", "Read", "ReadWrite")
        try {
            [void]$fs.Seek($script:lu, "Begin")
            $sr = New-Object IO.StreamReader($fs, [Text.Encoding]::Default)
            $neuf = $sr.ReadToEnd()
            $script:lu = $fs.Position
        } finally { $fs.Close() }
    } catch { return }
    if (-not $neuf) { return }
    $journal.AppendText(($neuf -replace "`r?`n", "`r`n"))
    foreach ($l in ($neuf -split "`r?`n")) {
        if ($l -like "HUMAN:*") {
            $aFaire.Text = Traduire $l.Substring(6).Trim()
            $aFaire.Visible = $true
        }
    }
}

$minuteur = New-Object Windows.Forms.Timer
$minuteur.Interval = 400
$minuteur.Add_Tick({
    Lire-Sortie
    if ($script:proc -and $script:proc.HasExited) {
        $minuteur.Stop()
        Start-Sleep -Milliseconds 300
        Lire-Sortie
        $code = $script:proc.ExitCode
        $script:proc = $null
        $e = $Etapes[$script:courante]
        if ($null -eq $code) {
            # Code de sortie perdu par Windows : on se fie à l'état enregistré et au journal.
            if ((Get-Faites).ContainsKey($e.Id)) { $code = 0 }
            elseif ($journal.Text -match "Run this step again when it is done\.\s*$") { $code = 3 }
            else { $code = 2 }
        }
        if ($code -eq 0) {
            $journal.AppendText("-> step succeeded`r`n")
            $suivante = Prochaine
            if ($aFaire.Visible) {
                # Une consigne reste à suivre avant la suite : on l'affiche et on attend.
                $script:mode = $(if ($suivante -lt 0) { "fini" } else { "attente" })
                $titre.Text = $(if ($suivante -lt 0) { "It's installed!" } else { "Your turn: " + $e.Titre + " done" })
                $texte.Text = $(if ($suivante -lt 0) { "Bae best bae cuisine is running on the robot." } else { "Do what is shown below, then continue." })
                $bouton.Text = $(if ($suivante -lt 0) { "Close" } else { "Done, continue" })
                $bouton.Enabled = $true
                Maj-Liste
            } else { Afficher-Etape }
        } elseif ($code -eq 3) {
            $script:mode = "attente"
            $titre.Text = "Your turn: " + $e.Titre
            $texte.Text = "The wizard needs you to do something. Do it, then try again: it will pick this step up again."
            $aFaire.Visible = $true
            $bouton.Text = "Done, try again"
            $bouton.Enabled = $true
        } else {
            $script:mode = "erreur"
            $titre.Text = "Safety stop: " + $e.Titre
            $stop = ($journal.Lines | Where-Object { $_ -like "STOP:*" } | Select-Object -Last 1)
            $raison = $(if ($stop) { $stop.Substring(5).Trim() } else { "code $code" })
            $texte.Text = "The wizard stopped for safety ($raison).`r`nYou can try again. If the error comes back, open the guide at the bottom left, along with the log $Work\setup-log.txt."
            $aFaire.Visible = $false
            $bouton.Text = "Try again"
            $bouton.Enabled = $true
        }
    }
})

$bouton.Add_Click({
    switch ($script:mode) {
        "accueil" {
            if (-not $accord.Checked) { [void][Windows.Forms.MessageBox]::Show("Tick the box to confirm you understand the risks.", "Bae"); return }
            Mode-Etape; Afficher-Etape
        }
        "pret" { Lancer }
        "attente" { if ((Prochaine) -ne $script:courante) { Afficher-Etape } else { Lancer } }
        "erreur" { Lancer }
        "fini" { $f.Close() }
    }
})

$f.Add_FormClosing({
    param($s, $ev)
    if ($script:proc -and -not $script:proc.HasExited) {
        $r = [Windows.Forms.MessageBox]::Show("A step is running. If the robot is being written to, closing now can damage it.`r`n`r`nClose anyway?", "Bae", "YesNo", "Warning")
        if ($r -ne "Yes") { $ev.Cancel = $true }
    }
})

# Accueil
$titre.Text = "Welcome"
$deja = (Get-Faites).Count
$texte.Text = $(if ($deja -gt 0) { "An installation has already started: the wizard will pick up where it left off.`r`n`r`n" } else { "" }) +
    "This wizard installs Bae best bae cuisine (English version) on a Monsieur Cuisine Connect SKMC 1200 (revisions A1, B2, C3, D4 and E5 tested). Allow 1 to 2 hours. SKMC 1100: do not run it.`r`n`r`n" +
    "You need:`r`n" +
    "   " + [char]0x2022 + "  this Windows 10 or 11 PC, connected to the internet;`r`n" +
    "   " + [char]0x2022 + "  a USB-A male to USB-A male cable;`r`n" +
    "   " + [char]0x2022 + "  a small Torx screwdriver, for the cover under the robot.`r`n`r`n" +
    "Honestly, you should know:`r`n" +
    "   " + [char]0x2022 + "  the robot has to be rooted: a mistake can leave its tablet unusable;`r`n" +
    "   " + [char]0x2022 + "  the Lidl warranty may no longer apply;`r`n" +
    "   " + [char]0x2022 + "  the wizard backs up the original robot before writing anything, and stops at the slightest doubt.`r`n`r`n" +
    "At each step, it tells you what to do (unplug, switch on, tap the screen). It never runs the motor or heats."
$bouton.Text = "Start"
Maj-Liste
$f.Add_Shown({ $f.Activate() })
[void]$f.ShowDialog()
