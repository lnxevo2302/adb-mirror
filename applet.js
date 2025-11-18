const Applet = imports.ui.applet;
const St = imports.gi.St;
const PopupMenu = imports.ui.popupMenu;
const GLib = imports.gi.GLib;
const Util = imports.misc.util;
const Main = imports.ui.main;
const Settings = imports.ui.settings;
const Gtk = imports.gi.Gtk;
Gtk.init(null);
const ByteArray = imports.byteArray;

class AdbMirrorApplet extends Applet.TextIconApplet {
  constructor(metadata, orientation, panel_height, instance_id) {
    super(orientation, panel_height, instance_id);
    this.setAllowedLayout(Applet.AllowedLayout.BOTH);

    this.setIconSymbolicName("smartphone");
    this.setLabel("ADB Mirror");

    this.settings = new Settings.AppletSettings(this, metadata.uuid, instance_id);
    this.settings.bind("deviceIp", "deviceIp");
    this.settings.bind("scrcpyResolution", "scrcpyResolution");
    this.settings.bind("scrcpyBitrate", "scrcpyBitrate");
    this.settings.bind("scrcpyWindowTitle", "scrcpyWindowTitle");
    this.settings.bind("scrcpyNoControl", "scrcpyNoControl");
    this.settings.bind("scrcpyAudio", "scrcpyAudio");
    this.settings.bind("scrcpyMaxFps", "scrcpyMaxFps");
    this.settings.bind("scrcpyFullscreen", "scrcpyFullscreen");
    this.settings.bind("scrcpyRecordPath", "scrcpyRecordPath");
    this.settings.bind("scrcpyOrientation", "scrcpyOrientation");

    this._logBuffer = [];
    this._buildMenu();
    this._refreshStatus();
  }

  on_applet_clicked() { this.menu.toggle(); }

  _buildMenu() {
    this.menu.removeAll();

    // Branding Header
    let header = new PopupMenu.PopupMenuItem("📱 ADB Mirror – entwickelt von ede ©2025");
    header.actor.reactive = false;
    header.actor.add_style_class_name("adb-header");
    this.menu.addMenuItem(header);

    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

    this._statusMenuItem = new PopupMenu.PopupMenuItem("Status: …");
    this._statusMenuItem.actor.reactive = false;
    this.menu.addMenuItem(this._statusMenuItem);

    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

    this._addAction("ADB-Server starten", () => this._run("adb", ["start-server"]));
    this._addAction("Geräte (USB) suchen", () => this._run("adb", ["devices"]));
    this._addAction("Mit IP verbinden", () => this._run("adb", ["connect", this.deviceIp.trim()]));

    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

    this._addAction("Mirror starten (scrcpy)", () => this._startScrcpy());
    this._addAction("Mirror stoppen", () => this._run("pkill", ["-f", "scrcpy"]));

    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

    this._addAction("APK installieren…", () => this._installApk());
    this._addAction("Geräteinfo anzeigen", () => this._deviceInfo());

    this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

    this._addAction("Logs anzeigen", () => this._showLogs());
    this._addAction("Status aktualisieren", () => this._refreshStatus());
  }

  _addAction(label, callback) {
    let item = new PopupMenu.PopupMenuItem(label);
    item.connect("activate", callback);
    this.menu.addMenuItem(item);
  }

  _run(cmd, args = []) {
    let [ok, out, err, exit] = GLib.spawn_sync(null, [cmd, ...args], null, GLib.SpawnFlags.SEARCH_PATH, null);
    let stdout = out ? ByteArray.toString(out) : "";
    let stderr = err ? ByteArray.toString(err) : "";
    this._appendLog(`${cmd} ${args.join(" ")}\n${stdout}\n${stderr}`);
    return { stdout, stderr, exit };
  }

  _appendLog(line) {
    const timestamp = GLib.DateTime.new_now_local().format("%H:%M:%S");
    this._logBuffer.push(`[${timestamp}] ${line}`);
    if (this._logBuffer.length > 200) this._logBuffer.shift();
  }

  _buildScrcpyArgs() {
    const args = ["scrcpy", "--window-title", this.scrcpyWindowTitle || "Phone Mirror"];
    if (this.scrcpyResolution) args.push("--max-size", this.scrcpyResolution);
    if (this.scrcpyBitrate) args.push("--bit-rate", this.scrcpyBitrate);
    if (this.scrcpyNoControl) args.push("--no-control");
    if (!this.scrcpyAudio) args.push("--no-audio");
    if (this.scrcpyMaxFps) args.push("--max-fps", this.scrcpyMaxFps);
    if (this.scrcpyFullscreen) args.push("--fullscreen");
    if (this.scrcpyRecordPath) args.push("--record", this.scrcpyRecordPath);
    if (this.scrcpyOrientation) args.push("--lock-video-orientation", this.scrcpyOrientation);
    return args;
  }

  _startScrcpy() {
    Util.spawn(this._buildScrcpyArgs());
    Main.notify("ADB Mirror", "scrcpy gestartet");
  }

  _installApk() {
    let dialog = new Gtk.FileChooserDialog({ title: "APK wählen", action: Gtk.FileChooserAction.OPEN });
    dialog.add_button("Öffnen", Gtk.ResponseType.OK);
    dialog.add_button("Abbrechen", Gtk.ResponseType.CANCEL);
    if (dialog.run() === Gtk.ResponseType.OK) {
      let apkPath = dialog.get_filename();
      this._run("adb", ["install", apkPath]);
      Main.notify("ADB Mirror", `APK installiert: ${apkPath}`);
    }
    dialog.destroy();
  }

  _deviceInfo() {
    let model = this._run("adb", ["shell", "getprop", "ro.product.model"]).stdout.trim();
    let manufacturer = this._run("adb", ["shell", "getprop", "ro.product.manufacturer"]).stdout.trim();
    let android = this._run("adb", ["shell", "getprop", "ro.build.version.release"]).stdout.trim();
    let ip = this._run("adb", ["shell", "ip", "addr", "show", "wlan0"]).stdout;
    let root = this._run("adb", ["shell", "which", "su"]).stdout.trim() ? "Ja" : "Nein";

    let info = `📱 Gerät: ${manufacturer} ${model}\nAndroid: ${android}\nGerootet: ${root}\nIP: ${ip}`;
    Main.notify("Geräteinfo", info);
    this._appendLog(info);
  }

  _refreshStatus() {
    let devs = this._run("adb", ["devices"]).stdout;
    this._statusMenuItem.label.text = `Status: ${devs.includes("device") ? "Verbunden" : "Nicht verbunden"}`;
  }

  _showLogs() {
    let text = this._logBuffer.join("\n");
    let dir =

_showLogs() {
    let text = this._logBuffer.join("\n");
    try {
      let dir = GLib.get_tmp_dir();
      let path = GLib.build_filenamev([dir, "adb-mirror-logs.txt"]);
      GLib.file_set_contents(path, text);
      Util.spawn(["xdg-open", path]);
    } catch (e) {
      Main.notify("Logs", "Konnte Logs nicht öffnen.");
    }
  }

  on_applet_removed_from_panel() {
    if (this.settings) this.settings.finalize();
  }
}

function main(metadata, orientation, panel_height, instance_id) {
  return new AdbMirrorApplet(metadata, orientation, panel_height, instance_id);
}
