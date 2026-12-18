# VF-6 Machinist Calculator

A no-subscription, client-side speeds/feeds estimating PWA for inch units.

## Files
- `index.html` — app structure
- `styles.css` — responsive dark interface
- `app.js` — calculations, warnings, approach comparison, local saved setups
- `manifest.webmanifest` — install metadata
- `service-worker.js` — offline asset cache
- `icon.svg` — app icon

## Important calculation notes
- RPM = (SFM × 3.82) ÷ tool diameter
- Feed = RPM × flutes × chip load
- MRR = axial depth × radial width × feed
- Radial engagement = stepover ÷ diameter × 100 (or 100% when full slotting is selected)
- Axial engagement = axial depth ÷ diameter × 100

The built-in material SFM and chip-load values are generic editable placeholders, not manufacturer data or validated recommendations. The default example deliberately loads 1,000 RPM and 6 IPM as an illustrative trial. The displayed IPT and SFM are derived from those values.

This calculator models side milling and a simplified full-slot condition. It does not calculate plunging, drilling, ramping, trochoidal paths, tool deflection, horsepower, torque, chatter, coolant performance, or machine-specific limits. For full slotting, use slotting-specific manufacturer data. Always verify the real cutter, alloy, machine, holder, workholding, flute length, and setup. No result is guaranteed safe.

Saved presets use browser localStorage on the device/browser in which they were created. They do not automatically sync or back up.

## Host it securely to install as a PWA
A service worker requires HTTPS (or localhost for development). The easiest free static host is GitHub Pages:
1. Create/sign into a GitHub account and create a public repository, e.g. `vf6-machinist-calculator`.
2. Upload all six app files (including the manifest and service worker) to the repository root.
3. In repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
4. Wait for GitHub Pages to publish. Open the provided `https://...github.io/.../` address in Safari on your iPhone.
5. Test the app, reload it once while online so the service worker can cache its files, then turn on Airplane Mode and reopen it to test offline behavior.
6. In Safari, tap **Share → Add to Home Screen**. If offered, enable **Open as Web App**, then tap **Add**.

Do not assume offline use until the hosted HTTPS app has been loaded once and the airplane-mode test succeeds. iPhone Safari is the intended installation route. If you change app files later, increment the cache version in `service-worker.js` so installed copies refresh.
