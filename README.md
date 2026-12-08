<p align="center"><img src="icons/icon-128.png" width="72" height="72" alt=""></p>
<h1 align="center">Tyler</h1>
<p align="center">A quieter web. Block the websites you choose.</p>
<p align="center"><a href="#install-locally">Install</a> · <a href="#how-it-works">How it works</a> · <a href="#privacy">Privacy</a></p>

<p align="center"><img src="docs/popup.png" width="344" alt="Tyler’s violet popup with Scout the snail, a blocklist text field, and a Save list button"></p>

## Install locally

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `tyler` folder.
3. Open Tyler from the Extensions menu. Enter one domain per line and click **Save list**.

## How it works

The list starts empty. Entering `youtube.com` also blocks `www.youtube.com` and other subdomains. If you paste a full URL, Tyler uses its domain and ignores the path. Blocking applies when a tab navigates, including within an already-open site and when a page is served from a service-worker cache. Blocked navigations show a **Blocked by Tyler** page. Tyler does not close an idle tab or block content embedded on another site. To unblock a site, remove its line and save again.

[Preview the block page in dark mode](docs/blocked.png).

## Privacy

The list stays in your browser profile. Tyler uses Chromium’s built-in blocking rules and the `webNavigation` permission to check top-level navigation URLs against your list locally. It does not read page contents, store browsing history, or send data anywhere.

## Development

Run `node --test` from this directory to test domain parsing, blocking rules, and navigation handling.

## Design

The popup and block page use [Sidecut](https://github.com/shrivara/sidecut-theme), a theme inspired by [Panic](https://panic.com/). See the [bundled version](theme/VERSION). The violet banner stars Scout, Tyler’s original scarf-wearing snail. [Bricolage Grotesque](theme/fonts/Bricolage-Grotesque-OFL.txt) and [Source Sans 3](theme/fonts/Source-Sans-3-OFL.txt) are bundled locally under the SIL Open Font License.
