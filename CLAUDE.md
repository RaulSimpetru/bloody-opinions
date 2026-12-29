# Release

When Raul wants a release, commit everything to `main` and run, in the background because it takes about ten minutes:

```sh
sh release.sh 0.4.0 "What is new, for the people who use the app, in a sentence or two."
```

Raise the middle number for something new and the last one for corrections. The script changes the version, tests,
publishes for Mac, Windows and Linux, and updates Homebrew. If it stops, correct the cause and run the same command
again. Afterwards look at `build/window-windows.png` and `build/window-linux.png`, the app on GitHub's test computers.
