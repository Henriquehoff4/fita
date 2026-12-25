# Fita

[![CI](https://github.com/Henriquehoff4/fita/actions/workflows/ci.yml/badge.svg)](https://github.com/Henriquehoff4/fita/actions/workflows/ci.yml)

[Português](README.pt-BR.md)

Download a video from social media by pasting its link. Fita is a Windows desktop app built on yt-dlp, with a simple mode, an advanced mode, a queue, a history and one-click yt-dlp updates.

The interface is in English and Brazilian Portuguese, and follows the language of Windows.

## Screenshots

![Simple mode, with the queue on the side](docs/screenshots/en/download.png)

![Advanced mode, with resolution, codecs and bitrate](docs/screenshots/en/advanced.png)

![Download history](docs/screenshots/en/history.png)

Taken with sample data.

## Install

Download it from [Releases](https://github.com/Henriquehoff4/fita/releases):

- `Fita.Setup.1.0.0.exe`: installer.
- `Fita-1.0.0-portatil.exe`: portable, nothing to install.

The app is not code signed, so SmartScreen may warn you the first time. Choose "More info" and then "Run anyway".

## Tools it needs

Fita uses yt-dlp, ffmpeg and Deno. It looks for its own copies in `%APPDATA%\fita\bin` first, and then in the Windows `PATH`.

If yt-dlp or ffmpeg is missing, the app tells you and can install it from the Settings screen, checking the SHA-256 published with the file. YouTube needs Deno to offer every quality. Install it with `winget install DenoLand.Deno`.

## Build from source

You need Windows and Node.js 22 or newer.

```
npm install
npm start
```

| Command | What it does |
| --- | --- |
| `npm run dev:ui` | Opens the interface in the browser with sample data |
| `npm run typecheck` | Checks the TypeScript types |
| `npm test` | Tests formats, arguments, progress and error handling |
| `npm run test:e2e` | The real app downloading real videos, checked with ffprobe. Needs internet and ffprobe in the `PATH` |
| `npm run dist` | Builds the installer and the portable version into `release/` |

`npm run dev:ui` is the quickest way to work on the interface, because it needs neither yt-dlp nor ffmpeg.

## Structure

- `src/shared`: pure logic. Formats, presets, advanced mode, yt-dlp arguments, progress and errors.
- `src/main`: main process. Tools, queue, analysis, history and IPC.
- `src/renderer`: the React interface.
- `tests`: unit and end-to-end tests.

## Your data

Settings, history and tools live in `%APPDATA%\fita`. The history keeps the title, link, thumbnail and file path, and none of it leaves your PC. "Usar login do navegador" (use the browser's login) is off by default. When it is on, yt-dlp reads the cookies of the browser you choose and sends them to the video's site.

Only download what you have the right to use.

## Contributing

Issues and pull requests are welcome, in English or Portuguese. Start with [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE). Fita does not bundle yt-dlp or ffmpeg. The app downloads them when you install them, and each has its own license (yt-dlp: Unlicense; the ffmpeg build used: GPL).
