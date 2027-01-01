# concats

**concats** turns a list of values, such as JIRA issue keys, into one line you can paste into JQL, SQL or anything else.

🔗 Live: [https://dave-donnelly-concats.netlify.app/](https://dave-donnelly-concats.netlify.app/)

## Features

* The result updates as you type or paste
* Five fields control how the list is joined, and are remembered between visits
* One-click presets for commas, SQL IN and Jira linked issues
* Light and dark modes: follows your device until you pick one with the sun or moon icon
* Works on desktop and mobile
* A cat that grows a stripe for every item

Values are split on spaces and new lines. Your list never leaves the browser and isn't saved.

## Joining a list

The fields, in the order they appear on the page:

| Field | What it does |
| --- | --- |
| Start | Added once, at the start of the line |
| Prefix | Added before every item |
| Delimiter | Added between items |
| Suffix | Added after every item |
| End | Added once, at the end of the line |

Each preset fills in all five fields, which you can then edit. With the items `A` and `B`:

| Preset | Result |
| --- | --- |
| Commas | `A,B` |
| SQL IN | `IN ('A','B')` |
| Jira linked issues | `(issue in linkedIssues('A') OR issue in linkedIssues('B'))` |

Presets are defined in `src/concat.ts`, and each needs a matching button in `index.html`.

## Development

Needs Node.js 22.13 or later.

```bash
npm install
npm run dev      # start the dev server
npm test         # run the tests
npm run lint     # lint
npm run build    # type-check and build to dist/
```

## How it's built

Plain TypeScript and CSS, built with [Vite](https://vite.dev). There are no runtime dependencies. The build puts the script, styles and fonts inside `index.html`, so the page loads in a single request.

```plaintext
├── index.html          # Page markup
├── src/
│   ├── concat.ts       # Turns the list into the result
│   ├── main.ts         # Connects the page to concat.ts
│   ├── theme.ts        # Light and dark mode button
│   ├── style.css
│   └── fonts/
├── public/             # Icons and web manifest
├── vite.config.ts      # Includes the inlining step
└── netlify.toml        # Netlify build settings
```

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---
