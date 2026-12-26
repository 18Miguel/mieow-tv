# Installing MiEOW TV

There is no ready-made package to download: you build the app and sign it yourself. A Samsung TV only accepts apps signed with a certificate that lists that TV.

These steps are for Windows, with the build running in Ubuntu through WSL2. On a Mac, follow [the Tizen package's own guide](https://github.com/kromatv/react-native-tv/tree/main/packages/react-native-tizen#quick-start) for the tools and the certificate. MiEOW TV has not been built on a Mac.

Commands run in the Ubuntu terminal unless a step says PowerShell.

## What you need

- A Samsung TV with Tizen 6.0 or newer. Only a 2024 S93D with Tizen 9 has been tested.
- A Jellyfin server with Quick Connect. See [the server guide](server.md).
- A Samsung account, for the certificate.
- The TV and the computer on the same network.

## 1. Prepare the computer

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

3. Install [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download) for Linux (`web-cli` 6.1) as a normal user, in `~/tizen-studio`. With its package manager, add `IOT-Headed-6.0-NativeAppDevelopment-CLI` and `NativeToolchain-Gcc-14.2`. The 6.0 package is right for newer TVs too: it sets the oldest Tizen the app runs on.

4. Get the code:

   ```sh
   git clone https://github.com/18Miguel/mieow-tv.git ~/mieow-tv
   cd ~/mieow-tv
   pnpm install --frozen-lockfile
   ```

## 2. Prepare the TV

1. On the TV, open Apps and type `12345` on the remote.
2. Turn Developer mode on and enter the computer's IP address on your network. Use the address of Windows, not of Ubuntu.
3. Restart the TV.
4. Find the TV's IP address in its network settings. Then read its ID (DUID), with that address in place of `TV_IP`:

   ```sh
   pnpm exec rn-tizen devices --connect TV_IP
   ```

## 3. Make a certificate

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

## 4. Build and install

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

## Updating

```sh
cd ~/mieow-tv
git pull
pnpm install --frozen-lockfile
```

Then build and install again.

## Editing in Windows, building in Ubuntu

If your checkout is in Windows, copy it into Ubuntu before each build. From PowerShell, with your own path:

```powershell
wsl -d Ubuntu -- bash -lc 'cd ~/mieow-tv && rsync -a --delete --exclude node_modules --exclude dist --exclude .expo --exclude .git --exclude /tizen /mnt/c/path/to/mieow-tv/ ./ && pnpm install --frozen-lockfile'
```

`--delete` removes anything in the Ubuntu folder that is not in Windows, apart from the excluded folders.

## When it fails

`pnpm run doctor` lists whatever the computer is missing.

| Symptom | Cause and fix |
|---|---|
| The TV refuses the connection | It takes one connection at a time. Release the Windows one: `sdb disconnect TV_IP`. Otherwise Developer mode has an old address for the computer. |
| `Tizen Studio not found`, though it is there | The command-line installer leaves out `~/tizen-studio/sdk.version`. Any file with that name satisfies the check. |
| `Unable to find ICU` | `libicu-dev` is missing in Ubuntu. |
| Tizen's package manager wants `python3.8` | Only its debugger does. Empty placeholder packages of that name satisfy it. |
| Certificate Manager closes silently in Windows | Its launcher is broken. Start it with Java, below. |
| Variables come out empty in `wsl ... sh -c` | WSL expands `$` first. Send the script on stdin to `bash -s`. |

To start Certificate Manager with Java, run this in PowerShell from the Tizen Studio folder:

```powershell
Start-Process "$PWD\jdk\bin\javaw.exe" -WorkingDirectory "$PWD\tools\certificate-manager" -ArgumentList '-Xmx512m','-jar',"plugins\$((Get-ChildItem tools\certificate-manager\plugins\org.eclipse.equinox.launcher_*.jar).Name)"
```

## Taking screenshots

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
