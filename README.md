# Our Conversation

A small interactive conversation designed for GitHub Pages. It needs no build tools or server-side code.

## Add media

- Aurobinda's profile picture is `assets/images/Profile Picture.jpeg` and appears as the chat avatar.
- "Hello" and "What's up?" appear together in one message. A down arrow appears after the effort message; clicking it reveals "I love you" after a 3-second pause. `assets/songs/1.mp3` loops after "I love you" until the next arrow is clicked. If autoplay is blocked, the first arrow click starts the audio and the next click stops it and continues.
- Clicking the arrow stops and resets `assets/songs/1.mp3`, then reveals "Why do you want me to turn on my camera?" and "Because ...". `assets/songs/2.mp3` starts one second after "Because ..." and loops; 12 seconds later, `assets/images/3.jpeg` fills the screen.

Keep file names and letter case consistent with the paths above. Media is stored with the site files; there are no in-app upload controls.

## Conversation behavior

- Scripted messages appear 0.5 seconds apart, except "I love you", which appears after a 3-second pause.
- The conversation starts from the beginning whenever the page is refreshed or reopened. The light/dark choice is stored in that visitor's browser with `localStorage`; it is not sent to GitHub or shared with other visitors.
- Use **Restart** to replay the conversation from the beginning.

## Publish with GitHub Pages

1. Merge approved changes into the repository's `main` branch.
2. In the repository, open **Settings > Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, then save.
4. Open the Pages URL shown in Settings to check the published site.

The repository, published page, and uploaded media may be publicly viewable. Only upload messages, images, and music you have permission to share.