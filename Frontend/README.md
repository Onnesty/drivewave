# DriveWave

DriveWave is a music library and player designed to let a person keep one shared playlist in cloud storage while listening from multiple devices. Its Google Drive page is intended to work like a shared file workspace: Drive holds the centralized playlist, and each connected device keeps its own local music repository in sync with it.

Changes to the shared playlist should not silently alter a device's local collection. When a change would add or remove music locally, DriveWave should show the proposed change and ask that device's user to approve it. This gives the playlist a shared source of truth while leaving each device in control of its local files.

## Product goals

- **One shared playlist:** Keep the canonical playlist in a user-controlled cloud location so it can be accessed from multiple devices.
- **Device-owned local repositories:** Each device maintains its own local music files and listening data.
- **Review before applying changes:** Present proposed additions and removals to the user on each device. Apply approved changes locally; keep unapproved changes pending.
- **Predictable synchronization:** Make it clear which changes came from the shared playlist, which are pending review, and which have been applied on the current device.
- **Local-first playback:** Play music from the device's repository so listening does not depend on streaming every track from cloud storage.

The approval flow is central to DriveWave's intended synchronization model. It is meant to provide the convenience of a shared cloud library while avoiding automatic, immediate changes to local repositories.

## Current app capabilities

DriveWave is under active development. The current app provides:

- Selection and browsing of a local music folder, including its subfolders.
- Search within the current local folder.
- Local audio playback with play, pause, seek, next-track, background playback, and lock-screen controls where supported.
- Random playback and least-played track selection within the current folder.
- Confirmed deletion of local music files.
- A Settings screen for reviewing listening queues and resetting the selected folder and queue data.
- Google sign-in and a Drive page for browsing folders and listing supported music files.

The centralized playlist, cross-device synchronization, per-device change review, and approval workflow are product goals; they are not implemented yet. The current Drive page does not download, add, delete, or play Drive files in the local library.

## Intended synchronization model

1. A user maintains the shared playlist in Google Drive.
2. A device compares that playlist with its local repository.
3. DriveWave presents the changes needed to bring that device in line, such as adding or removing tracks.
4. The user reviews and approves or declines those changes on that device.
5. Approved changes are applied locally. Declined changes remain unapplied on that device and do not silently remove or add local files.

The shared playlist describes the desired collection; each device's local repository records what that device actually has. This separation is intended to support different user choices and available storage on different devices.

## Local music and listening data

The current local library reads from a folder selected through the system folder picker; it does not copy music into a separate library. Supported formats are determined by the `audio-extensions` package, with M4A added by the app.

Listening counts and the selected folder URI are stored in the app's documents directory. DriveWave uses these counts to choose randomly among tracks with the lowest play count. This listening data is currently local to the device.

## Privacy and access

- Local music stays in the folder selected by the user.
- Google Drive access uses the read-only Drive scope in the current implementation.
- The Google access token is stored on-device with Expo SecureStore.
- Development event and error logs go to the development console. The app does not currently include a remote analytics service.

The planned synchronization workflow will require carefully scoped cloud access and clear per-device consent before local files are changed.

## Development

DriveWave is built with Expo, React Native, TypeScript, and Expo Router. Google Sign-In and SecureStore use native modules, so development requires a custom development build rather than Expo Go.

Install dependencies from the `Frontend` directory:

```sh
npm install
```

Start Metro for an installed development build:

```sh
npx expo start --dev-client
```

The project includes an EAS development profile for Android builds:

```sh
npx eas-cli build --platform android --profile development
```

Install the resulting build on the device before connecting it to the development server.

### Google Sign-In setup

Google Drive browsing requires a Google OAuth configuration for the app's Android or iOS application identifier and a web OAuth client ID. Enable the Google Drive API and configure consent for the read-only Drive scope used by the app. Native configuration changes require a new development build.

## Project structure

```text
Frontend/
├── src/app/                 Expo Router routes and navigation
├── src/components/          Music, Drive, settings, and player screens
├── services/                File management, audio, Google Drive, and logging
├── theme/                   Shared colors and typography
└── assets/Images/           App icons and interface artwork
```
