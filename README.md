# Fleet for T3 Code

Fleet adds a live canvas to T3 Code, showing agent threads across your connected machines. See their status and parent–subagent connections, group them by project, and keep terminals, notes and web previews alongside your work.

![Fleet canvas with linked agent sessions](docs/canvas.png)

## Start with decisions

This fork of [Fleet](https://github.com/Lxvi101/t3-grid) supports T3 Code Nightly on macOS. Open **Needs input** to see questions and approvals across connected machines, including hidden threads. Select a request to open its chat. Close it to return to the same filters and layout. Use **Live** to check running work and **Home** to review new results.

## Build on macOS

Use a signed T3 Code app with **View → Use Custom Frontend…**. Run these commands in a terminal.

```sh
git clone https://github.com/hhharryyyyy/t3-grid.git
cd t3-grid
T3_APP="/Applications/T3 Code (Nightly).app" ./build.sh
```

Save any drafts, then in T3 Code choose **View → Use Custom Frontend…**. Paste the absolute folder path printed by the build into **Development server URL or build folder** and choose **Trust and Use**. If a folder picker opens, press **⌘⇧G** and enter `~/.t3/frontends/t3-fleet`. Custom frontends get T3 Code's desktop permissions, so only trust code you have reviewed.

## Use Fleet

- Open **Fleet** at the bottom of the T3 Code sidebar. Drag the canvas to pan; pinch or use **+** and **−** to zoom. Press **F** to fit everything. It follows T3 Code's appearance: light when T3 is light, dark when it's dark.
- Every open thread is on the canvas. When you're done with one, click its check to settle it in T3; it leaves the canvas. To keep it open but out of the way, right-click the check and choose **Hide from canvas**: it moves to the shelf at the bottom, and you can drag it back.
- Click a thread card to read and reply in a quick view. Drag the bottom-right corner past halfway and the card snaps to chat size, with T3’s full chat inside. Select text to quote it, reply in place, or shrink the card to bring back the summary. Drag a card by its header to pin it in place; right-click it and choose **Reset position** to put it back. Threads with a question or approval glow blue until you answer. Cards keep their place when a thread asks a question or finishes.
- Right-click the canvas to start a session or add a terminal, note or web preview. Right-click a machine, thread or project frame to start one there, and for more actions. **Arrange board** in the same menu tidies everything you placed by hand, and **Undo** puts it back.
- Click a machine to see its load and the processes using the most CPU right now. Fleet reads them through a private T3 terminal, only while that machine is on view. **Clean up** starts an agent on that machine with the provider and model you pick. Edit its prompt, or have it ask before running commands, under the cleaner's settings. Drag a machine to move it with its threads.
- Card buttons open a thread's terminal output, Git changes, web preview, browser or device. The Git button shows which folder the thread works in: the project folder or a worktree, on which machine. Open it in Finder, or copy its path. For a worktree, the panel shows how many commits aren't yet in the project folder's branch (usually `main`). **Merge into main** merges them there after you confirm. Fleet won't merge while the project folder has uncommitted changes, and it backs out a merge that conflicts, so nothing changes. You can tap, swipe and type in a device view. A web preview of `localhost` on another machine reaches it through T3's port forwarding. The preview suggests addresses: dev servers running on that machine now, localhost links its agent mentioned, and ones you opened there before.
- Rings at the top right show each provider account's weekly limit, emptying as you use it. Click them for **Usage**, which lists every account T3 reads on your machines once, with its weekly and session windows, or why T3 can't read it.
- Click a project's name, on its frame or on a card, to see everywhere it lives: its folder on each machine and the worktrees its open sessions use, whether anything there is uncommitted, and which sessions work in each. Commit from those sessions in T3 Code.
- Turn on **Projects** to group threads in project frames. **Home** shows your open threads, news and anything running. **Live** shows only what is running or waiting on you. **7d** adds everything from the last week. You can also filter by machine.
- Press **/** to find a thread by title, project, model, branch or machine within the current view. **Esc** or the **×** in the field clears the search and leaves the scope as it was. **Needs input** still lists every request.
- Press **⌘N** anywhere on the board to start a new session. In the draft, **⌘↵** starts it in the background and leaves a fresh draft for the next one.
- Threads that finished or failed since you last read them glow and show **New** and a bell until you open them or dismiss the bell. This follows T3's "Done" label. Settled threads stay off the canvas. **Needs input** lists every thread waiting for a question or approval on any online machine, including ones the canvas filters out or hides. Click one to open it; the canvas stays as it was.

## How to get your usage display right

Each ring at the top right is one provider account. Fleet shows the limits T3 reads, so if an account is missing or its ring is dashed, T3 has no reading for it yet. Hover the ring to see why, then:

- **"T3 needs access"**: open **Usage** in T3 and allow access on that machine.
- **You switch between several logins** (for example two Claude accounts): T3 only reads the one that's signed in. Route them through a [CLIProxyAPI](https://github.com/router-for-me/CLIProxyAPI) hub and add it to T3 once:
  1. Find the hub's address, for example `https://your-host:8317`. If Claude Code already goes through the hub, it's the `ANTHROPIC_BASE_URL` in `~/.claude/settings.json`.
  2. Find its management key: `remote-management.secret-key` in the hub's `config.yaml`. If it's stored hashed, set a new key there and restart the hub.
  3. In T3, open **Settings → Providers → Usage sources → Add a CLIProxyAPI hub**, enter the address and key, and save.

  T3 then reads every account in the hub, and Fleet shows each with its own ring. The same login on several machines is still one ring.
- **The account isn't in T3 at all**: add it as another provider in T3's settings, signed in to that account.

## Update or uninstall

This fork skips upstream release prompts. In the checkout, run `git pull --ff-only` and repeat the build after updating Fleet or T3. To stop using Fleet, choose **View → Restore Bundled Frontend**. The build command leaves the signed app intact and installs no background job.

[MIT license](LICENSE) applies to Fleet's customizations; T3 Code has its own terms.
