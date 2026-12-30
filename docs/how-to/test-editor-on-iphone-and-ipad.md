# Run abcd/Editor on your iPhone or iPad

Use a Mac with Xcode 27, a data cable, an Apple Account and a device running iOS 27 or iPadOS 27 or later. The same Editor project builds for both devices. A free Personal Team works for testing your own devices.

## Install from Xcode

1. Unzip the source project if necessary. Open `native/Editor.xcodeproj` on your Mac and select the **Editor** scheme.
2. In **Xcode → Settings → Apple Accounts**, sign in with your Apple Account.
3. Press **⌘1** to show the Project navigator. Click the **blue Editor project icon** at the top of the left column. In the project editor, look below **PROJECT** for the **TARGETS** heading. Select **Editor** with the app icon, then **Signing & Capabilities**. If the list is hidden, use the project or target selector at the top of the editor to select the app. Choose **Set Up Signing** if it appears. Otherwise enable **Automatically manage signing** and select your team. If Xcode reports that the bundle identifier is unavailable, enter a unique identifier and use that same identifier on both devices.
4. Connect and unlock the device. Accept the trust prompt on the device. Select the device by name in the run destination menu. If it is missing, choose **Manage Devices** to finish pairing in Device Hub.
5. On the device, open **Settings → Privacy & Security → Developer Mode** after pairing starts. Turn it on, restart, then confirm **Enable** and enter the device passcode. This permits locally signed development apps to run.
6. Press **⌘R** in Xcode. Wait for abcd/Editor to open. Look for Ink’s face and red bow tie on a pale blue background on the Home Screen. If Xcode asks for an iOS platform component, install it and run again. Repeat the device steps for the other device.

With a Personal Team, the provisioning profile expires after seven days. Run the same project again with the same team and bundle identifier to reinstall. Keep important notes in Files, with separate backups.

## Check the first launch and mascot

1. Start with **Reduce Motion** off and no recovery draft. On iPad, use a full-width landscape window and check that the start animation lasts four seconds. Look for Ink hopping on the welcome screen. Choose **New Text Document**. On iPad, check that the sidebar and inspector both start closed.
2. Tap **Show Sidebar → Settings** on iPad. Check the **Writing**, **Input** and **Workspace** groups. Type `Mascot` in **Search Settings** and choose **Startup**. On iPhone, open **… → Settings** and scroll to **Mascot**.
3. Select **Patches**. Preview **Paper Planes**, then choose **Cat on a Cloud** under **Start animation**. Save and check the Home Screen icon. Relaunch the app and look for Patches on the cloud and the welcome screen. To restore the default icon, select **Ink** and save.

## Check a public project on iPad or iPhone

Use a small public abcd-managed test project on GitHub or GitLab. For the checks below, choose one whose default branch contains a brief with an editable paragraph, a draft intent and a lab mock-up. Example paths are `.abcd/development/brief/Welcome.md`, `.abcd/development/intents/drafts/Quay.md` and `.abcd/development/research/labs/coast/design/map.html`.

1. Choose **Open Public Repository…** on the welcome screen, in the iPad sidebar or in the iPhone **…** menu. On iPad you can also press ⇧⌘O.
2. Keep **GitHub** or choose **GitLab**. Enter the organisation or group and the repository name separately. Include any GitLab subgroup in the first field. Tap **Check repository**. Check the provider, branch, revision, file count and size or **Size unavailable**. Change one name and check that **Download** disappears.
3. Restore the name, check again and tap **Download**. Look for your cat above the progress message and then seated on the quay in **Town Square**. Open the iPad sidebar to check the provider, **Remote** and **abcd** pills. On iPhone, check the project section of the **…** menu.
4. Tap the cat for the project overview. Return to the square, open **Library → Current → Brief** and select the test document. Edit its body. Open **Show Inspector → History** on iPad or **Document → History** on iPhone. Select a revision, then return to the latest one. Rotate the device, enter **Focus** and leave it.
5. Open **Export Terminal** in the square. Under **Edited documents**, select the brief and choose **Export Selected Changes**. Save to **On My iPad** or **On My iPhone**. In Files, expand the ZIP and check the paragraph at its original relative path. The app keeps the history on the device and never pushes changes to the provider.
6. Choose **… → Close Repository** beside the project name in the iPad sidebar or in the iPhone menu. Disconnect from the network. Choose **Saved Projects**, match the provider and revision, then check the **Local** label, text and history. Reconnect.

## Check the town and Design Studio

1. Open **Settings → Town Square**. Select **Contemporary** and check for **Standard** animation. Select **Modernist** and check that **Animate** is off. Tap the **Retro (80s)** thumbnail in **Experimental**. Check for **Full** animation and four options in **Style**. Choose **Explore designs**, tap a building, then choose **Back to Town Square** and **Use style**. Save the settings. On iPhone, return to the main Settings list to save.
2. In the open project, look for three cars and a striped van circling the fountain. Watch for a stunt plane crossing the sky. Choose **Standard** for traffic without sky movement, then **Quiet** for just the cat. With **Reduce Motion** on, check that the town stays still.
3. Choose **Studio** beside **Innovation Hub**. On iPad check all three columns. On iPhone check that the period starts at **Present**, then select **Future**. Tap the **Intents** count under **Future** and open the draft. Tap **Back** to return to that list and **Forward** to reopen the draft.
4. Return to the counts. Choose **Mock-ups** or its **Present** count and open the lab design. Close it, turn on **Settings → Repository → Use static previews**, save and reopen it. Check that the HTML preview is read-only. Restore your preferred setting.
5. For a GitHub download, open **Agent Post** to check public branches. Under **GitHub status**, choose **Disconnect** for this session. Reopening the saved GitHub copy enables the check again. For GitLab, check that GitHub status needs an explicit connection.

## Test a single document

Use a disposable note and a single abcd/Editor window. On iPad, use the pencil to start a note and **+** beside **Documents** for file actions. On iPhone use **…**.

1. Close any open project. Choose **New Text Document** on the welcome screen or **New** in the file menu. Select **Format → Markdown** and type `# Harbour`, a blank line and two lines beginning with `- `. Check the keyboard, wrapping, heading colour and outline. In the footer, look for **Format**, **Zoom**, **Find** and **Copy** in that order, with the Markdown source toggle last when available.
2. Choose **Save As**, select **On My iPad** or **On My iPhone**, enter a unique filename ending in `.md` and tap **Save**.
3. Type a second paragraph. Check for **Edited** beside the filename. Use the preview in Files to check that the original still contains the first version. Return to the editor, choose **Save** and check the file again in Files.
4. Open **Document History** in the sidebar on iPad or in **…** on iPhone. Select the named file to recover an untitled copy. Try restoring a revision there and check that the original stays intact.
5. On iPad, resize the window and check the on-screen keyboard. With a hardware keyboard, try ⌘N for a fresh draft and Control-X followed by Control-S to save.

See Apple’s guides to [running on a device](https://developer.apple.com/documentation/xcode/running-your-app-on-simulated-or-physical-devices), [Developer Mode](https://developer.apple.com/documentation/xcode/enabling-developer-mode-on-a-device) and [Personal Team limits](https://developer.apple.com/help/account/basics/about-your-developer-account).
