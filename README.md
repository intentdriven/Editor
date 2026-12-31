<div align="center">
  <img src=".github/assets/editor.png" width="116" height="116" alt="Ink, a black and white cat with a red bow tie">
  <h1>Towncat</h1>
  <p><strong>Write the words. Keep the Markdown.</strong></p>
  <p>A lightweight Markdown editor for notes and presentations.</p>
  <p><a href="#download">Download</a> · <a href="#example">Example</a> · <a href="#build-from-source">Build from source</a> · <a href="docs/README.md">Documentation</a> · <a href="#the-next-version">The next version</a></p>
</div>

Towncat turns the same Markdown files into an article you can read and a slide
deck you can present. You write with Emacs keys, and your text stays in plain
files on your Mac.

**Version 0.5.0 is experimental.** A native app is planned to replace it as
0.6.0.

## Download

1. Download `Towncat.zip` from the
   [0.5.0 release](https://github.com/intentdriven/Towncat/releases/tag/v0.5.0)
   and unpack it.
2. Open Towncat. macOS blocks it the first time, because the app is not signed
   with a paid Apple certificate.
3. Open **System Settings > Privacy & Security**, find the message about Towncat
   and choose **Open Anyway**.

The app is built on macOS 15 for Macs with Apple silicon and for Intel Macs.
Older versions of macOS are untested. The release page lists the known faults.

## Example

Save this note as plain text in a file called `harbour.md`. In Towncat, press `C-x C-o`, choose **A single
file** and pick it. `C` is the Control key.

```markdown
# A morning at the harbour

The **first ferry** leaves at *seven*. Meet by the clock
above the ticket office.

## What to bring

- Pack the field notebook
- Bring a flask of tea
- Sketch the lighthouse from the deck
```

| Press | To |
|---|---|
| `C-c C-v` | read it as an article |
| `C-c C-p` | present it as slides; `s` shows the speaker notes |
| `C-c C-e` | export the article or the slides as a folder |
| `C-x C-s` | save |
| `C-h b` | see every key |

The article shows the whole note. In the slides, each heading here becomes a
slide, and the text below it becomes your speaker notes. For a longer walk
through the app, start with [Your first talk](docs/tutorial-your-first-talk.md).

## Build from source

You need Node.js 24, Rust and the Xcode command line tools.

```sh
git clone https://github.com/intentdriven/Towncat.git
cd Towncat
npm install
npm run tauri dev
```

## The next version

Towncat 0.6.0 is planned as a native app. It is not released, and its code is
not in this repository yet. This is how its
[project page](https://intentdriven.sh/Towncat/) introduces it:

<!-- web:tagline -->
A lightweight text editor for abcd-managed repositories.
<!-- /web:tagline -->

<!-- web:intro -->

Towncat is a lightweight text editor for Mac and iPad. It also allows you to
keep track of abcd-managed repositories.

<!-- /web:intro -->

Its guides are here to read ahead; they need the native app's code:
[write in the native app](docs/how-to/use-the-native-editor.md) and
[run it on an iPhone or iPad](docs/how-to/test-editor-on-iphone-and-ipad.md).

## Project

<!-- BEGIN ABCD:licence sha256=ed02ca2c7708e306e3cf0bfdc952c85ab0ec4398780f0b7d7ee56e3b6631e50b -->
Licensed under the MIT License; see [LICENSE](LICENSE).
<!-- END ABCD:licence -->

<!-- BEGIN ABCD:links sha256=5d4ef588ac406f071c9c709f91afb19b3026a8f45d8cb1eaed3009d6d16dc19a -->
- [Changelog](CHANGELOG.md)
<!-- END ABCD:links -->
