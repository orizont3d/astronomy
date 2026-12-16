# Contributing

Thanks for helping. Open an issue first for anything larger than a small fix.

- `npm install`, then `npm run build`, `npm test` and `npx tsc --noEmit` must all pass.
- Keep the core pure: no DOM, no module-level state, no imports from outside the package except the declared dependencies.
- A value that is missing is `null`, never `0` or a guess.
- Texts in American English. Use a plain hyphen, not an em dash or an en dash.
- Sign off every commit (Developer Certificate of Origin, https://developercertificate.org): `git commit -s` adds `Signed-off-by: Your Name <you@example.com>`.
- New tests need independent reference values (a published almanac, a known eclipse), with the tolerance written next to the number.

Questions or private reports: alexa@maptheclouds.com.
