# Write in abcd/Editor

Open **abcd/Editor** on macOS, iPadOS or iOS 27. Choose **New Text Document**, **Open Existing Document** or **Open Public Repository…**. On iPad, choose **Saved Projects** to resume a project offline. On Mac or iPhone, choose **Open Folder** for a local folder. You can also type during the start animation to go straight to the document. A recovery draft opens without the welcome screen.

For installation on a physical device, see [Run abcd/Editor on your iPhone or iPad](test-editor-on-iphone-and-ipad.md).

## Open and save a file

On Mac or iPad, choose the pencil at the top of the sidebar to start a fresh draft. You can also press ⌘N on a keyboard. Each press creates a separate document, even when the current draft is blank. To use the menu beside **Documents**, choose **+**, then **New** or **Open**. You can also use **File → Open**. On iPhone, choose **… → Open**. The keyboard equivalent for Open is `C-x C-f`. By default, `C` means Control, `M` means Option, `s` means Command and `S` means Shift. A space between chords means release the first chord and press the next.

Choose a UTF-8 file. The app recognises plain text (`.txt` and `.text`), Markdown (`.md`, `.markdown`, `.Rmd`, `.qmd`, `.mdown`, `.mkd`, `.mkdn`, `.mdwn`, `.mdtxt` and `.mdtext`), Org (`.org`), JSON (`.json`) and YAML (`.yaml` and `.yml`).

On Mac and iPad, open a file with no extension or an unregistered extension to identify its format from the text. The app checks the first 64 KiB for writing conventions such as Markdown headings and Org directives. It recognises complete JSON objects, arrays and clear YAML mappings within that limit. Uncertain text stays plain. In projects, look for `.note` and `.notes` files and common names such as `README`, `CHANGELOG` and `LICENSE`. To include another extension throughout a project, add it in **Settings → Advanced** before opening the project.

To choose a format for an ordinary document, select the **Format** paintbrush in the floating controls. On iPhone, you can also use **… → Format**. Your choice lasts while the page is open, including when you save. Managed projects keep each file’s format fixed to protect headings and metadata. Use **Save** or `C-x C-s` to write the document. Use **Save As** or `C-x C-w` to keep a copy.

The app records edits in local history. On Mac and iPad, look below the search field in the left sidebar for the green **Local** pill on a draft or file. To check the save status of the current text, choose **Show Inspector → Info**. Choose **Save** to give a draft a file location or write the current text to a named file. If another program changes that file, use **Save As** to keep your version separately.

## Recover a document

Choose **File → Document History** on Mac, **Document History** in the iPad sidebar or **… → Document History** on iPhone. Search by name, format or the opening text. In a long history, use **Filter** to narrow the list by date or format and **Sort by** to change the order. Select a draft to resume it. Select a named file to recover an independent untitled copy.

To explore revisions, choose **Show Inspector → History** on Mac or iPad. On iPhone tap the **Document** icon and choose **History**. In a long history, search for inserted or removed words or part of a revision identifier. Narrow the results by date and sort newest or oldest first.

Choose **Back** to visit the parent revision and **Forward** to pick a branch. Editing an older version creates another branch. The other versions remain available. Use a recovered copy to compare versions without changing the original. Choose **Save** to keep the version you want on disk.

The history includes text you remove and stays in the app’s local storage. Keep a separate backup.

## Move around a long document on Mac or iPad

Look at the mini-map on the right edge of the writing page. Teal lines mark headings. The outlined area shows the visible passage. Click or tap elsewhere on the map to jump, or drag the outline to scroll. Your selection stays in place. The mini-map works with the inspector closed. Choose **Focus** to hide it.

Choose **Find in this Document** and type a phrase. Orange marks show the lines with matches. A thicker mark identifies the current result. A narrow window or a document that fits on one screen shows only the search strip. Clear the search to remove the marks.

## Inspect a document

On Mac, choose **Show Inspector** at the top right and drag the divider to resize the panel. On iPad, tap **Show Inspector** at the top right. In portrait, hide the inspector to bring back the sidebar. On iPhone, tap the **Document** icon beside **…**. **Info** shows the format, encoding and size. **Metrics** counts words, characters, lines, paragraphs and headings. Use **JSON** or **YAML** to edit supported values in structured files. Nested maps and lists appear as individual fields. For complex or incomplete data, check the source text.

On Mac or iPad, choose **Metrics → Writing activity**. Use the arrows to move between months with edits. Stronger shading means more local revisions on that day. The calendar counts edits across branches and excludes the original import. Select a day to see its edits in **History**. The document stays on its current revision. Choose **All revisions** to clear the date filter.

In a folder or project, look under **Metrics → Document links**. Select a document to follow an outgoing link or open a page that links here. Use the arrows to see more neighbours. The diagram covers direct Markdown and Org links in the open collection. The app flags incomplete results if it cannot read a local file or reaches the scan limits of 1,024 indexed paths, 4 MiB per neighbouring file or 64 MiB of file data.

On Mac or iPad, open **Settings → Editing** and leave **Live Preview** on to see formatted headings, emphasis, lists and tables. In Markdown and R Markdown, clicking, typing or hovering keeps the formatting visible. Wrapped lines align with the item text. In Org, move the pointer or cursor to a line to reveal its markup.

To copy the whole document as plain text, choose **Copy Document Source** (the two overlapping pages) in the floating controls. The copy includes markup, metadata, folded sections and unsaved edits. Your selection stays in place. To copy only the selection, press ⌘C.

To edit Markdown markers, choose **Show Markdown Source** in the floating controls. Choose **Show Formatted Markdown** to return to the formatted page. The selection stays in place. If the button is hidden, use **Commands** or the Mac **Writing** menu. Choose **Settings → Controls → Markdown Source** to include the button. Turn off **Live Preview** in **Editing** to open documents in source view by default.

## Open a folder on Mac or iPhone

Choose **Open Folder** on the welcome screen, **File → Open Folder** on Mac or **… → Open Folder** on iPhone. Select the top folder in Finder or Files. The app lists supported documents in that folder and its subfolders. It skips hidden items, symbolic links, app packages, common build folders and nested Git checkouts. To open a nested repository, select its own top folder.

In an ordinary folder, search for a name, path or phrase in **Find in all Documents** on Mac or the filter field on iPhone. Check the path beneath a filename to distinguish notes with the same name. Select a note to edit it in place, then choose **Save**. A cloud provider can synchronise changes to files in its folders.

Set **Settings → Repository → Automatic refresh** to check the folder when you return to abcd/Editor and at the selected interval. Choose **Close Folder** in **File** or **…** to leave the folder browser.

On iPhone an abcd-managed folder opens in **Town Square**. Select the enclosing project folder so the app can read its hidden `.abcd` directory. The app makes a local writing copy and keeps the source intact. Use **… → Saved Projects** to continue working on that copy.

## Open a repository on Mac

For a local Git checkout, including a private project, choose **File → Open Repository** (⇧⌘O) and select its top folder. You can also choose **Open Local Checkout** in the public repository window. Managed projects and downloads require Git from Apple’s Command Line Tools or Xcode.

Use the sidebar to browse the selected project. A regular repository opens as a file list. An abcd-managed project opens in **Town Square** with the navigation sidebar closed. Use the leftmost sidebar button to show or hide destinations. The sidebar keeps your choice as you move between pages. The app keeps the ordinary document and its selection separate. Choose **File → Close Repository** to return to it.

For a managed project, the app creates a linked worktree on a dedicated `editor/` branch in its application data. It includes supported local writing under `.abcd/`. Choose the same checkout again to resume that worktree. Opening an individual `.abcd/` file through the ordinary file picker gives you a read-only view. Open its repository to edit it.

## Check and download a public project

1. Choose **Open Public Repository…** on the welcome screen, in the Mac **File** menu, in the iPad sidebar or in the iPhone **…** menu. On iPad, you can also press ⇧⌘O.
2. Keep **GitHub** or select **GitLab**. Enter the organisation or user in the first field. For a GitLab subgroup, include its parent, as in `group/team`. Enter only the repository name in the second field. Omit the URL and `.git` suffix.
3. Choose **Check repository**. Only public abcd-managed projects qualify. The app checks the default branch without signing in. It looks for paths such as `.abcd/work/` or `.abcd/rules.json`. If needed, it reads the public `AGENTS.md` or `CLAUDE.md` at the project root to check for an abcd section, up to 256 KiB per file.
4. Review the provider, project, branch, revision and file count. **File size** totals regular files at that revision. The download can differ in size. **Size unavailable** means the app cannot verify a total. On GitLab, the app checks sizes only for projects with up to 12 unique files, counting identical copies once for this limit. Changing either name or the provider requires a fresh check.
5. To download that revision on Mac, choose **Choose Folder…**, select a parent folder and click **Download**. The app creates a checkout named after the repository. If that name is taken, choose another parent folder. On iPad or iPhone, tap **Download** to keep a local writing copy. Choose **Cancel** to leave without starting the transfer.

The check requires a complete listing of up to 50,000 entries and 16 MiB of listing data. On iPad and iPhone, supported writing files, lab mock-ups and their local assets share a download limit of 1,024 files, 4 MiB per file and 64 MiB in total. If the provider limits requests, try again later. For larger projects, open individual documents in Files.

On iPad or iPhone, choose **Saved Projects** to resume offline. Match the provider, project, short revision identifier and date. Opening the same revision resumes its local edits and history. A different revision creates a separate copy. The app never pushes edits to either provider.

## Follow a link between documents

Open the enclosing folder or project first. Click or tap the label of a local Markdown or Org link. With a keyboard, put the cursor in the link and press **⌃Return** together. For example, `[Tides](02-tides.md)` opens the neighbouring chapter. A matching heading after `#` takes you to that section. Use **Back** to return to the previous document.

## Explore a managed project

On Mac and iPad, check the pills below search in the left sidebar. **GitHub** or **GitLab** identifies the provider of a download. **Remote** marks a project you open through that provider. **Local** marks a checkout or saved copy. A local checkout shows **Git** unless the app recognises a GitHub origin. **abcd** identifies a managed project.

Watch your chosen cat run above the progress message as the project opens. The clouds part and the signs appear as the camera settles. Look for the cat sitting on the quay. It gets up, walks round the fountain and returns to its seat. Select it anywhere on the route to open the project overview.

Select a landmark or its sign. On Mac, right-drag to rotate the map and scroll or pinch to zoom. In full screen, move the pointer to the top to reveal the toolbar. On iPad and iPhone, drag to rotate and pinch to zoom. To pick a destination by name, open the sidebar on Mac or iPad, or choose **… → Town Square** on iPhone. Use **Back** and **Forward** to step through screens. Press **Escape** to go back one step. A sheet, active command or search closes first.

Choose a document in the building’s panel. In a wide window, it opens beside the collection. Choose **×** to return the page to the panel and move back to the square. In a narrow window, use the building illustration above the text to return to the collection. **Reduce Transparency** hides the backdrop. **Reduce Motion** turns off the animated transition.

- Visit the **Fountain** for a summary of intents, open work and handoffs.
- Visit the **Library** building for reference material. Choose **Current** for briefs, research and decisions or **Archive** for past work and releases. Select a category to read its documents. Select the heading again to return to the categories.
- Visit the **Workshop** building for open issues, draft and planned intents, plans and open specifications under **Active**. Look under **Reference** for closed work, shipped intents and superseded intents.
- Use **Observatory** to inspect document formats, revisions and project statistics. **Agent usage** shows token counts and available costs across all projects in abcd Home.
- At the waterfront, use the **Innovation Hub** entrance for reports. Choose **Skunkworks lab** for experiments or **Ideation centre** for ideas. Personal reports from abcd Home appear in a separate read-only section.
- Choose the **Studio** entrance on the same building to open **Design Studio** and review work by status or preview mock-ups.
- Follow the rear jetty to **Agent Post** for handoffs. Enter a note and choose **Save Handoff** to create a local Markdown file under `.abcd/.work.local/handoffs/`.
- Follow the outgoing jetty to **Export Terminal** to save selected reports, recover text or prepare a review.

Use the search field to find a name or relative path. The count shows matches across the whole collection. Choose **Filter** to narrow results by folder, modification date or format. Choose **Sort by** for name, folder, newest first or oldest first. Keep scrolling to load more rows in batches of 60. Use **Filter → Reset** to clear the filters.

For a GitHub download or saved GitHub copy, opening **Agent Post** automatically sends the repository name and owner to GitHub to check public announcements and reservations. It checks the latest commit on up to eight matching branches without signing in. Treat senders and reservations as unverified. Expand **GitHub status** to refresh or **Disconnect** for this session. Reopening a saved GitHub copy enables the check again.

GitLab projects and local checkouts start without a GitHub connection. To check a public GitHub project explicitly, expand **Connect public GitHub status**, enter `owner/project` and choose **Read public status**.

To collect reports, select **+** beside an idea or lab report. In **Export Terminal**, review **Selected reports**, use **−** to remove an item and choose **Export Reports**. Pick a folder outside the repository. The app writes local Markdown copies and leaves the originals intact. Review the copies before sharing them.

In **Settings → Repository**, set **Automatic refresh** to the number of minutes between local scans, or zero to turn it off. The default is five minutes. Enable **Show Refresh button** for a manual scan. Refresh reads the local copy without fetching remote changes.

## Choose a Town Square style

1. Open **Settings → Town Square**. Choose **Playful** for full animation, **Contemporary** for standard animation or **Modernist** for a still town.
2. To try another design, select its thumbnail under **Experimental**. Choose **Space Station**, **Medieval European Village**, **Medieval Japanese Village**, **English Village** or **Retro (80s)**. The selected design starts with full animation and joins the three main options in **Style**. Choosing a different design removes the first experimental choice from the menu.
3. Choose **Explore designs** for a larger preview without opening a project. Select a landmark to move closer, then choose **Back to Town Square**. Choose **Close** to keep your selection or **Use style** to select the preview.
4. Use **Animate** and **Animation detail** to adjust the selection. **Quiet** moves only the cat. **Standard** adds people, traffic and deliveries. **Full** also moves the scenery and sky. With **Reduce Motion** on, the town stays still.
5. Choose **Save** to apply your choices. Reopening the same style keeps your adjustments. Choose **Cancel** to discard changes.

Try **Retro (80s)** to see three cars and a striped van circle the fountain. Look for the stunt plane with **Full** selected. In **Modernist**, switch on **Animate** and select **Full** to see the slower traffic and the airship.

## Review project work in Design Studio

Open **Studio** on the map or **Design Studio** in the destination list. On Mac and iPad, read across **Past**, **Present** and **Future**. On iPhone, select one period at a time, starting with **Present**.

Choose a non-zero count to see one period or a row name to see all periods for that type.

| Choose this row | Past | Present | Future |
| --- | --- | --- | --- |
| **Intents** | Shipped or superseded | Planned | Draft |
| **Issues** or **Specs** | Closed | Open | — |
| **Plans** or **Mock-ups** | — | All | — |

Use **Back** to return from a document to its list, then select the list heading to return to the counts.

## Preview a lab design

1. Open **Design Studio** and choose **Mock-ups** or its **Present** count.
2. Find the lab by name or type part of the design name into **Filter designs**. A house icon marks a lab from abcd Home.
3. Select a design. Try the controls on an HTML page, zoom in on an image or move between PDF pages. Use **Close** or **Escape** to return to the list.

Keep project mock-ups in the lab’s `state/design`, `design` or `mockups` folder. For abcd Home labs use `state/design`. On iPhone, reopen a managed folder through **Open Folder** to preview its designs. Its saved writing copy excludes the designs. Public downloads include supported designs on both iPhone and iPad.

Studio recognises HTML and HTM pages, PNG, JPEG, GIF, WebP and AVIF images, and PDF files. Keep supporting artwork in `assets`. In a folder that also contains HTML, use a distinct name such as `checkout-mock.png` or place a standalone design under `screens/`. A same-named image beside an HTML page stays out of the list. If the list is incomplete, check the limits of eight subfolder levels, 8,192 entries and 1,024 designs per scan.

HTML previews are interactive by default. A preview uses local styles, scripts, images and fonts inside its design folder. Links to external sites, network requests and files outside that folder are blocked. Designs that rely on an online service can appear incomplete. Preview interactions leave the source files untouched.

To disable scripts and form editing, choose **Settings → Repository → Design Studio → Use static previews**, then **Save**. Changing the setting closes the open preview. Select a design again to use the chosen mode.

Image and PDF previews are read-only. Animated images show their first frame. Choose an unencrypted PDF with up to 128 pages or an image with up to 32 million pixels and at most 16,384 pixels on each side. A local preview file can be up to 8 MiB. Public downloads on iPad and iPhone allow 4 MiB per file.

## Read abcd Home across projects

On Mac, the app looks for `~/.abcd.noindex/`. If prompted, choose **Allow Access** to let it read that folder. Open **File → Open abcd Home** to browse supported notes in Labs, Ideate, Inbox, Notes, Handoffs and Briefs.

Choose **Open abcd Home** in the iPad sidebar or the iPhone **…** menu, then **Allow Access**. In Files, select a copy of `.abcd.noindex` or the folder directly enclosing it. Access lasts for the session. This copy is separate from the Mac’s live folder. Keep private material in a location you control.

With the project closed, open a note and choose **Save a Copy** to make a new file outside abcd Home. The original stays read-only.

## Look up and edit a glossary

In **Library**, select the floating **Glossary** button over **Current** or **Archive**. The button appears when the brief contains a `glossary.md` file. Type part of a term or definition in **Find a term** and choose an entry. Edit its definition directly. Keep the definition to one paragraph. The list moves above the definition in a narrow window.

Choose **+** to add a term. Pick a section, enter the term and its definition, then choose **Add Term**. You can leave the definition blank and fill it in later. The app recognises entries such as `**Chapter** — A Markdown file in a book.` and preserves the surrounding Markdown. Use **History** to revisit an earlier revision or **Save** to write the selected revision to the local writing copy.

## Edit and recover managed text

Edit the body of a chapter. Headings in `.abcd/` documents stay locked. To change a supported YAML value, enable **Allow unlocking YAML** in **Settings → Repository**, save the setting, select the YAML padlock and choose **Unlock YAML**. Use the inspector form. Leaving the document locks it again.

Open **History** in the document inspector. Select the original or an edit to restore its text. Use **Back** to reach its parent and **Forward** to choose a child. Edit an earlier version to start a branch. The other versions stay available. Highlights mark changed text. Choose **Save** to write the selected version to the local writing copy.

### Export from iPad or iPhone

1. Open **Export Terminal** in Town Square. On iPhone, you can also choose **… → Export Terminal**.
2. Under **Edited documents**, tap each file to include. Check the selection count before you export. A filter can hide a selected file.
3. Choose **Export Selected Changes** and save the ZIP in Files. Choose **On My iPhone** or **On My iPad** for a local destination. The ZIP contains the current text of each selected document in its folder structure. It excludes the revision history. Check the contents before sharing.
4. For a separate copy of one version, expand **Recover a revision**, choose the file and tap the revision. To export all versions, expand **History** and choose **Plain text** or **JSON**. This export includes deleted text and other branches.

If a writing copy is unavailable, choose **Saved Projects**. Tap the clock beside the project to recover from its local history. Keep a separate backup before removing the app.

### Export from Mac

In **Export Terminal**, choose the output you need.

- Choose **Plain text** or **JSON**, then **Export History**. The report includes the original text, changes, times, revision identifiers and parent links for every edited file. Check it for private notes before sharing.
- Under **Recover a revision**, choose a document and a version, then **Recover a Copy**. Choose a new file outside the repository. This leaves the active revision unchanged.
- Choose **Prepare Worktree for Review** to write each selected revision and reveal the folder in Finder. Give the reviewing agent access to this folder. The app keeps the worktree locally without committing, pushing or merging it. If another program changes a file, recover a separate copy and compare the two versions.

If the checkout moves or the worktree is unavailable, close any open repository and choose **File → Recover Repository History**. Select the project by name, branch suffix and date. Use **Export History** or **Recover a Copy** to save a new file outside the repository. This works while the app’s private history remains on this Mac. It covers changes made in abcd/Editor. Keep a separate backup of your work.

## Navigate the iPad sidebar

The first writing page opens with the sidebar and inspector closed. Use the left sidebar button to show or hide the project, documents and outline. Tap **Find in all Documents** to search by filename or content. Select a result to jump to it. Select a heading under **Document outline** to move within the page. Use the disclosure arrows to hide or show subheadings.

Choose **+** beside **Documents** for file commands or **…** beside the project name for **Close Repository**. **Settings** stays at the foot of the sidebar. The toolbar above the page provides **Commands**, **Focus** and **Show Inspector**.

Touch and hold a draft to choose **Save a Copy** or **Discard**. Confirm **Discard** to remove the draft from the sidebar. Its saved revisions remain in **Document History**. Touch and hold a recent document to save a copy without leaving the active page.

## Navigate the Mac sidebar

The sidebar highlights the document when it opens. Move the cursor into a section to highlight its heading instead. Select the active file under **Documents** to return to its start. Choose another draft or recent file to switch documents.

Hover over a document to reveal its down arrow. On the first row, choose the arrow to **Save** the active document. On another draft or a recent file, choose **Save a Copy** and pick a destination. The active document and its unsaved edits stay in place.

To delete a document, hover over its name and click the bin. Check the file path and choose **Move to Trash** or **Cancel**. For an untitled document, **Discard** removes the draft from the sidebar. Recorded edits remain in **Document History**.

With the sidebar open, press **⇧⌘F** or click **Find in all Documents**. Type part of a name or phrase to search the active text, including unsaved edits, and the contents of other drafts and accessible recent documents. Choose a result to go to its first match. Clear the field to see the usual list.

When a document has headings, choose one under **Document outline** to jump to it. Use the disclosure arrows to hide or show subheadings. A sidebar search shows matching headings and their parents. Deep Org headings share the sixth indentation level.

In an ordinary document with headings, place the cursor outside code blocks and metadata, then choose **+** beside **Document outline**. Type the title. The heading uses the current level.

## Join wrapped lines in paragraphs

Open **abcd/Editor → Settings → Editing** on Mac, **Settings → Editing** in the iPad sidebar or **… → Settings → Reading and writing** on iPhone. Turn on **Join wrapped lines** and choose **Save**. The setting starts off.

The editor replaces single line breaks within ordinary paragraphs with spaces when you turn the setting on and when you open a file. Blank lines separate paragraphs. In Markdown, end a line with two spaces or a backslash to keep an intentional break. In the opening YAML block, look for blue keys and smaller monospaced text. In ordinary documents you can edit the metadata directly. Joining leaves it intact. Managed documents, JSON and YAML files keep their original line breaks.

Choose **Undo** once to restore the line breaks or **Save** to keep the joined text. If part of the document is folded or narrowed, the editor skips the current document when you turn the setting on. Open it with the setting on to join the lines.

## Change the appearance and zoom

On Mac, open **View → Appearance**. On iPad, open **Settings → Startup** and select **Appearance**. On iPhone, open **… → Appearance**. Choose **Light**, **Dark** or **System** to follow the device setting. Choose **Save** if you use the Settings pane.

In **Settings**, open **Editing** on Mac or iPad, or find **Reading and writing** on iPhone. Choose **Editor font** and save. **System** is the default. Choose **SF Mono**, **Menlo**, **Monaco** or **Courier New** for fixed-width text. The menu lists fonts available on your device. The choice affects the display and leaves the file contents unchanged.

Choose **Settings → Colors**. Select **Light** or **Dark** and choose a colour for body text and each of the six heading levels. Check the preview and choose **Save**. **Reset Palette** restores the selected appearance.

In **Settings → Controls**, select the buttons to show in the floating footer and choose **Save**. From left to right, the controls are **Format**, **Zoom**, **Find in this Document** and **Copy Document Source**, followed by **Markdown Source** when available. Select the magnifier to expand the search field. On a narrow page, the field can fill the footer. Choose **×** to collapse it. Clear all choices to hide the footer or use **Focus** to hide it temporarily.

With the editor active, press **⌘+** or **⌘=** to enlarge the text, **⌘−** to shrink it and **⌘0** to restore 18 pt. Use the minus and plus magnifiers beside **Find**. Select **100%** between them to restore 18 pt. These commands also appear in the **View** menu on Mac and the **…** menu on iPhone. Zoom leaves the file contents unchanged.

## Choose a cat

Open **abcd/Editor → Settings → Startup** on Mac, **Settings → Startup** in the iPad sidebar or **… → Settings** on iPhone. Under **Mascot**, select **Ink**, **Patches**, **Cloud**, **Chai** or **Pebble**. A tick marks your choice. Choose **Save** to apply it or **Cancel** to keep your current cat.

On iPhone and iPad, dismiss the icon change alert and look for the selected cat on the Home Screen. On Mac, the Dock shows your cat while the app runs. Finder shows Ink. Select **Ink** and save to restore the default icon with its red bow tie and pale blue background.

Your cat appears in every start animation, hops on the welcome screen, runs above the loading message and explores Town Square. To try a different cat before saving, choose one under **Mascot** and preview **Paper Planes** or **Shooting Stars**.

## Choose a start animation

Open **abcd/Editor → Settings → Startup** on Mac, **Settings → Startup** in the iPad sidebar or **… → Settings** on iPhone. Under **Start animation**, choose a favourite to play every time, **Random** for a fresh draw on each launch or **Off**. **Cat on a Cloud** is the default. Press the play button to preview your selection, then choose **Save**. Reduce Motion suppresses both playback and previews.

To write a greeting across the window, choose **Welcome Message** and edit **Welcome message**. Clear the field to use “Welcome to abcd/Editor”. Preview the lettering before you save. **Random** also includes this animation.

The animation fills the app window and lasts four seconds on iPad. On Mac, the sidebar stays closed during playback and on the welcome screen, even with playback off. Choose **New Text Document** to show the writing sidebar. Start typing to go straight to the document.

## Find a command

Choose **⌘** beside **Focus** in the Mac or iPad toolbar, tap **… → Commands** on iPhone, or press `M-x`. Search by action, command name or key sequence. Choose a result to run it. To see which keys can follow a prefix, type the prefix and then `C-h`. Press Escape to cancel.

- Press `C-Space` to set the mark, move by word with `M-f`, then cut with `C-w` or copy to the kill ring with `M-w`. Yank with `C-y` and cycle through earlier kills with `M-y`.
- On Mac, choose **Find in this Document** in the floating controls or press **⌘F** in the editor. On any device, search with `C-s` or `C-r`. On Mac, type in the search field to preview a match. Press Return to keep the match or Escape to restore the original selection. For replacement use `M-%`. **Replace All** acts on the selection or from the cursor to the end.
- Record a keyboard macro with `C-x (`, finish with `C-x )` and replay with `C-x e`. Prefix a command with `C-u 3` to run it three times.
- Start a heading with a hash in Markdown or an asterisk in Org, followed by a space. Use the outline to jump, Tab on a heading to fold, `C-x n n` to narrow and `C-x n w` to widen. Use `C-c C-t` to cycle a task's status.
- Choose **Focus** to hide the controls. A brief reminder appears in the centre of the window. Press Escape to return. On Mac and iPad, only the panels open when you entered Focus return. If a command is active, press Escape once to cancel it and again to leave Focus. On a touch screen use the button in the top corner.

## Customise the editor

Choose **Settings** at the bottom of the Mac or iPad sidebar. In **Search Settings**, type a category or option such as `Mascot` or `Automatic refresh`. Search accepts English and the selected language. Select a matching pane or clear the search to browse all three groups.

- **Writing** contains **Startup**, **Editing** and **Colors**.
- **Input** contains **Controls** and **Keyboard**.
- **Workspace** contains **Repository**, **Town Square** and **Advanced**.

On iPhone, open **… → Settings**. Use the compact list to change **Reading and writing** options, open **Colors**, **Controls**, **Repository** or **Town Square**, or scroll to the mascot and keyboard settings. Return to the main Settings list to **Save** or **Cancel**.

To set the language, use **Startup** on Mac or iPad or **Reading and writing** on iPhone. Leave **Language** and **Appearance** set to **System** to follow the device preferences. To override the language, choose English, French, German or Japanese. For another language, choose **Import Language Pack** and select a JSON file up to 512 KB, for example `{"name":"Español","translations":{"Settings":"Ajustes"}}`. Keep every `%@` placeholder. Untranslated strings use English.

Choose **Colors** to customise body text and six heading levels. Select **Light** or **Dark**, choose a colour for each level, check the sample and save. Each appearance has its own palette.

Choose **Editing** on Mac or iPad to set the font and text size and choose how to handle wrapped lines. On Mac, use **Save** at the bottom of Settings to apply changes or **Cancel** to discard them. For additional file extensions, open **Advanced** on Mac or iPad. Under **Additional formats**, enter an extension without its dot, choose the editing mode and select **Add Extension**.

Under **Keyboard** on Mac or iPad, or **Modifier keys** on iPhone, assign each physical key a role. These settings apply inside the editor. Choose **Pass through** to keep the platform behaviour for a modifier. Use **Custom keys** to add a binding, choose **Unbind** to remove a default, or remove an override to restore its default. Save the settings. The system can reserve shortcuts before they reach the app.

## Define a reusable sequence

Choose **Edit Configuration as JSON**. Keep the settings you want to retain. Add a named sequence under `macros`, then bind it by name under `bindings`. This example also treats `.notes` files as Org and swaps Command and Option.

```json
{
  "extensions": { "notes": "org" },
  "modifiers": { "command": "M", "option": "s" },
  "macros": { "cut-line": ["beginning-of-line", "kill-line"] },
  "bindings": { "C-c j": "cut-line" }
}
```

Choose **Save**. The app checks command names and conflicting prefixes. Each sequence takes up to 256 editing commands that need no further input. Use command names from the command list. The configuration contains data only and runs locally on this device.
