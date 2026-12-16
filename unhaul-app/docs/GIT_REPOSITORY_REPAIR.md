# UNHAUL Git repair • 16 December 2026

## Finding
Outer main at 9297f83 was one commit ahead of GitHub main bde5359. The index held mode 160000 for unhaul-app at 7b549b7. The app had its own master and no remote. There was no .gitmodules or registered submodule. The outer tree also tracked ten phase archives.

The live work included 22 modified files and 14 new files covering the Expo link, dependencies, authentication, sync, migration, tests and phone checklist. Inner commit 909449e959fea42619d8dd131c95ae067125f0a1 preserves these changes.

## Private recovery
Original root is D:\Projects\Shalu's Project\Unhaul. The sibling backup is D:\Projects\Shalu's Project\Unhaul-Git-Backup-20261216-221153. Keep it private. Access was restricted to the Windows account. Both inner.bundle and outer.bundle passed git bundle verify, independent mirror clones and git fsck --full. The metadata copy passed fsck with four dangling blobs retained. SHA256.csv was checked for 443 entries, then two arriving logo PNGs were separately compared and appended. Source, phase archives and private environment were compared again before committing.

From the backup folder, run these commands only into fresh destinations.

```powershell
git clone outer.bundle ../RecoveredOuter
git clone inner.bundle ../RecoveredApp
```

Restore private/.env.local into the recovered application locally. source holds working files, archives contains all five ZIP and bundle pairs, inner-metadata is the checked metadata copy and relocated.git holds the original nested metadata. MANIFEST.txt explains recovery. Keep the active project consolidated. Original tag checkouts predate consolidation and use the app as their root.

## Operations
Key commands executed across both repositories, with backup paths abbreviated below.

```text
git status -sb
git branch -avv
git ls-files -s
git ls-remote --symref origin HEAD refs/heads/main 'refs/tags/*'
git -C unhaul-app add -A
git -C unhaul-app commit -qm "Preserve Expo link, Supabase authentication and sync work, tests and phone checklist"
git bundle create <backup> --all
git bundle verify <backup>
git clone --mirror -q <backup> <verification-copy>
git fsck --full
git fetch --no-tags ./unhaul-app master 'refs/tags/*:refs/tags/*'
Move-Item -LiteralPath <inner-.git> -Destination <backup>/relocated.git -Force
git merge -s ours --no-commit --allow-unrelated-histories 909449e
git rm --cached -- unhaul-app 'unhaul-v*.zip' 'unhaul-v*.bundle'
git add -- .gitignore 'FINAL LOGO FOLE.png' 'FINAL SYMBOL.png' unhaul-app
git diff --cached --name-status
git diff --cached --check
git commit -qm "Integrate complete UNHAUL mobile application into main repository"
```

The merge started with the outer tree to prevent app paths being placed at the campaign root. Staging the existing directory under its prefix before committing preserved both parent histories and the physical files. Integration commit 8044cee52ed55e2a4396f756edf244b385148e72 has parents 9297f83 and 909449e. All five tags v0.1.0, v0.2.0, v0.3.0, v0.4.0 and v1.0.0-rc.1 retain their original objects. No history rewrite.

## Checks
Both git rev-parse --show-toplevel commands returned the outer root. The app tree matched 909449e except .gitignore and placeholder .env.example before adding this report. One pre-existing whitespace warning in docs/DEVELOPMENT_LOG.md was left intact. Largest staged file was package-lock.json at 450,876 bytes.

Pattern checks on text history and working files including matches against local configuration values flagged no privileged credentials. These checks cannot exclude every possible secret. Phase ZIP blobs matched tagged sources after newline normalisation and bundle heads matched phase commits. Old commits still contain the archives. Root and app rules exclude local settings, credentials, caches, dependencies, builds, databases, private photo directories, logs and archives. Review new files for embedded secrets before staging.

Campaign Concept.md, two PNGs and .gitignore sit beside unhaul-app. Its 96 files including this report cover app, assets, auth, docs, finance, impact, pause, personal, supabase, tests, dependency and Expo configuration. Local dependencies and .env.local remain available. Expo owner surajsahumrj, slug unhaul, project 0727823f-3a48-474a-a7f3-1d50371fb437 and package app.unhaul.cyclebreaker were preserved.

In unhaul-app, npm.cmd run typecheck and npm.cmd run lint passed. npm.cmd test passed 46 of 46 with zero skips. npx.cmd --yes expo-doctor@latest passed 20 of 20. No device run, live backend test, dependency upgrade or APK generation was part of this repair.

## GitHub result
git push --atomic origin main with the five explicit tag refs succeeded at https://github.com/surajsahumrj/Unhaul. git fetch --no-tags origin main, git ls-tree FETCH_HEAD unhaul-app and git ls-remote --refs origin confirmed the integration ID above, mode 040000, 95 app files before this report and all five original tags. The report is a separate documentation commit. Resolve its exact ID with git log -1 --format=%H -- unhaul-app/docs/GIT_REPOSITORY_REPAIR.md. Future commits and pushes use outer main.
