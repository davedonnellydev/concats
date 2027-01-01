# concats

**concats** turns a list of values, such as JIRA issue keys, into one line you can paste into JQL, SQL or anything else.

🔗 Live: [https://dave-donnelly-concats.netlify.app/](https://dave-donnelly-concats.netlify.app/)

## Features

* The result updates as you type or paste
* Set a prefix, suffix and delimiter for the items, and a start and end for the whole line
* One-click presets for commas, SQL `IN ('A','B')` and Jira `issue in linkedIssues('A') OR …`
* Your settings are remembered between visits
* Light and dark themes, on desktop and mobile
* A cat that grows a stripe for every item

Values are split on spaces and new lines. Your list never leaves the browser and isn't saved.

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
│   ├── style.css
│   └── fonts/
├── public/             # Icons and web manifest
├── vite.config.ts      # Includes the inlining step
└── netlify.toml        # Netlify build settings
```

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---
