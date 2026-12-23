# Steve Zhong’s portfolio

Use Node.js 22.12+ or a newer LTS release. Open PowerShell in the project folder. Install once, then start the local sample site.

```powershell
Set-Location C:\Users\steve\IdeaProjects\EngineeringPortfolio
npm.cmd ci
npm.cmd run dev
```

Open the Local URL printed by Astro. Press Ctrl+C to stop. Restart after adding or changing Markdown or media so Astro discovers new routes. To check exactly what would be published, run

```powershell
npm.cmd run build
npm.cmd run preview
```

Only dist is intended for hosting. For a subfolder set `$env:BASE='/portfolio/'` before both commands. Remove it afterward with `Remove-Item Env:BASE`. Keep the development server local. Never store confidential files in public, content or demo. Drafts are visible locally. Keep private working files outside the repository.

## Personalize

- Edit content/profile.json using double quotes and no trailing commas. Add email and full LinkedIn and GitHub URLs. Copy portrait.webp, resume.pdf and portfolio.pdf into content and enter those filenames under photo, resume and portfolio. Leave unavailable values empty.
- Change --accent in src/theme.css under :root and .dark. Light is the initial theme.
- Edit content/experience.json for education, research, teams or jobs. Use the existing record as a template. Put entries in newest-first order within each group. Current entries appear first automatically. Optionally add projects as an array of slugs.
- Edit about for the short introduction and more for the expanded text. The certifications array takes objects with title, issuer and optional date and url. Awards take title, issuer, date and optional url. Under skills use the exact six displayed names as keys. Each value can look like `{"tools":"CAD","projects":["fixture"]}`. Add numeric score from 0 to 4 only after self-assessment using the displayed scale. The polygon needs all six. When skills is empty, development uses demo/skills.json. Copy its subskills format for practice examples. Each array accepts a project slug or plain text such as a credential name. No scores are assumed.

## Add work

1. Make content/projects/fixture and copy templates/project.md into it as index.md. The folder name is the permanent slug. Use lowercase letters, numbers and hyphens.
2. Put cover.webp in that folder or change image to match your own file. Keep media filenames simple without spaces. Edit the fields between the dashed lines. Quote text containing a colon. Include units in specs, for example `specs: {Mass: "30 g"}`. List tools as `[SolidWorks, MATLAB]`.
3. Reorder or remove sections as needed. Each takes title, Markdown text (use YAML | for multiple lines), optional image, caption, model, tests and links. Use separate sections for sketches, calculations, manufacturing, before and after photos, lessons or next steps. Add Markdown images with `![Before](before.jpg)`. Test rows follow requirement, target, measured, units, status. Use null for missing results and explicitly state Passed, Failed or Untested. Use `links: [[Report, report.pdf], [Video, "https://example.org/video"]]` for reports, source archives and videos.
4. For 3D, export a triangulated mesh from CAD, check orientation and materials in Blender, then export glTF 2.0 as GLB with textures embedded. Reduce polygon count and texture sizes for phones. Use an uncompressed self-contained file. Add `model: fixture.glb` beside image. Embedded .gltf also works. Keep image as the fallback poster. The sample mesh is generated in demo/sample.ts.
5. Add fixture to featured in profile.json in the order you want. All published projects appear in the gallery. Restart and review /projects/fixture/. Change draft to false when ready.

For a note, copy templates/note.md to content/notebook/fit-check/index.md. Set the quoted date, tags and title. Optionally add `project: fixture` above the second dashed line. Write Markdown below it and place referenced images alongside the file. Check /notebook/fit-check/ before turning off draft.

Production skips demo and entries marked draft: true. Only referenced media are copied. Check the production preview before sharing. Never put unfinished material in profile fields.

Example Codex request

> Add a draft project from my fixture folder. Use the report for requirements, link the drawings, distinguish my contributions from the team's and flag missing measurements. Show me the local preview.

