# Contributing to Fita

Thanks for your interest. Issues and pull requests can be in English or Portuguese. *Pode escrever em português.*

## Where to start

- Issues labeled [`good first issue`](https://github.com/Henriquehoff4/fita/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) are small and say which files to touch.
- For anything large, open an issue first so we can agree on the approach before you spend time on it.

If a site stopped working, first try the same link with the latest yt-dlp on the command line. If it fails there too, the fix belongs in [yt-dlp](https://github.com/yt-dlp/yt-dlp/issues).

## Setting up

You need Windows 10 or 11 and Node.js 22 or newer.

```
git clone https://github.com/Henriquehoff4/fita
cd fita
npm install
npm start
```

To work on the interface alone, `npm run dev:ui` opens it in the browser with sample data and works on any operating system. So do `npm run typecheck` and `npm test`.

## Before you open a pull request

- `npm run typecheck` and `npm test` pass. GitHub runs both for every pull request.
- If you changed how downloads work, run `npm run test:e2e` too. It downloads real videos, so it needs internet and `ffprobe` in your `PATH`.
- One subject per pull request.
- A bug fix comes with a test that fails without it.
- Interface changes come with a before and after screenshot.
- Say how you tested it.

If you used an AI tool, that is fine, as long as you read the code, tested it and can explain it.

## Things to keep in mind

- **Text on screen needs both languages.** Write `t('English text')` and add the Portuguese to `src/shared/pt-BR.ts`; `npm run typecheck` fails if it is missing. If you do not speak Portuguese, write the English and say so in the pull request.
- Fita never offers a quality the video does not have, and shows the size before you choose.
- Pure logic goes in `src/shared`, without Electron or file access, so that it can be tested.
- Tools downloaded by the app are always checked against the published SHA-256.
- Accounts, cloud features, video editing and whole playlists are out of scope for now.

## Reporting a security problem

Please do not open a public issue. Use [private vulnerability reporting](https://github.com/Henriquehoff4/fita/security/advisories/new).

## License

By contributing, you agree that your work is released under the [MIT License](LICENSE).
