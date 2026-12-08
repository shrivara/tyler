# Tyler

A small Chromium extension that blocks websites you choose. The list starts empty.

1. Open `chrome://extensions` and turn on **Developer mode**.
2. Click **Load unpacked** and choose the `tyler` folder.
3. Open Tyler from the Extensions menu. Enter one domain per line and click **Save list**.

Entering `youtube.com` also blocks `www.youtube.com` and other subdomains. If you paste a full URL, Tyler uses its domain and ignores the path. Blocking applies when a tab attempts to load a site, not to pages that are already open or content embedded on another site. To unblock a site, remove its line and save again.

The list stays in your browser profile. Tyler uses Chromium’s built-in blocking rules and does not read page contents or send data anywhere.

Run `node --test` from this directory to test list parsing and rule creation.

The popup uses the bundled [Paper Garden theme](theme/VERSION), inspired by [Town](https://www.town.com/). Scout, the scarf-wearing snail beside the quiet-hours sign, is an original mascot. [Zilla Slab](theme/fonts/Zilla-Slab-OFL.txt) and [DM Sans](theme/fonts/DM-Sans-OFL.txt) are bundled under the SIL Open Font License.
