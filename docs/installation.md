# Installing MiEOW TV

There are two ways. Both end with the same app.

| | Suits | Needs |
|---|---|---|
| [Install the ready-made package](#install-the-ready-made-package) | Anyone who wants to use the app | A computer or a phone, and a few minutes |
| [Build it yourself](#build-it-yourself) | Developers, and anyone who wants to change the app | Windows with Ubuntu, Tizen Studio, and time to set them up |

Choose one and stay with it. A Samsung TV only accepts apps signed with a certificate that lists that TV, and each way makes a certificate of its own. To change ways, you have to remove the app from the TV first, which loses its sign-in.

## What you need

- A Samsung TV with Tizen 9 or newer: models from 2025 on, and older ones that Samsung has updated. The TV's settings show its version, under Support, About This TV. **Only a 2024 S93D with Tizen 9 has been tested.** With Tizen 6.0 to 8.0, [build your own](#building-for-an-older-tv).
- A Jellyfin server with Quick Connect. See [the server guide](server.md).
- A Samsung account, for the certificate.
- The TV and the computer or phone on the same network.

## Install the ready-made package

[Apps2Samsung](https://github.com/Apps2Samsung/Apps2Samsung) puts apps on Samsung TVs. It makes the certificate, signs the package for your TV and installs it. It is a separate project, not part of MiEOW TV, and you sign in to your Samsung account through it.

### 1. Get Apps2Samsung

It runs on Windows, macOS, Linux, Android and iPhone. [Its own page](https://github.com/Apps2Samsung/Apps2Samsung#get-it) has the download for each. On Windows:

```powershell
winget install Apps2Samsung.Apps2Samsung
```

If Windows blocks it, see [When Apps2Samsung fails](#when-apps2samsung-fails) before you change any setting.

### 2. Turn on Developer mode

1. On the TV, open Apps and type `12345` on the remote. With Tizen 10, scroll down to App Settings first.
2. Turn Developer mode on and enter the IP address of the computer or phone that runs Apps2Samsung. Apps2Samsung shows it.
3. Restart the TV: hold the power button until the logo shows. Standby is not enough.

### 3. Install

1. Download the `.tpk` file from [the latest release](https://github.com/18Miguel/mieow-tv/releases/latest).
2. In Apps2Samsung, choose your TV.
3. Choose **Install a file…** and pick the `.tpk`.
4. Sign in to your Samsung account when it asks. It only asks the first time, then keeps the certificate for later installs.

Instead of downloading the file, you can add `https://github.com/18Miguel/mieow-tv` in Apps2Samsung, under Settings, Installing, Your sources. MiEOW TV then appears among its apps, and so do newer versions.

### 4. Sign in

Open MiEOW TV on the TV, enter your server's address, then approve the code in Jellyfin. [The server guide](server.md#quick-connect) says where.

### Updating

The app does not say when there is a new version. If you added the repository as a source, open **On the TV** in Apps2Samsung, which offers the update. Otherwise, download the new file and install it the same way. [The releases](https://github.com/18Miguel/mieow-tv/releases) say what changed.

An update keeps your sign-in as long as Apps2Samsung still has the same certificate. Before you move to another computer or phone, export the certificate in its settings, under Backup and diagnostics.

### When Apps2Samsung fails

| Symptom | Cause and fix |
|---|---|
| Windows does not let Apps2Samsung start | Smart App Control blocks programs that are not signed, and Apps2Samsung is not signed yet. Use it on a phone or another computer instead. Turning Smart App Control off also works, but it lowers the protection of the whole computer, and Windows may not let you turn it back on without a reset. |
| The TV is not found | Check that it is on, on the same network and without a VPN in between. Then add it by its IP address, which is in the TV's network settings. |
| The TV is found but refuses the install | Developer mode has another address, or the TV was not restarted after turning it on. |
| The install fails and the TV has Tizen 8 or older | The ready-made package needs Tizen 9. [Build your own](#building-for-an-older-tv). |
| "Author certificate not match" | The app on the TV was signed with another certificate. Remove it from the TV, then install again. |
| Samsung's sign-in page says "Access denied" | Firefox's strict protection causes this. Copy the sign-in link into another browser. |

[Its FAQ](https://github.com/Apps2Samsung/Apps2Samsung/wiki/FAQ) covers more. Report problems with installing there, and problems with the app itself [here](https://github.com/18Miguel/mieow-tv/issues).

## Build it yourself

These steps are for Windows, with the build running in Ubuntu through WSL2. On a Mac, follow [the Tizen package's own guide](https://github.com/kromatv/react-native-tv/tree/main/packages/react-native-tizen#quick-start) for the tools and the certificate. MiEOW TV has not been built on a Mac.

Commands run in the Ubuntu terminal unless a step says PowerShell.

### 1. Prepare the computer

1. Turn on virtualization in the BIOS, then install Ubuntu from PowerShell:

   ```powershell
   wsl --install -d Ubuntu
   ```

2. In Ubuntu, install the build tools. These are the package names in Ubuntu 26.04, the version used here:

   ```sh
   sudo apt update
   sudo apt install clang lld llvm libclang-rt-dev cmake ninja-build pkg-config ccache python3 git unzip zip rsync build-essential libicu-dev libreadline-dev dotnet-sdk-10.0 nodejs npm
   sudo npm install -g pnpm
   ```

   Node.js must be 22.13 or newer. Check with `node --version`, and if Ubuntu's is older, install a newer one from [nodejs.org](https://nodejs.org).

3. Install [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download) for Linux (`web-cli` 6.1) as a normal user, in `~/tizen-studio`. With its package manager, add `TIZEN-9.0-NativeAppDevelopment-CLI` and `NativeToolchain-Gcc-14.2`. The 9.0 package is right for newer TVs too: it sets the oldest Tizen the app runs on.

4. Get the code:

   ```sh
   git clone https://github.com/18Miguel/mieow-tv.git ~/mieow-tv
   cd ~/mieow-tv
   pnpm install --frozen-lockfile
   ```

### 2. Prepare the TV

1. On the TV, open Apps and type `12345` on the remote.
2. Turn Developer mode on and enter the computer's IP address on your network. Use the address of Windows, not of Ubuntu.
3. Restart the TV.
4. Find the TV's IP address in its network settings. Then read its ID (DUID), with that address in place of `TV_IP`:

   ```sh
   pnpm exec rn-tizen devices --connect TV_IP
   ```

### 3. Make a certificate

You do this once. The certificate expires, and Samsung issues both its parts.

1. In Windows, install Tizen Studio with the Samsung Certificate Extension.
2. Open Certificate Manager and create a Samsung profile, using the TV's DUID. It saves `author.p12` and `distributor.p12`.
3. Import both into Ubuntu, under any name you like. The script asks for the passwords you chose:

   ```sh
   bash scripts/import-certificate.sh /mnt/c/path/to/certificate CERTIFICATE_NAME
   ```

4. Check that nothing is missing:

   ```sh
   pnpm run doctor
   ```

Keep the certificate files outside the repository, and keep a copy. An update must be signed by the same author certificate. With a different one, you have to remove the installed app first, which loses its sign-in.

### 4. Build and install

1. Build the package:

   ```sh
   CMAKE_BUILD_PARALLEL_LEVEL=6 pnpm run package
   ```

   The first build takes about 15 minutes, and so does one after a native module or the React Native version changes. Others take about 30 seconds. The limit of 6 jobs keeps it inside 8 GB of memory.

   It is done when it prints the path of a `.tpk` file under `tizen/bin/Release/`.

2. Turn the TV on, then install the file. Replace the path and `TV_IP` with yours:

   ```sh
   pnpm exec rn-tizen install PATH_TO_TPK --device TV_IP --launch
   ```

   A tick beside `Install and launch` means the TV accepted the app. Look at the TV to see that it opened.

3. On the TV, enter your server's address, then approve the code in Jellyfin. [The server guide](server.md#quick-connect) says where.

### Updating your build

```sh
cd ~/mieow-tv
git pull
pnpm install --frozen-lockfile
```

Then build and install again.

### Installing a ready-made package with your own certificate

With the tools and the certificate in place, you can also install a `.tpk` from [the releases](https://github.com/18Miguel/mieow-tv/releases) without building it. The tool signs it again with your certificate, so it updates an app you built yourself and keeps its sign-in:

```sh
pnpm exec rn-tizen install PATH_TO_TPK --device TV_IP --launch
```

### Building for an older TV

The Tizen package can build for Tizen 6.0 and newer, but MiEOW TV has never been tried below Tizen 9.

1. In `app.json`, change `platform` from `9.0` to your TV's version, such as `7.0`.
2. With Tizen Studio's package manager, add the files for that version: `IOT-Headed-7.0-NativeAppDevelopment-CLI` for 6.0 to 7.0, or `TIZEN-8.0-NativeAppDevelopment-CLI` for 8.0. `pnpm run doctor` names the one that is missing.
3. [Build and install](#4-build-and-install) as usual.

Tizen 5.5 and older cannot run the app: Samsung blocks the kind of code it is made of.

### Editing in Windows, building in Ubuntu

If your checkout is in Windows, copy it into Ubuntu before each build. From PowerShell, with your own path:

```powershell
wsl -d Ubuntu -- bash -lc 'cd ~/mieow-tv && rsync -a --delete --exclude node_modules --exclude dist --exclude .expo --exclude .git --exclude /tizen /mnt/c/path/to/mieow-tv/ ./ && pnpm install --frozen-lockfile'
```

`--delete` removes anything in the Ubuntu folder that is not in Windows, apart from the excluded folders.

### When the build or its install fails

`pnpm run doctor` lists whatever the computer is missing.

| Symptom | Cause and fix |
|---|---|
| The TV refuses the connection | It takes one connection at a time. Release the Windows one: `sdb disconnect TV_IP`. Otherwise Developer mode has an old address for the computer. |
| `No TV is connected`, though it is on | Its address may have changed. Look it up in the TV's network settings and pass it with `--device`. |
| `Tizen Studio not found`, though it is there | The command-line installer leaves out `~/tizen-studio/sdk.version`. Any file with that name satisfies the check. |
| `Unable to find ICU` | `libicu-dev` is missing in Ubuntu. |
| Tizen's package manager wants `python3.8` | Only its debugger does. Empty placeholder packages of that name satisfy it. |
| Certificate Manager closes silently in Windows | Its launcher is broken. Start it with Java, below. |
| Variables come out empty in `wsl ... sh -c` | WSL expands `$` first. Send the script on stdin to `bash -s`. |

To start Certificate Manager with Java, run this in PowerShell from the Tizen Studio folder:

```powershell
Start-Process "$PWD\jdk\bin\javaw.exe" -WorkingDirectory "$PWD\tools\certificate-manager" -ArgumentList '-Xmx512m','-jar',"plugins\$((Get-ChildItem tools\certificate-manager\plugins\org.eclipse.equinox.launcher_*.jar).Name)"
```

### Taking screenshots

Only a development build can be captured. The picture leaves the film out, because the TV draws video separately.

The TV cannot reach Ubuntu inside WSL2, so point the build at the computer's own address, with it in place of `PC_IP`. In Ubuntu:

```sh
pnpm exec rn-tizen package --dev --device TV_IP --log-host PC_IP
```

Install it as above. Then, with the app open, run this in PowerShell from a checkout in Windows:

```powershell
pnpm exec rn-tizen screenshot --device TV_IP --out screenshot.png
```

Windows may ask to let Node.js through the firewall.

## Making a release

For the maintainer. GitHub builds the package, so no certificate leaves your computer.

1. Raise the version in `app.json` and `package.json`. Both must hold the same three numbers, such as `0.2.0`.
2. Commit and push to `main`. To shorten the next step, run [the Release workflow](https://github.com/18Miguel/mieow-tv/actions/workflows/release.yml) by hand on `main` first. From nothing, it takes about half an hour.
3. Tag that commit and push the tag:

   ```sh
   git tag v0.2.0
   git push origin v0.2.0
   ```

4. Wait for the draft among [the releases](https://github.com/18Miguel/mieow-tv/releases). A tag that does not match the version stops the build and says why.
5. Install the draft's `.tpk` on the TV, [with your own certificate](#installing-a-ready-made-package-with-your-own-certificate), and play something.
6. Write what changed in the draft, then publish it.

If the TV shows a problem, delete the draft and the tag, fix it, and tag again.
