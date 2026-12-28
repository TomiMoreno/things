# Things

I will store random things here, primarily scripts and code snippets.

## things.tomimoreno.com

The projects that run in a browser are listed at [things.tomimoreno.com](https://things.tomimoreno.com).
The page lives in the [Portfolio](https://github.com/TomiMoreno/Portfolio) repo and reads its list from `things.json`, so adding a project only takes changes here:

1. Put the project in its own folder, with an `index.html` that uses relative paths.
2. Add an 800x500 image to `covers/`.
3. Add an entry to `things.json`. Use `path` for something stored in this repo, or `url` for something hosted elsewhere.
4. Commit to `main`, then merge `main` into `gh-pages`, the branch GitHub Pages serves.

The page picks up the change within a few minutes.
