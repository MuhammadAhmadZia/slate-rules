# How to change what teachers see

Everything the Slate Folder Assistant checks is in this repository. A change here reaches every teacher by itself. No new version of the extension is needed.

**For every change**

1. Open the file on GitHub and click the pencil (**Edit this file**).
2. Make the change.
3. Click **Commit changes**.

It is live in about two minutes. If something is typed wrong, GitHub sends you an email with the line, and teachers keep the last good copy. The **Actions** tab shows the same message: green is published, red is not.

This repository is public. Never write keys, passwords, students' or teachers' names here.

## 1. What is needed, and the official names: `slate-list.csv`

Every line is one item.

| Column | What it does |
|---|---|
| Needed now | `yes` = teachers are asked for it. `no` = not shown and not counted. `name` = the line only holds the name of a folder or file |
| Item | The title teachers see |
| Official name | The name from the guidelines, with words in square brackets |
| Also accepted | Other names that are fine too, with a `\|` between them. A `*` in front means that other words may come before |
| Week | The week for a new mid-term or final folder (lines `MID_p` and `FIN_p`). On the other lines it is for your information |
| Hidden from students | `yes` or `no`. This column is for your information |
| Code | **Never change this column, and never delete a line** |

**Words in square brackets** are filled in by the extension:

| Write | It becomes |
|---|---|
| `[Subject name]` | Computer Networks |
| `[Batch]` | Fall-2026 |
| `[Section]` | 3A |
| `[Assigned date]`, `[Due date]`, `[Held date]`, `[Lecture date]` | 17-09-2026 |
| `[Time]`, `[Minutes]` | 02:00 P.M., 15 |
| `[Number]`, `[Week]` | 01, 03 |
| `[Best / Average / Worst]` | Best |

**Example.** To change the name of the final paper, find the line with the code `FIN_p` and change
`Copy of Final-term paper_ [Subject name]_ [Batch]` to the new wording. From then on the extension finds every other name wrong and offers the new one.

**Two things to know when you change a name**

- Old names become wrong at once. To still accept them, put the old wording under "Also accepted".
- A completely new word (such as Sessional in place of Mid-term) must also be added in `rules.json` under `also_accept`, for example `"mid_term": ["sessional"]`. Without this the item shows as missing.

Capitals, spaces, dots and underscores do not matter in the check. The words, numbers and dates do. The short form of a course (OOP, DLD) is accepted.

**When the finals are over,** write `yes` for: Final term question paper, solution, 3 checked samples, SAP result, Detailed Excel result, Outcomes assessment, Attendance record, Analysis of effectiveness and OBE report.

The date "Requirements last updated by the team on ..." is added by itself. Teachers get a notification when the list changes.

## 2. Notifications: `notifications.csv`

Add one line. Teachers see it in the bell, and as a Chrome pop-up within about half an hour if Chrome is open.

```
Date,Title,Message,Link,Last day
2027-01-15,Final term folders,"Please upload the final papers by 20 January.",,2027-01-20
```

- `Date`: from this day it is shown. A later date works as a planned message.
- `Link` and `Last day` may be empty.
- If the message has a comma, put it between quote marks, as above.

## 3. Settings: `settings.json`

| Part | What it does |
|---|---|
| `latest_version` | After you publish a new version of the extension, write its number here. Teachers with an older one are told to download it |
| `download` | The page with the download button |
| `whats_new` | One sentence about the new version |
| `records` | `on`: a short record of each check and upload goes to the monitoring team, and the panel tells teachers so. `off`: nothing is sent. A record is a hint and not proof: a skilled person could send a false one |

## 4. Banners: `banners.json`

| Part | What it does |
|---|---|
| `theme` | Colours: `cream`, `dark`, `mint` or `green` |
| `picture` | A file in the `images` folder, or empty |
| `big` | A large word on the left when there is no picture, for example `30+` |
| `small`, `title`, `text`, `button` | The words |
| `link` | Where a click goes. It must start with `https://` |
| `pick_one_of` | One entry is picked at random and fills `{name}` and `{about}` |

Copy a whole block from `{` to `}` to add a banner. At least one must stay.

## 5. Checking rules: `rules.json`

| Part | What it does |
|---|---|
| `notice` | A message at the top for everyone. Empty = no message |
| `semester` | Name, first day and mid-term week. **Change it every semester** |
| `settings` | Limits. `correct_names_percent` is 100: every name must be right before "Names" is completed |
| `also_accept`, `spelling` | Extra words that count, and common mistakes to read correctly |
| `items` | The advice under each item |
| `patterns`, `file_patterns` | Made by a tool. Do not edit by hand |

Change `version` at the top each time. Try a change first in `rules-test.json`: in the extension open Settings, Rules, and tick "Use the test rules".
