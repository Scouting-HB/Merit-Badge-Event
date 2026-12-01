# Merit Badge Event Planner

A browser-only tool that shows, for each Scout in a troop, which merit badges offered at an event they haven't started yet. Results are grouped by the event's time blocks.

All processing happens in your browser. Nothing is uploaded and nothing is stored between visits.

## Usage

1. Open `index.html` in any modern browser. Double-clicking the file works; no server or build step is needed.
2. Load the **event offerings** CSV (example: `offerings.csv`). For scoutingevent.com events, you can [export it with a userscript](#exporting-offerings-from-scoutingeventcom).
3. Load the **advancement roster** CSV (example: `ReportBuilder_Troop0242G_ALL_MERIT_BADGES_20261130.csv`).

You can click each box to choose a file or drag a file onto it. The planner appears once both files are loaded.

Each box has a **Download an example** link to a sample file: `offerings.csv` for the offerings and `ReportBuilder_Troop0242G_ALL_MERIT_BADGES_20261130.csv` for the roster. Both are in this folder. Keep those file names, because the page links to them by name. If the page is opened from disk (`file://`), some browsers open the file instead of downloading it.

### The result

- **One row per Scout**, taken from the roster's column headers.
- **One column per block**, one for each unique value in the offerings `BLOCK` column, in the order the blocks first appear. Each column header also shows the block's days and time.
- **Each cell** lists the badges offered in that block that the Scout's roster status marks as **Not Started**.
- **A 🦅 mark** appears on badges that are required for Eagle (see [Eagle-required badges](#eagle-required-badges)).
- **A footer row** shows, for each offering, how many of the listed Scouts chose it and how many were eligible (`chosen / eligible`). This is useful for estimating class sizes. Click either number to see the names behind it. In the eligible list, ★ marks Scouts who chose that badge. Click the number again to close the list.
- **Hovering over a badge** (or tabbing to it) shows the other visible Scouts who could also take it in that block. ★ marks the ones who already chose it. Hidden Scouts are left out.

### Hiding Scouts

Click **Hide** next to a Scout's name to remove their row, for example when a Scout isn't attending. A hidden Scout is also left out of the footer counts, the hover lists, and **Download CSV**, and their row isn't printed. Their choices are kept.

Hidden Scouts are listed above the table. Click a name to show that Scout again, or click **Show all**. The hidden list is saved in local storage and is included in share links.

### Recording each Scout's choice

Click a badge to make it that Scout's choice for the block. Each Scout can have only one choice per block: clicking another badge in the same block replaces the choice, and clicking the chosen badge again clears it. A chosen badge is filled in olive and marked ★. Each Scout's row header shows how many blocks have a choice (for example, `2/4 chosen`).

Choices are saved in the browser's local storage, using the Scout's name and the block name. They survive page reloads and reloading the same files. A saved choice is ignored, though not deleted, while that badge isn't a selectable option. For example, an In Progress choice is ignored while In Progress badges are hidden. **Clear choices** removes all saved choices.

The three display checkboxes (In Progress, not found in roster, Show completed) are saved in local storage too.

### Sharing choices

**Share link** builds a URL that carries every saved choice, the checkbox settings, and the list of hidden Scouts in its query string. The link is shown on the page right away, and the page also tries to copy it to the clipboard.

- **What's in the link:** only the choices, settings, and hidden Scouts. The roster and offerings data are never put in a link, so recipients must load the same two CSV files to see the choices.
- **Format:** `?s=` followed by a one-letter prefix and the data in base64url. Prefix `z` means deflate-compressed JSON. Prefix `j` means plain JSON, which is used when the browser has no `CompressionStream`. The JSON looks like this:

  ```json
  { "v": 1, "c": { "<scout>": { "<block>": "<offering>" } }, "o": { "inProgress": false, "unmatched": true, "completed": false }, "h": ["<hidden scout>"] }
  ```

- **Opening a link:** the shared choices, settings, and hidden Scouts are loaded and saved to local storage. Then `?s=` is removed from the address bar, so reloading the page doesn't import the link again.
  - If the browser already has different saved choices, it asks before replacing them.
  - A damaged link is ignored, and the page says so.
- **Hosting:** a link made from a page opened from disk (`file://`) points to a file on that computer, so it only works there. To share with other people, host `index.html` somewhere they can reach.

You can also export the choices with **Download CSV**.

### Options

| Option | Effect |
| --- | --- |
| Include **In Progress** badges | Also lists badges the Scout has started but not finished. These are shown as pale-blue chips. |
| Include offerings not found in roster | Shows offerings that have no matching roster row as dashed chips for every Scout. Examples are non-badge programs and badges newer than the roster export. On by default. |
| Show completed | Also shows offered badges the roster marks as done (for example `Awarded`). They appear as struck-through gray chips labeled `✓ awarded`, so a Scout can see why a badge is otherwise missing from their list. Completed badges can't be chosen. |
| Filter Scouts | Shows only the Scouts whose names contain the text you type. |
| Clear choices | Removes every saved choice, after asking you to confirm. |
| Share link | Copies a URL that carries the choices and settings (see [Sharing choices](#sharing-choices)). |
| Download CSV | Exports one row per visible (not hidden) Scout. Each block gets two columns: `<block> choice` holds the chosen badge, and `<block> options` holds the badges that can be chosen, separated by `; `. Completed badges are not included. |
| Print | Prints only the table, using a print-friendly layout. |

## Input formats

### Event offerings

The file needs a header row. Column names are matched without regard to case.

| Column | Required | Notes |
| --- | --- | --- |
| `BLOCK` | yes | The time block. Each unique value becomes a column in the result. |
| `MERIT BADGE` | yes | The offering name. A header that contains `BADGE` is also accepted. |
| `DAYS` | no | Shown in the block's column header. |
| `TIME` | no | Shown in the block's column header. |
| `FULL` | no | `Yes` (also `Y`, `True`, `1` or `Full`) marks the offering as full at registration. Full offerings get a red **⚠ Full** tag on Scouts' chips and in the footer counts, but they can still be chosen (for example, for a waitlist). Any other value, or a blank, means not full. |

```csv
"BLOCK","DAYS","TIME","MERIT BADGE","FULL"
"BLOCK A","Saturday & Sunday", "9:00-11:30 AM","First Aid","Yes"
```

Spaces between a comma and an opening quote (as in `, "9:00-11:30 AM"`) are allowed.

#### Exporting offerings from scoutingevent.com

For events that register on scoutingevent.com, the userscript [`offerings-export.user.js`](offerings-export.user.js) builds this file, including the `FULL` column. The page has the same steps under **Get the offerings CSV from scoutingevent.com**.

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Open the [raw script](https://raw.githubusercontent.com/Scouting-HB/Merit-Badge-Event/main/offerings-export.user.js) or the [copy on the site](https://scouting-hb.github.io/Merit-Badge-Event/offerings-export.user.js), and click **Install** when the extension offers it.
3. On scoutingevent.com, start registering for the event.
4. Choose **Update Information** for a participant.
5. Choose **Select Classes**, then **View all classes**.
6. Click the **Export offerings.csv** button that appears at the bottom right of the page. It downloads `offerings.csv`.

How it works:

- **Blocks and badges** come from the event description's block lines, such as `BLOCK A — Saturday & Sunday, 9:00–11:30 AM: First Aid, Bugling, …`. Lines without a day and time (such as `KEY DATES:`) are skipped. The button appears only when the page has at least one such line.
- **Names with commas** (such as "Signs, Signals & Codes") are kept whole by checking the page's class list.
- **`FULL`** is `Yes` when the matching class in the class list says **CLASS IS FULL**, `No` when it doesn't, and blank when no matching class is found. Matching ignores version tags such as "(2026 version)", other parenthetical notes, and the difference between "&" and "and". It's a snapshot, so export again for current numbers.
- Everything happens in the browser. Nothing is sent anywhere.

If organizers write the block lines in a different format, the script finds nothing and no button appears.

### Advancement roster

This is a Scoutbook ReportBuilder export with all merit badges. The first row is an empty cell followed by one column per Scout. Each later row starts with a badge name, followed by that Scout's status for the badge.

```csv
"","Alice B.","Bob C."
"First Aid","Awarded","Not Started"
"Cit. in Comm.","In Progress","Awarded"
```

Statuses are interpreted as follows:

| Status | Treated as |
| --- | --- |
| `Not Started` or blank | Eligible. Always listed. |
| Any status containing `progress` or `started` (other than `Not Started`) | In progress. Listed only when that option is checked. |
| Anything else, such as `Awarded` or `Completed` | Done. Never listed. |

To produce such a file, [make a new report in Scoutbook Plus](https://advancements.scouting.org/reports#custom) and choose:

1. Settings: `Show Empty Requirements`
2. Selections:
    1. ✅ All Scouts
    2. Merit Badges:
        1. ✅ All Merit Badges
3. Save the Report
4. Run the Report

### Eagle-required badges

`eagle-required.json` lists the badges required for Eagle, in groups:

```json
{
  "all":       ["First Aid", "Citizenship in the Community", "..."],
  "emergency": ["Emergency Preparedness", "Lifesaving"],
  "earth":     ["Environmental Science", "Sustainability"],
  "fitness":   ["Swimming", "Hiking", "Cycling"]
}
```

Every badge in any group gets a 🦅 mark. Hovering over the mark explains it: a badge in `all` shows "Eagle-required", and a badge in any other group shows "Eagle-required option: earn one of Emergency Preparedness / Lifesaving".

An offering matches a badge in this list when the two names are identical after the [normalization](#1-normalize) described below. Abbreviated names are not matched here, because both this list and the offerings use full names.

**Where the list comes from:** browsers don't let a page opened straight from disk (`file://`) read other files. For that reason, `index.html` contains a built-in copy of the list.

- If the page is served over HTTP (for example with `npx serve .` or `python3 -m http.server`), the page loads `eagle-required.json` from the same folder and uses it instead.
- If you edit `eagle-required.json` and open the page from disk, also update `EAGLE_DEFAULT` in `index.html`.

## Colors

The palette comes from the Scouts color list (`~/Library/Colors/Scouts.clr`), converted to sRGB. The colors are loaded as CSS custom properties from the [Scouting-Styles](https://github.com/Scouting-HB/Scouting-Styles) stylesheet (`scouting-colors.css`, served by jsDelivr). The page therefore needs internet access to show its colors.

| Name | Hex | Used for |
| --- | --- | --- |
| Scouting Blue | `#003f87` | Page header, buttons |
| Scouting Red | `#ce1126` | Header rule, footer rule, errors |
| Scouting Dark Blue | `#003366` | Block column headers |
| Scouting Pale Blue | `#9ab3d5` | In-progress chips, header subtitles |
| Scouting Tan | `#d6cebd` | Scout name column |
| Scouting Light Tan | `#e9e9e4` | Page background |
| Scouting Dark Tan | `#ad9d7b` | Drop-zone borders, unmatched chips |
| Scouts BSA Olive | `#243e2c` | Badge chips, loaded-file state |
| Scouting Warm Gray / Pale Gray / Dark Gray | `#515354` / `#858787` / `#232528` | Text |

## Name matching

The two files rarely spell badge names the same way. The roster export abbreviates names, while event organizers write full names and often add notes:

| Offering | Roster |
| --- | --- |
| Citizenship in the Community | Cit. in Comm. |
| Personal Management | Personal Mgmt. |
| Emergency Preparedness | Emergency Prep. |
| Signs, Signals & Codes | Signs Signals Codes |
| Disabilities Awareness (attend one evening) | Disabilities Awar. |
| Artificial Intelligence | Artificial Intelligence (AI) |
| Sewing & Needlework - Scouts BSA Test Lab | *(not in roster)* |

To connect each offering to a roster row, the planner turns both names into lists of tokens (words) and compares the lists.

### 1. Normalize

Each name is converted to tokens with these steps:

1. Convert to lowercase.
2. Remove parenthetical notes: `(attend one evening)`, `(AI)`.
3. Remove a trailing note that follows a spaced dash: ` - Scouts BSA Test Lab`. Hyphens without spaces, as in `Small-Boat`, are kept for now.
4. Replace `&` with `and`.
5. Replace all other punctuation, including periods and hyphens, with spaces. Then split the name into words.
6. Drop filler words: `the`, `in`, `and`, `of`, `a`, `an`, `for`, `to`.

For example, `Citizenship in the Community` becomes `[citizenship, community]` and `Cit. in Comm.` becomes `[cit, comm]`.

### 2. Compare token by token

A roster name can match an offering only if both have the **same number of tokens**. The tokens are then compared in order, and each pair adds to a score:

| Roster token vs. offering token | Score | Example |
| --- | --- | --- |
| Identical | 0 | `aid` / `aid` |
| Roster token is a **prefix** of the offering token | 1 | `prep` / `preparedness` |
| Same first letter, and the roster token's letters appear **in order** within the offering token | 2 | `mgmt` / `management` |
| Anything else | no match | |

The subsequence rule requires the roster token to be at least 2 letters long.

### 3. Pick the best

Every roster row is scored against the offering, and the row with the lowest total score wins. A score of 0 is an exact match after normalization. If two rows tie, the one that comes first in the roster wins. If no row matches, the offering is reported as **not in roster**.

### Checking the result

The **"How offerings were matched to roster badge names"** panel at the bottom of the page lists every offering with its matched roster row. Each one is tagged **exact**, **abbreviation**, or **not in roster**, so you can catch a wrong match before relying on the grid.

### Known limitations

- The match is purely structural. An abbreviation that drops or reorders words, such as `Amer. Business` against `American Business Practices`, will not match.
- Because abbreviations are allowed, a very short roster token could in principle match the wrong offering. Check the match panel when you use a new offerings list.
- Offerings that aren't merit badges never match a roster row. Examples are Shenandoah Frontier Program and Merit Badge Finish Line. They are shown to every Scout as "not tracked in roster" chips, and you can hide them with the checkbox.
