# Editing Steve’s portfolio together

Start with [README](README.md) to install Node dependencies. You can edit all personal content without touching the Astro pages. Use a plain text editor or IntelliJ. Change one thing, save, then check it in a browser.

## A first edit in five minutes

1. Open the repository folder in PowerShell. Run `npm.cmd run dev -- --host 127.0.0.1 --port 4330`. If Steve already has it running on this computer, just open the existing local URL.
2. Open [content/profile.json](content/profile.json). Find the sentence after `"about"`. Change the text between the quotation marks. Save the file.
3. Refresh the homepage. The introduction now combines `intro` and `about` beside the portrait. Read more opens the full biography in a separate tab. Edit `more` for the longer text. Type `\n\n` between paragraphs in that JSON string.
4. If the page shows a parsing error, undo the last edit and check commas and quotation marks. JSON uses double quotes. Separate entries with commas and leave the last one without a comma.
5. Restart Astro after adding files or changing Markdown. Use Ctrl+C in the terminal that started it, then repeat step 1.

## Who edits what

Agree on which file each person is editing before starting. Two people editing profile.json at once can accidentally overwrite each other. If you're using Git, run `git status --short` before and after editing. Review `git diff` for existing files and inspect new files separately. Include new JSON, images and Markdown with the change that references them. Don't commit node_modules, checks or dist. Never put sensitive files in the repository, including draft folders.

| What you see | Where to edit |
| --- | --- |
| Intro, About, portrait, contact, interests, downloads | [content/profile.json](content/profile.json) |
| Timeline | [content/experience.json](content/experience.json) |
| Skill levels, evidence, certificates | skills and certifications inside profile.json |
| Project or notebook page | [README instructions](README.md#add-work) and [templates](templates/) |
| Color choices | Top of [src/theme.css](src/theme.css) |

## What is private and what ships

Both versions use content/. Development also shows draft projects and notes. When the profile has no scores, development borrows only the sample ratings in [demo/skills.json](demo/skills.json). Adding the first real score disables all placeholders. Production uses only scores from content/profile.json. **Anyone with repository access can read those files.** Only use material you have permission to share. Check PDF contact details, certificate IDs and image metadata. The profile and the real timeline always ship. Check the production preview before sharing any build.

## Filling the empty image slots

- Start with [TiMED](content/projects/timed/index.md). Put a photo you own beside index.md, then add `image: dispenser.webp` between the dashed lines using the real filename. The Selected projects section, project list and detail page all read this field. Repeat for [FIRST Robotics](content/projects/first-robotics/index.md) and [CT classification](content/projects/ct-classification/index.md). For research, use a figure approved for public release.
- Use the featured array in profile.json to choose the first image. Omit both image and preview for a marked empty slot. Models still require a poster.
- Save your headshot as content/portrait.webp and set `"photo": "portrait.webp"` in profile.json.
- Selected projects, the Projects index and each case study use `image` first, then the optional `preview` illustration from that project folder. Adding your image replaces the illustration in all three places. Hover or focus a thumbnail to switch the large homepage preview. Click the preview or a thumbnail to open that project. The interactive model loads on the project page.

## Timeline

Each object in [content/experience.json](content/experience.json) represents a role. The existing entries come from Steve’s résumé. Set `marker` to a short display name and `id` to a unique anchor for links. Dates are display text. List entries from earliest to latest within each group. The timeline opens on the last role at the right end unless a link points to a specific entry.

```json
{
  "role": "Role title",
  "organization": "Organization name",
  "dates": "Month year – Present",
  "current": true,
  "summary": "My work",

  "body": "Explain what you built or tested and what changed.",
  "image": "images/fixture.webp",
  "alt": "Fixture clamped to a bench for testing",
  "caption": "First bench test",
  "url": "https://example.org/",
  "linkText": "Team site",
  "projects": ["fixture"]
}
```

The image, caption, link, summary and project list are optional. If using that image path, create content/images/fixture.webp first. A linked image opens the organization site. Without a URL it opens full size. Select a marker to open its details. Use Earlier and Later or swipe on a phone. Press Escape or the close button to return to the page. When the timeline has keyboard focus, Home and End jump to the earliest and latest entries.

The former homepage announcements are archived in [content/updates.json](content/updates.json). Editing them no longer changes the site.

## Skill levels and evidence

**Steve should choose his own ratings.** Inside the profile's skills object, add one entry per category. This example shows the shape only.

```json
{
  "Programming": {
    "score": 2,
    "subskills": {
      "Python": { "score": 3, "evidence": ["fixture", "Lab name"] },
      "MATLAB": { "evidence": [] }
    }
  }
}
```

Click the homepage diagram to open the full graph. Each number beside a discipline counts its subskills. Filled dots are skills and the hollow dots at the tips show where you applied them. Pin a skill, then select its name in the header to jump to its details.

The filters stay open across Graph, Skill tree and Bars. Swipe along a filter row on a phone. Two choices in one row show matches for either choice. Choices in different rows must all match. Clear all resets the search and filters. Closing the pop-out returns to the same spot on the page.

The preview and all three views read the same skills from [content/profile.json](content/profile.json). Each category makes a branch. Add another entry inside its `subskills` object to add a leaf. An optional `description` appears in the detail panel. The order of categories determines branch position and color. Use short names and check the graph on a phone after adding long labels.

Use numbers from 0 to 4. Decimal scores work for categories and subskills. For example, 2.5 fills two segments and half of the third while keeping the Developing label. A score of 3.5 shows Proficient. Click a skill to pin it, click another to switch, or click the selected skill again or press Escape to resume hovering. Zero means no experience, 1 novice, 2 developing, 3 proficient and 4 advanced. Omit score for an unrated item. Larger dots represent higher scores. Use + and − to zoom, drag to pan, and Fit to reset the graph.

In `evidence`, use a project folder name, an experience ID or exact organization name, or a certificate title or abbreviation such as CSWA. For example, `["ct-classification", "carter-lab"]` links to the project and opens the lab role in a pop-up. Unmatched text stays plain. Search and filters use these links automatically.

## Certificates and interests

Fill the certifications array with records like this. Replace the example values. Use your actual earned date. Omit any fields you don't have.

```json
{
  "title": "Certified SOLIDWORKS Associate (CSWA)",
  "issuer": "Dassault Systèmes",
  "date": "Month year",
  "image": "images/cswa-preview.webp",
  "file": "cswa.pdf"
}
```

Put the preview image and PDF under content at the paths shown. An optional `url` to the issuer's verification page takes priority over the PDF. Hover or focus enlarges the thumbnail on desktop. A click opens the link, PDF or full image. With only a title and issuer, the site simply lists them.

Each entry in interests can be a name or an object. For example, replace `"Clarinet"` with `{"name":"Clarinet","url":"https://example.org/recital"}` using a real link. Pick a performance, photo gallery or other work you're happy to share. Leave interests as plain text until you have something to show.

## Check your work

With development running, open another PowerShell window in this folder. These optional browser checks use Microsoft Edge on Windows.

```powershell
npm.cmd test
```

For another port, use `npm.cmd test -- http://127.0.0.1:4321/` with the trailing slash. Review checks/home-1360.jpg and checks/home-390.jpg. Test any external destination by hand. The script checks local destinations and selected interactions.

Before sharing, run the following and open the printed URL. Check for drafts, unintended personal information and missing images.

```powershell
npm.cmd run build
npm.cmd run preview
```

## For code changes

[src/data.ts](src/data.ts) collects content and registers every referenced asset for the static media route. The main Astro route in src/pages controls navigation and page order. Experience, Skills, Certifications and Interests each have their own Astro component in src. The graph layout is in [SkillGraph.astro](src/SkillGraph.astro), the skills data is prepared in [skillData.ts](src/skillData.ts), and [skills.ts](src/skills.ts) handles the controls. Use `npm.cmd run format` for consistent code layout. See [ROADMAP](ROADMAP.md) for deferred features.
