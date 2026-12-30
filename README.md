<div align="center">
  <img src=".github/assets/editor.png" width="116" height="116" alt="Ink, a black and white cat with a red bow tie">
  <h1>Towncat</h1>
  <p><strong>Write the words. Keep the Markdown.</strong></p>
  <!-- web:tagline -->
  <p>A lightweight text editor for abcd-managed repositories.</p>
  <!-- /web:tagline -->
  <p><a href="https://intentdriven.sh/Towncat/">Project page</a> · <a href="#example">Try a note</a> · <a href="#native-preview">Native preview</a> · <a href="#presentations">Presentations</a> · <a href="docs/README.md">Documentation</a></p>
</div>

<!-- web:intro -->

Towncat is a lightweight text editor for Mac and iPad. It also allows you to
keep track of abcd-managed repositories.

<!-- /web:intro -->

## Example

![The harbour note in Towncat on Mac, with the outline on the left and formatting controls below the page](.github/assets/harbour.png)

Paste this note into a new Markdown document.

```markdown
# A morning at the harbour

The **first ferry** leaves at *seven*. Meet by the clock
above the ticket office.

- Pack the field notebook
- Bring a flask of tea
- Sketch the lighthouse from the deck
```

With **Live Preview** on, the heading, emphasis and list appear as you write.
Choose **Show Markdown Source** to edit the punctuation, then **Show Formatted
Markdown** to read the page again. Both views use the same file.

## Native preview

The [native writing app](docs/how-to/use-the-native-editor.md) opens plain text,
Markdown and Org files. The preview requires Xcode 27 and macOS, iPadOS or iOS 27.

The native preview includes `native/Editor.xcodeproj`. The public GitHub
checkout contains the presentation editor. From the folder containing the
native preview checkout, run

```sh
open Editor/native/Editor.xcodeproj
```

Select the **Editor** scheme and press **⌘R**. For device signing and a sample
project, see [Test on iPhone and iPad](docs/how-to/test-editor-on-iphone-and-ipad.md).

## Presentations

The separate presentation editor turns the same Markdown into an article or
a slide deck. It is Towncat 0.5.0, and it is experimental: the native app is
planned to replace it as 0.6.0. Clone the public repository to explore the
examples.

```sh
git clone https://github.com/intentdriven/Towncat.git
```

Start with [Your first talk](docs/tutorial-your-first-talk.md) or
[preview an article](docs/how-to-preview-and-read-the-article.md).

## Project

<!-- BEGIN ABCD:licence sha256=ed02ca2c7708e306e3cf0bfdc952c85ab0ec4398780f0b7d7ee56e3b6631e50b -->
Licensed under the MIT License; see [LICENSE](LICENSE).
<!-- END ABCD:licence -->

<!-- BEGIN ABCD:links sha256=5d4ef588ac406f071c9c709f91afb19b3026a8f45d8cb1eaed3009d6d16dc19a -->
- [Changelog](CHANGELOG.md)
<!-- END ABCD:links -->
