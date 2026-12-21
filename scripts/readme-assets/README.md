# README images

`generate.mjs` builds every image in `../../assets` (header, About terminal, tech stack, project and certificate cards, buttons, section headings and footer), each in a dark and a light version. The profile README picks the one that matches the visitor's GitHub theme.

```bash
cd scripts/readme-assets
npm install
npm run build
```

- **Wording, skills, projects, certificates:** edit the data at the top of `generate.mjs`, then run the build. Text is turned into outlines in the Geist fonts, so it looks the same on every device.
- **Project screenshots:** replace the files in `screens/` (16:10, about 1280 px wide).
- **Links and the descriptions under each project card** live in the main `README.md`.
