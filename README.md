<p align="center"><img src="public/apex.svg" width="82" alt="Apex OS face"></p>
<h1 align="center">Apex OS</h1>
<p align="center"><strong>A custom web UI for CasaOS</strong><br>
Built on <a href="https://github.com/ReCasaOS/CasaOS-UI">ReCasaOS/CasaOS-UI</a>, based on the original work of the <a href="https://github.com/IceWhaleTech/CasaOS-UI">CasaOS UI team</a>.</p>
<p align="center"><a href="#layouts">Layouts</a> · <a href="#files">Files</a> · <a href="#apps-and-virtual-machines">Apps &amp; VMs</a> · <a href="#on-a-phone">Mobile</a> · <a href="#run-locally">Run locally</a> · <a href="#credits-and-license">Credits</a></p>

![New dashboard with six system metrics, Needs attention, shortcuts and the installed-app search](docs/screenshots/dashboard.webp)

Apex OS changes the dashboard you open in your browser. Your existing CasaOS services handle sign-in, apps, disks, files and virtual machines. This repository contains the Vue 3 frontend; it requires a compatible CasaOS installation for live use.

The dashboard screenshots use the local demo. On a real server, the cards, app list, available actions and metrics depend on installed modules, hardware and account permissions.

## Layouts

Open **Settings → Display → Dashboard style** or search Settings for `Dashboard style`. The choice follows your account.

- **New dashboard** puts CPU, memory, storage, networking, graphics and backups above system shortcuts. The **Needs attention** panel keeps alerts visible. Search filters your installed apps. You can also filter by running state or updates and sort the results.
- **Classic dashboard** puts widgets beside the app grid.
- **Desktop mode** opens tools in windows. Choose **Start → Look → Apex OS** to use your dashboard wallpaper with charcoal panels and orange accents. Start and Settings share the same font selection. Search stays local to apps and settings. New desktops pin Files, App Store, Virtual Machines and Statistics when your account has access. Existing desktops keep their pins, layout and selected look.

| Classic dashboard | Desktop mode |
| :---: | :---: |
| ![Classic app grid with clock, system status and storage widgets](docs/screenshots/classic.webp) | ![Desktop with an open system widget and the taskbar](docs/screenshots/desktop.webp) |

## Files

![Files grid showing folder artwork, photo thumbnails and storage use](docs/screenshots/files.webp)

Open **Files** or bookmark `/#/files?path=/DATA`. Click the path to type a location, use Back and Forward to revisit folders, or star a folder for one-click access. The sidebar also shows storage usage, Shared and Trash.

Switch to list view to compare sizes and modification dates. Selection follows you between views and through sorting. On a desktop, drag across items to select a group. Open a photo to step through the other images in that folder, or open a text file in the editor.

| List view and selection actions | Image preview |
| :---: | :---: |
| ![A selected folder and its floating file actions](docs/screenshots/list.webp) | ![Photo viewer with navigation, zoom and rotation controls](docs/screenshots/photo.webp) |

## Apps and virtual machines

Search the **App Store** by name or description. Open an app for details, or use **Custom Install** to configure an image, ports, volumes and environment variables. The demo simulates the catalog; it cannot install containers on your computer.

| App Store | Manual install |
| :---: | :---: |
| ![Catalog with app search and filters](docs/screenshots/store.webp) | ![Container image and tag fields with configuration sections](docs/screenshots/install.webp) |

**Virtual Machines** keeps the machine list visible while you inspect a guest. Use the plus and minus buttons for CPU and memory, or switch to storage, networking, USB and snapshots. Power actions depend on guest state and permissions.

![VM manager showing a paused guest, CPU and memory controls, and the machine list](docs/screenshots/vms.webp)

## On a phone

The dashboard uses bottom navigation. Files moves the sidebar into a drawer and keeps selection actions near your thumb. The VM picker sits above the active guest.

| Overview | Files | Selection | VM controls |
| :---: | :---: | :---: | :---: |
| ![Mobile dashboard](docs/screenshots/phone-home.webp) | ![Two-column folder grid](docs/screenshots/phone-files.webp) | ![Mobile list with selected item](docs/screenshots/phone-selection.webp) | ![Mobile guest picker and resource controls](docs/screenshots/phone-vm.webp) |

## Appearance

Use **Aa** in the toolbar or **Settings → Display → Font** to choose Inter, Manrope, IBM Plex Sans or JetBrains Mono. Fonts load locally and the choice stays in this browser. Under **Wallpaper → Configure**, choose the 4K Obsidian Silk background, a photograph, a solid color or your own image. Existing account preferences are preserved.

| Display settings | Wallpaper gallery |
| :---: | :---: |
| ![Display settings with font and dashboard style selectors](docs/screenshots/display.webp) | ![Obsidian Silk selected in the wallpaper gallery](docs/screenshots/wallpaper.webp) |

Hover over the face for a small swirl. Click it for the full-screen animation, then tap anywhere or press **Esc** to return. The animation respects reduced-motion preferences.

The redesigned sign-in page uses the server's existing authentication settings. If you have a recovery code, select the link under **Login** to switch the password field to a code field.

| Sign-in | Full-screen logo |
| :---: | :---: |
| ![Apex sign-in with the default wallpaper](docs/screenshots/login.webp) | ![Apex face in front of the full-screen wordmark](docs/screenshots/face.webp) |

## Run locally

Use Node.js 24 and pnpm 9.0.6. The demo uses a browser service worker and simulated data. Use a separate browser profile or origin for a live server.

```sh
git clone git@github.com:CyberBoyAyush/apex-os.git
cd apex-os
pnpm install --frozen-lockfile
pnpm exec vite --mode demo --host localhost --port 8080 --strictPort
```

Open [localhost:8080](http://localhost:8080). Try [Files](http://localhost:8080/#/files?path=/DATA), [App Store](http://localhost:8080/#/appstore) or [Virtual Machines](http://localhost:8080/#/vms) directly.

## Build for a CasaOS server

```sh
pnpm lint
pnpm exec vitest run
pnpm build
node mock/demo/check-build.mjs
```

### Keep Apex separate from ReCasaOS updates

[ReCasaOS v0.5.362](https://github.com/ReCasaOS/CasaOS-Install/blob/v0.5.362/release/components.env) uses [UI v0.4.367](https://github.com/ReCasaOS/CasaOS-UI/tree/fdf603840e9f8b63f6591061fa3c09d07e4ee5d2), the upstream commit behind Apex. Its Gateway v0.4.55 supports a separate web root. The updater can replace `/var/lib/casaos/www/` even when the upstream UI version stays the same.

1. Wait for any update to finish. Check `systemctl cat casaos-gateway` and `casaos-gateway -h`. The example assumes `/usr/bin/casaos-gateway` with no existing arguments and support for `-w`. Preserve any site-specific arguments and other drop-ins.
2. Copy only the contents of `build/sysroot/var/lib/casaos/www/` to a new root-owned directory such as `/opt/apex-os/releases/<commit>/www/`. Point `/opt/apex-os/current` at that release's `www` directory. Keep the stock UI and the backend configuration in place.
3. Create `/etc/systemd/system/casaos-gateway.service.d/90-apex-ui.conf` with the following contents:

```ini
[Unit]
RequiresMountsFor=/opt/apex-os

[Service]
ExecStart=
ExecStart=/usr/bin/casaos-gateway -w /opt/apex-os/current
```

4. Run `sudo systemctl daemon-reload` and `sudo systemctl restart casaos-gateway`. This briefly disconnects the dashboard. Verify `systemctl is-enabled casaos-gateway`, reload the existing URL, sign in, and check Files and system statistics.

**Rollback:** Move only `90-apex-ui.conf` out of the drop-in directory, reload systemd and restart the gateway. The default web root will serve the distribution's UI again.

**Later upgrades:** The separate web root keeps Apex pinned when ReCasaOS refreshes its own UI. Check for changes to the upstream UI, APIs, module assets and gateway flags after each upgrade. A Git pull updates source only; build and deploy each new Apex release separately.

For UI bugs, [open an Apex issue](https://github.com/CyberBoyAyush/apex-os/issues). Include the browser, viewport and steps to reproduce. Remove hostnames, tokens and private filenames from screenshots.

## Credits and license

**Thank you to the CasaOS UI team at IceWhale and every CasaOS contributor.** They created the [original dashboard](https://github.com/IceWhaleTech/CasaOS-UI) and the [CasaOS platform](https://github.com/IceWhaleTech/CasaOS) behind it. [alvins82](https://github.com/alvins82) and other fork contributors continued that work. The [ReCasaOS maintainers and contributors](https://github.com/ReCasaOS/CasaOS-UI/graphs/contributors) provided the Vue 3 foundation, dark theme, dashboard modes, management tools, tests and service integrations used here. See the [upstream project notes](https://github.com/ReCasaOS/CasaOS-UI/blob/fdf603840e9f8b63f6591061fa3c09d07e4ee5d2/README.md) and [history](CHANGELOG.md).

[CyberBoyAyush](https://github.com/CyberBoyAyush) maintains this independent UI customization. Apex changes the visual identity, responsive layouts, dashboard, file browser, app and VM controls, and local preview. CasaOS is a trademark of IceWhale. This project is independent of IceWhale and ReCasaOS and has no official endorsement.

- **Source:** [Apache License 2.0](LICENSE) and [upstream attribution and scope](NOTICE). Original copyright headers and commit history are retained.
- **Icons:** [Microsoft Fluent System Icons](https://github.com/microsoft/fluentui-system-icons) ([MIT](public/img/fluent-LICENSE.txt)), [Dashboard Icons](https://github.com/homarr-labs/dashboard-icons) ([license](public/img/demo/LICENSE.txt)) and [Lucide](public/licenses/lucide-vue-next.txt). Product names and logos belong to their owners.
- **Fonts:** [Inter](public/licenses/inter.txt), [Manrope](public/licenses/manrope.txt), [IBM Plex Sans](public/licenses/ibm-plex-sans.txt) and [JetBrains Mono](public/licenses/jetbrains-mono.txt) via Fontsource.
- **Photography:** [Unsplash License](https://unsplash.com/license). The [wallpaper catalog](src/components/wallpaper/wallpaperUtils.js) lists the source URLs for the four photographic additions.
