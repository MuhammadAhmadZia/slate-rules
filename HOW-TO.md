# How to change what is needed, the rules and the banners

## What is needed now: `needed-now.csv`

This is the file you change most often. Every item of the checklist has one line. The first word says whether it is asked for now.

1. Open `needed-now.csv` on GitHub and click the pencil (Edit this file).
2. Change `no` to `yes` in front of an item to ask for it, or `yes` to `no` to stop asking for it.
3. Click **Commit changes**.

That is all. In one or two minutes every extension uses the new list.

- Teachers see only what is completed and what is not completed. Items with `no` are not shown and not counted.
- The date "Requirements last updated by the team on ..." is the day you saved this file. It is added by itself.
- Teachers get a Chrome notification within an hour, if Chrome is open.
- Do not change the last column (the code) and do not delete lines.
- If a word is typed wrong, GitHub sends you an email with the line, and teachers keep the last good list. The **Actions** tab shows the same message.

**When the final papers are due,** write `yes` for: Final term question paper, solution, 3 checked samples, SAP result, Detailed Excel result, Outcomes assessment, Attendance record, Analysis of effectiveness and OBE report.

## Rules and banners

1. Open the file on GitHub and click the pencil (Edit this file).
2. Change only the text between quotes, or the numbers. Keep every comma, quote and bracket.
3. Change `version` at the top to today's date, for example `2026-12-31.1`.
4. Click **Commit changes**. Extensions use it a few minutes later, at the next check.

If you make a typing mistake, nothing breaks: extensions keep the last good copy. Open the panel and click the "Rules" line to read what is wrong.

This repository is public. Never write keys, passwords, students' or teachers' names here.

## Banners: `banners.json`

Each open of the panel shows another banner, in random order. All are shown once before one comes again.

| Part | What it does |
|---|---|
| `theme` | Colours: `cream`, `dark`, `mint` or `green` |
| `picture` | Name of a file in the `images` folder, or empty (`leaf.svg` and `star.svg` are there now; PNG, JPG and SVG work) |
| `big` | A large word on the left when there is no picture, for example `30+` |
| `small` | The small line on top |
| `title`, `text`, `button` | The words of the banner |
| `link` | Where a click goes. It must start with `https://` |
| `pick_one_of` | A list. One entry is picked at random and fills `{name}` and `{about}` |

- **Add a banner:** copy one whole block from `{` to `}`, paste it after a comma, and change it.
- **Remove a banner:** delete its block. At least one must stay.
- **Add a repository to the star banner:** add a line such as `{ "name": "my-repo", "about": "What it does." }` to `pick_one_of`.
- The `utm_...` part of the website links lets Google Analytics show how many visits came from the extension.

## Rules: `rules.json`

| Part | What it does |
|---|---|
| `notice` | A message shown to every teacher at the top. Empty = no message |
| `semester` | Name, first day and mid-term week. Change it every semester |
| `settings` | Limits, such as the pass mark for file names |
| `also_accept` | Extra words that count. Example: `"weekly_plan": ["topics list"]` |
| `spelling` | Common mistakes to read correctly. Example: `"assigmnt": "assignment"` |
| `items` | Titles and advice shown to teachers |
| `names` | The names given to files, folders and assignments. Words in curly brackets are filled in: `{Course}` full name, `{course}` PDC, `{section}` 7E, `{sem}` Fall-2026, `{part}` Theory or Lab, `{nn}` 01, `{ww}` week 05, `{date}`, `{given}`, `{due}`, `{time}`, `{min}`. A part in square brackets, such as `[ Held at {time}]`, is left out when the value is not known |
| `course_names` | Courses of the department |
| `patterns`, `file_patterns` | Written by the audit app's update tool. Do not edit by hand |

Try a change first in `rules-test.json`: tick "Use the test rules" in your own panel. When it works, copy it to `rules.json`.
