<div align="center">

<a href="https://simpetru.com/bloody-opinions/"><img src="https://simpetru.com/bloody-opinions/opinions.gif" alt="Blood runs out of the words BLOODY OPINIONS and becomes a tree of questions and answers" width="640"></a>

**What your agents asked, and what you answered.**

[Website and film](https://simpetru.com/bloody-opinions/) · [Get started](#get-started) · [How agents use it](#how-agents-use-it) · [Many agents](#many-agents-at-the-same-time)

</div>

Many agents work for you at the same time, and each one asks you questions. Later, you forget what you answered. Bloody Opinions is a small app for Mac, Windows and Linux that keeps each question and each answer in one tree for each project. You read it from top to bottom, and you see how your answers made the project.

[![The app with the tree of an invented bakery project](https://simpetru.com/bloody-opinions/app.png)](https://simpetru.com/bloody-opinions/#film)

- White is the option that you chose. Grey is what you did not choose. Red is a question that waits for you.
- Click a decision to see your exact words, and any earlier answer that they replaced.
- Claude and Codex write with the `opinions` command. In the window, you can only sort your projects.
- Drag a project onto another group, or onto **New group**. Click a group to fold it. Double-click it to change its name. A group without projects goes away.
- Agents look at the tree first. If you answered a question before, they do not ask it again.
- Your data stays on your computer. There is no account and no server.
- It is written in [Blood](https://github.com/anomalyco/blood). On a Mac, the app is 6.4 MB and uses 49 MB of memory at rest.

> [!WARNING]
> **Bloody Opinions and Blood are new.** The app was tested on one Mac with macOS 27. The Windows and Linux versions ran only on test computers of GitHub.

## Get started

### Mac

You must have a Mac with an Apple chip and macOS 15 or later.

```sh
brew install raulsimpetru/tap/bloody-opinions
```

This installs the app and the `opinions` command. It also links the skill into `~/.claude` and `~/.codex` if you have them.

<details>
<summary>Without Homebrew</summary>

[Download the app](https://github.com/RaulSimpetru/bloody-opinions/releases/latest/download/Bloody-Opinions-mac.dmg) and move it to Applications. Then run this command. It links the `opinions` command into `~/.local/bin`, and the skill.

```sh
sh "/Applications/Bloody Opinions.app/Contents/Resources/link.sh"
```

</details>

### Windows

You must have 64-bit Windows 10 or 11.

1. [Download the zip file](https://github.com/RaulSimpetru/bloody-opinions/releases/latest/download/Bloody-Opinions-windows.zip) and extract it.
2. Open `install.cmd`. Windows can show a warning, because the app is not signed for Windows. Select **More info**, then **Run anyway**.

This puts the app in the Start menu, adds the `opinions` command to your `PATH`, and copies the skill into `.claude` and `.codex` if you have them.

### Linux

You must have a 64-bit Intel or AMD computer, a Vulkan driver, and a system with glibc 2.38 or later, such as Ubuntu 24.04. The app was tested with X11, not with Wayland.

```sh
curl -L https://github.com/RaulSimpetru/bloody-opinions/releases/latest/download/Bloody-Opinions-linux.tar.gz | tar xz
sh bloody-opinions/install.sh
```

This copies the app to `~/.local/opt`, adds it to the menu, and links the `opinions` command and the skill.

### Tell your agents

To make agents use the app in all projects, put this line in `~/.claude/CLAUDE.md` or `~/.codex/AGENTS.md`:

```md
My decisions go to the Bloody Opinions app, in every project: use the `recording-decisions` skill before you ask me to choose between options.
```

### Build it yourself

These steps are for a Mac. For the other systems, see [`windows.yml`](.github/workflows/windows.yml) and [`linux.yml`](.github/workflows/linux.yml). You must have the Xcode command line tools and [Blood](https://github.com/anomalyco/blood#get-started) 0.0.22.

```sh
git clone https://github.com/RaulSimpetru/bloody-opinions
cd bloody-opinions
sh install.sh
```

The script builds the app, links its command and skill, and opens it. The links point into this folder, so keep it.

To see a tree immediately, run `python3 demo.py`. It opens a second window with an invented bakery and a temporary database.

## How agents use it

You do not type these commands. The [skill](skills/recording-decisions/SKILL.md) tells agents when to use them.

```sh
opinions tree shop          # ends with: seen: 12
opinions ask <<'EOF'
{"project":"shop","key":"backup","question":"How are the orders backed up?","seen":12,
 "options":[{"label":"Nightly copy to the NAS"},{"label":"Stream to S3"}],
 "after":{"key":"storage","option":"SQLite"},"author":"claude, deploy scripts"}
EOF
opinions answer <<'EOF'
{"project":"shop","key":"backup","yes":["Nightly copy to the NAS"],"quote":"nas nightly is fine"}
EOF
```

| Command | What it does |
|---|---|
| `opinions` | Opens the window |
| `opinions projects` | Lists the projects |
| `opinions tree PROJECT` | Prints the tree of a project and its `seen` number |
| `opinions ask` | Records a question |
| `opinions answer` | Records your answer, or replaces an earlier one |
| `opinions withdraw` | Takes back a question that has no answer |
| `opinions rename OLD NEW` | Gives a project another name |
| `opinions group PROJECT NAME` | Puts a project in a group. Without `NAME`, takes it out |
| `opinions help` | Prints the commands and their JSON |

## Many agents at the same time

Each question carries `seen`, the number of the last entry that its agent read. If another agent wrote to the project after that, the app refuses the question and shows what is new. The agent reads it, and asks again only if its question is still necessary. After each write, the reply also lists what others wrote in the meantime.

| Test | Result |
|---|---|
| 16 agents ask 48 questions in one project | All 48 were recorded. Each agent had seen all earlier questions before it asked. |
| 24 agents write 240 times in 24 projects | No write failed. The median time was about 30 ms on a Mac, 31 ms on the Linux test computer, and 119 ms on the Windows test computer. |

If you change an answer, the app keeps the old one. It marks the decisions that followed from the old answer, so that agents ask you about them again.

## Your data

Everything is in `~/Library/Application Support/Bloody Opinions/opinions.db`, an SQLite file. The app copies it into the `Backups` folder next to it, one time on each day that an agent uses it. On Windows, the file is `%APPDATA%\Bloody Opinions\opinions.db`. On Linux, it is `~/.local/share/bloody-opinions/opinions.db`. On these two systems, the app does not make copies. To use another file, set `OPINIONS_DB`.

## Repository

| File | Contents |
|---|---|
| [`store.blood`](store.blood) | The database and the rules for each write |
| [`flow.blood`](flow.blood) | The lines |
| [`view.blood`](view.blood) | The window and the layout of the tree |
| [`main.blood`](main.blood) | The `opinions` command |
| [`still.m`](still.m) | The few calls to macOS that Blood does not have |
| [`skills/`](skills/recording-decisions/SKILL.md) | The skill for Claude and Codex |
| [`demo.py`](demo.py), [`many.py`](many.py) | The bakery, and the test with many agents |
| [`windows/`](windows), [`linux/`](linux) | The installers |
| [`gh-pages`](https://github.com/RaulSimpetru/bloody-opinions/tree/gh-pages) | The website, and the source files of the film |

`blood test` runs the tests. `sh bundle.sh` builds only the app. `sh release.sh 0.4.0` makes a release: it tests and builds for the three systems, publishes the files and updates Homebrew.

## Issues and license

Found a problem? [Open an issue](https://github.com/RaulSimpetru/bloody-opinions/issues). Tell us your version of macOS, Windows or Linux and what `opinions` printed.

Made by [Raul C. Sîmpetru](https://github.com/RaulSimpetru). [MIT license](LICENSE). The authors of Blood did not make this app.
