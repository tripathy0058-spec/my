# Our Conversation

A small interactive conversation designed for GitHub Pages. It needs no build tools or server-side code.

## Add media

- Aurobinda's profile picture is `assets/images/Profile Picture.jpeg`.
- Upload a shared picture as `assets/images/photo1.jpg`. Select a thumbnail to view it larger.
- The music is `assets/songs/1.mp3`. It starts when Aurobinda's "I love you" message appears; visitors can also use the play button.

Keep file names and letter case consistent with the paths above. Photo messages can be added to `storyMessages` in `script.js` with a `photo` path and optional `text` caption.

## Conversation behavior

- The scripted messages appear 0.3 seconds apart. After Aurobinda's third `...`, the down arrow reveals the rest.
- Visitors can send replies after the scripted story finishes.
- Progress, replies, and the light/dark choice are stored in that visitor's browser with `localStorage`. They are not sent to GitHub or shared with other visitors; this static site has no backend.
- Use **Restart** to clear the saved conversation on the current browser and play it again.

## Publish with GitHub Pages

1. Merge approved changes into the repository's `main` branch.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.
4. Open the Pages URL shown in Settings to check the published site.

The repository, published page, and uploaded media may be publicly viewable. Only upload messages, images, and music you have permission to share.