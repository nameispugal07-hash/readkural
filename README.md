# readkural

[Open Kural · குறள்](https://readkural.netlify.app/)

Read all 1,330 Thirukkural couplets in 13 languages. The reader supports chapter search, bookmarks, daily goals, progress backups and narration through compatible browser voices.

## Run locally

Run `python3 -m http.server 8080 --directory public` from the project root and open http://localhost:8080.

## Deploy

Serve the public directory as a static site. Netlify reads the publish directory from netlify.toml. No build step or API key is required.

## Data and privacy

Progress is stored in the browser. Export it before changing devices or domains. Tamil and English explanations are included. On request, additional explanations can use browser translation or send the English explanation to MyMemory. Device voices may require internet access.

See [credits](public/credits.txt) and [license](public/LICENSE.txt) for dataset sources. Transcriptions and translations may contain errors.
