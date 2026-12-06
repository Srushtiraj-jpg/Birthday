# ✦ Cinematic Birthday Surprise Website for Ankush Gowda ✦

A bespoke, responsive, retro-classic & dark academia birthday experience built with HTML5, CSS3, and vanilla JavaScript for **Ankush Gowda** (December 6).

---

## 📖 Project Overview & Structure

```text
ankush_birthday_website/
├── index.html            # Main semantic markup & content structure
├── style.css             # Cinematic dark academia styling, animations & responsive rules
├── script.js             # Central audio coordinator, interactive quiz, countdown & particle engine
├── README.md             # Complete beginner-friendly setup, customization & Netlify deployment guide
└── assets/               # Media directory for all photos, videos, and music
    ├── photo1.jpg        # Memory Photo 1 (Chapter I)
    ├── photo2.jpg        # Memory Photo 2 (Chapter II)
    ├── photo3.jpg        # Memory Photo 3 (Chapter III)
    ├── photo4.jpg        # Memory Photo 4 (Chapter IV)
    ├── photo5.jpg        # Memory Photo 5 (Chapter V)
    ├── photo6.jpg        # Memory Photo 6 (Chapter VI)
    ├── photo7.jpg        # Memory Photo 7 (Chapter VII)
    ├── photo8.jpg        # Memory Photo 8 (Chapter VIII)
    ├── video1.mp4        # Reel 1 Video
    ├── video2.mp4        # Reel 2 Video
    ├── video3.mp4        # Reel 3 Video
    ├── video4.mp4        # Reel 4 Video
    ├── video5.mp4        # Reel 5 Video
    ├── video6.mp4        # Reel 6 Video
    ├── video7.mp4        # Reel 7 Video
    ├── video8.mp4        # Reel 8 Video
    ├── video9.mp4        # Reel 9 Video
    ├── background-music.mp3 # Ambient continuous background soundtrack
    └── bekarar.mp3       # Dedicated vinyl player track ("Bekarar")
```

---

## 🚀 1. How to Preview the Website Locally

You can preview the website in any modern web browser using any of these simple methods:

### Option A: VS Code Live Server (Recommended)
1. In VS Code, install the extension **Live Server** (by Ritwick Dey).
2. Right-click [`index.html`](file:///c:/MyProjects/A_brdy_web/index.html) and select **"Open with Live Server"**.
3. Your browser will automatically open `http://127.0.0.1:5500`.

### Option B: Python Local Server
Open your terminal inside this project directory and run:
```bash
python -m http.server 8000
```
Then visit `http://localhost:8000` in your web browser.

### Option C: Node.js `npx serve`
Run:
```bash
npx serve .
```

---

## 📸 2. Adding All 8 Photos

Place your 8 photographs directly into the [`assets/`](file:///c:/MyProjects/A_brdy_web/assets) folder with these exact names:
- `photo1.jpg`
- `photo2.jpg`
- `photo3.jpg`
- `photo4.jpg`
- `photo5.jpg`
- `photo6.jpg`
- `photo7.jpg`
- `photo8.jpg`

> **Note**: Both portrait and landscape photos are automatically fitted into vintage polaroid frames without stretching or distortion. Until you add your photos, elegant dark-academia placeholders are displayed automatically.

---

## 🎬 3. Adding All 9 Videos

Place your 9 MP4 video clips into the [`assets/`](file:///c:/MyProjects/A_brdy_web/assets) folder with these exact names:
- `video1.mp4`
- `video2.mp4`
- `video3.mp4`
- `video4.mp4`
- `video5.mp4`
- `video6.mp4`
- `video7.mp4`
- `video8.mp4`
- `video9.mp4`

---

## 🎵 4. Adding the Background Music File

1. Choose a soft, ambient instrumental or acoustic MP3 track.
2. Save it into the `assets/` folder as:
   ```text
   assets/background-music.mp3
   ```
3. When visitors open the site or click "Open Your Birthday Surprise", background music begins looping gently.

---

## 🎷 5. Adding Ankush's Favourite Song ("Bekarar")

1. Place the MP3 audio file for *Bekarar* into the `assets/` folder as:
   ```text
   assets/bekarar.mp3
   ```
2. In the "For the Song You Love — Bekarar" section, clicking **Play Bekarar** will spin the vinyl record, rotate the turntable tonearm, and play the song while smoothly pausing the background music.

---

## ✍️ 6. Changing the Personal Letter & Birthday Message

### Editing the Sealed Wax Letter:
Open [`index.html`](file:///c:/MyProjects/A_brdy_web/index.html) and search for `<div class="letter-body">` around line 330:
```html
<div class="letter-body">
  <p>Your custom message here...</p>
</div>
```

### Editing the Final Birthday Reveal:
In [`index.html`](file:///c:/MyProjects/A_brdy_web/index.html), search for `<div class="surprise-message-body">` around line 450. You can easily tweak any lines, compliments, or inside jokes.

---

## 🔇 7. How Browser Autoplay Restrictions Work

Modern web browsers (Chrome, Safari, iOS, Android) block audible audio from playing automatically without prior user gesture to prevent spam.
- Our site handles this gracefully: when the visitor clicks **"Open Your Birthday Surprise"** on the 3D book cover, it acts as a user interaction, enabling audio seamlessly.
- If autoplay is ever prevented, a subtle golden pill banner (**"Tap here to begin background music"**) appears in the bottom right corner without throwing errors.
- Visitors can also use the floating music dock in the navigation bar to toggle play/pause or mute anytime.

---

## 🎛️ 8. Audio Coordination System

The website features a central JavaScript audio controller that enforces clean audio priority:

| Scenario | Background Music | Bekarar Vinyl Track | Video Audio |
| :--- | :--- | :--- | :--- |
| **Normal Browsing** | 🔊 Playing (Looping) | ⏸ Paused | ⏸ Paused |
| **Visitor Plays Bekarar** | ⏸ Automatically Paused | 🔊 Playing | ⏸ Paused |
| **Visitor Plays Any Video** | ⏸ Automatically Paused | ⏸ Automatically Paused | 🔊 Playing |
| **Video Finishes/Pauses** | 🔊 Resumes (if Bekarar wasn't active) | 🔊 Resumes (if interrupted by video) | ⏸ Stopped |
| **Visitor Mutes Dock** | 🔇 Muted | Independent volume | Independent volume |

---

## 🌐 9. How to Publish on Netlify (100% Free & Fast)

### Method 1: Netlify Drag & Drop (Easiest, No Git Needed)
1. Go to [netlify.com](https://www.netlify.com) and log in or sign up.
2. Go to your **Team Overview** or **Sites** page.
3. Drag the entire `ankush_birthday_website` folder into the Netlify **"Drag and drop your site output folder here"** box.
4. Netlify will deploy your website in 5 seconds and give you a live URL (e.g. `https://ankush-birthday-surprise.netlify.app`).
5. Under **Site Configuration** > **Domain Management**, you can customize the subdomain for free (e.g., `happy-birthday-ankuuu.netlify.app`).

### Method 2: GitHub + Netlify
1. Push this folder to a private or public GitHub repository.
2. In Netlify, click **"Add new site"** > **"Import an existing project"** > **"GitHub"**.
3. Select your repository.
4. Leave build command empty and publish directory as `/` (root).
5. Click **Deploy Site**.

---

## 📱 10. Verifying the Deployed Website on Mobile

1. Open your live Netlify link on your iPhone or Android phone.
2. **Check Opening Screen**: Verify the 3D book title, typewriter subtitle, and tap "Open Your Birthday Surprise".
3. **Audio Check**: Confirm audio begins after tapping the opening button.
4. **Scrapbook & Lightbox**: Tap any of the 8 polaroid slots to verify the responsive image view.
5. **Video Gallery**: Play any video reel to confirm background music pauses automatically.
6. **Quiz**: Answer the 5 friendship questions to test scoring and congratulations confetti.
7. **Letter & Wax Seal**: Tap the wax seal to watch the parchment scroll open smoothly.
8. **Live Countdown**: Confirm the countdown displays the upcoming December 6 date.

---

*Crafted with genuine friendship, memories, and dark academia aesthetics.*
