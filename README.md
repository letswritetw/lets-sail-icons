# Lets Sail Icons

Pick an icon, a line color and a background for each top-level folder in the Obsidian file explorer. The 24 icons are built in. No icon pack or special theme is required.

[繁體中文說明](./README.zh-TW.md)

[Open Lets Sail Icons in the community directory](https://community.obsidian.md/plugins/lets-sail-icons)

## Getting started

1. Open Settings → Community plugins → Browse and search for **Lets Sail Icons**.
2. Select **Install**, then **Enable**.
3. Right-click a top-level folder and choose **Choose icon and background**. Pick an icon and color, then select **Save**.

Leave **Automatic background** on for a subtle tint, or turn it off to choose a separate background color. **Reset** restores the folder's original appearance. You can also manage all your folders in Settings → Lets Sail Icons.

## Compatibility

Designed for desktop, Obsidian 1.6.0 or later. Supports light and dark modes, including the default theme and [Lets Sail](https://community.obsidian.md/themes/lets-sail). The plugin changes only folders you customize. Other folders, nested folders and files keep their usual appearance. Themes or plugins that replace the file explorer or draw their own folder icons may conflict.

## Privacy and settings

The plugin works offline and makes no network requests. It stores selected folder names and colors in the vault's plugin settings. It does not read note contents. While enabled, it follows renamed folders and removes the saved choice when a folder is deleted or moved below the top level.

If you installed the earlier manual version, keep the same folder and preserve `data.json` when updating. To install manually, download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/letswritetw/lets-sail-icons/releases/latest) into `.obsidian/plugins/lets-sail-icons/`, reload the plugin list and enable Lets Sail Icons.

## Development

Run `npm ci`, `npm test` and `npm run build` with Node.js 20 or newer. The build checks the JavaScript syntax and copies the readable source from `src/plugin.js` to `main.js`. No third-party libraries are bundled.

Copyright © 2026 Let's Write · [MIT](LICENSE)
