📱 ADB Mirror – Cinnamon Applet by ede

Version: 2.0 
Autor: ede 
Lizenz: MIT 
© 2025 ede

Ein Cinnamon‑Applet für Linux Mint, mit dem du dein Android‑Gerät per ADB verbinden und den Bildschirm direkt auf dem Desktop spiegeln kannst – inklusive Screenrecording, Rotation, APK‑Installation und Geräteinfos.

---

🔧 Funktionen

- ADB‑Verbindung via USB oder WLAN (IP)
- Bildschirmspiegelung mit scrcpy inkl.:
  - Auflösung, Bitrate, FPS
  - Fullscreen‑Modus
  - Rotation erzwingen
  - Audio‑Spiegelung
  - Screenrecording
- APK‑Installationen direkt vom PC
- Geräteinfo anzeigen (Modell, Android‑Version, Root‑Status, IP)
- Log‑Viewer
- Branding und Design mit eigenem Icon

---

📦 Installation

1. Abhängigkeiten installieren:
   `bash
   sudo apt install android-tools-adb scrcpy gvfs gvfs-backends
   `

2. Applet installieren:
   - Ordner adb-mirror@ede nach ~/.local/share/cinnamon/applets/ kopieren
   - Enthält:
     - metadata.json
     - settings-schema.json
     - applet.js
     - stylesheet.css
     - icon.png (optional eigenes Icon)

3. Cinnamon neu laden:
   - Alt + F2 → r → Enter

4. Applet hinzufügen:
   - Rechtsklick auf Panel → „Applet hinzufügen“ → „ADB Mirror by ede“ auswählen

---

⚙️ Einstellungen

- Geräte‑IP für WLAN‑Verbindung
- scrcpy‑Parameter: Auflösung, Bitrate, FPS, Fullscreen, Rotation, Audio, Record‑Pfad
- APK‑Installationen über Dateiauswahl
- Geräteinfo über ADB‑Shell

---

🧠 Hinweise

- USB‑Debugging am Handy aktivieren
- Bei WLAN‑Verbindung: einmalig adb tcpip 5555 per USB ausführen
- scrcpy muss mit Audio‑Support kompiliert sein (Mint‑Paket unterstützt das)
- Root‑Status wird über which su geprüft

---

💚 Entwickelt von ede

Dieses Applet wurde mit Liebe für Linux Mint gebaut. 
Wenn du Ideen, Feedback oder Erweiterungswünsche hast – melde dich gern!

---

Wenn du willst, kann ich dir auch noch ein GitHub‑Release‑Text oder eine kleine Webseite für dein Applet schreiben. Sag einfach Bescheid!
