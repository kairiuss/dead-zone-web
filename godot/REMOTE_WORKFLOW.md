# Build DEAD ZONE without a local computer

The `godot-migration` branch includes a GitHub Actions workflow at `.github/workflows/godot-web-build.yml`.

## Run it from an iPhone
1. Open the repository in Safari or the GitHub app.
2. Select the `godot-migration` branch.
3. Open **Actions**.
4. Select **DEAD ZONE — Godot Web Build**.
5. Tap **Run workflow** and confirm the branch.
6. When the run finishes, open the run and download the `dead-zone-godot-web` artifact.

The workflow exports a browser build; it does not create a signed iOS app. The artifact must be hosted on a web server to run reliably in Safari. Native iOS export/signing still requires Apple's build and signing environment.
