# Copies the app into your user folder, adds the opinions command to your PATH, and gives Claude and Codex the skill.
$ErrorActionPreference = 'Stop'
$to = "$env:LOCALAPPDATA\Programs\Bloody Opinions"
New-Item -ItemType Directory -Force $to | Out-Null
Copy-Item "$PSScriptRoot\*" $to -Recurse -Force
$path = [Environment]::GetEnvironmentVariable('Path', 'User')
if (($path -split ';') -notcontains $to) { [Environment]::SetEnvironmentVariable('Path', "$path;$to".TrimStart(';'), 'User') }
foreach ($agent in '.claude', '.codex') {
  if (Test-Path "$HOME\$agent") {
    New-Item -ItemType Directory -Force "$HOME\$agent\skills\recording-decisions" | Out-Null
    Copy-Item "$to\recording-decisions\*" "$HOME\$agent\skills\recording-decisions" -Recurse -Force
    "skill: $HOME\$agent\skills\recording-decisions"
  }
}
$link = (New-Object -ComObject WScript.Shell).CreateShortcut("$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Bloody Opinions.lnk")
$link.TargetPath = "$to\Bloody Opinions.exe"; $link.Save()
"Installed. Bloody Opinions is in the Start menu. Open a new terminal to use the opinions command."
