/**
 * A CINEMATIC RETRO-CLASSIC & DARK ACADEMIA BIRTHDAY WEBSITE
 * Dedicated to Ankush Gowda | December 6
 * Central JavaScript Controller
 */

// Fallback handlers exposed to window for inline onerror
window.handleImageFallback = (imgElement, index) => {
  if (imgElement) imgElement.style.display = 'none';
  const fallback = document.getElementById(`fallback-photo-${index}`);
  if (fallback) fallback.style.display = 'flex';
};

window.handleVideoFallback = (videoElement, index) => {
  if (!videoElement) {
    const videos = document.querySelectorAll('.gallery-video');
    if (videos && videos[index - 1]) videoElement = videos[index - 1];
  }
  if (videoElement) {
    videoElement.style.display = 'none';
  }
  const fallback = document.getElementById(`fallback-video-${index}`);
  if (fallback) fallback.style.display = 'flex';
};

document.addEventListener('DOMContentLoaded', () => {

  // =========================================================================
  // 1. STATE & GLOBAL CONFIGURATION
  // =========================================================================
  const state = {
    // Audio State Machine
    bgAudioEnabled: true,
    bgAudioPlaying: false,
    bgAudioExplicitlyPaused: false,
    bgAudioMuted: false,
    bgAudioWasInterruptedByBekarar: false,
    bgAudioWasInterruptedByVideo: false,
    bekararPlaying: false,
    bekararWasInterruptedByVideo: false,
    activeVideo: null,

    // Lightbox State
    lightboxActiveIndex: 0,

    // Quiz State
    currentQuestionIndex: 0,
    quizScore: 0,
    quizAnswered: false,

    // Letter State
    letterOpened: false,
  };

  // DOM Elements - Audio
  const bgAudio = document.getElementById('bgAudio');
  const bekararAudio = document.getElementById('bekararAudio');
  const bgMusicToggleBtn = document.getElementById('bgMusicToggleBtn');
  const bgMuteToggleBtn = document.getElementById('bgMuteToggleBtn');
  const dockEqualizer = document.getElementById('dockEqualizer');
  const musicDockStatus = document.getElementById('musicDockStatus');
  const dockVolumeIcon = document.getElementById('dockVolumeIcon');
  const audioAlertBanner = document.getElementById('audioAlertBanner');
  const unmuteAlertBtn = document.getElementById('unmuteAlertBtn');
  const closeAlertBtn = document.getElementById('closeAlertBtn');

  // DOM Elements - Bekarar Player
  const vinylDisc = document.getElementById('vinylDisc');
  const turntableTonearm = document.getElementById('turntableTonearm');
  const bekararPlayBtn = document.getElementById('bekararPlayBtn');
  const bekararPlayIcon = document.getElementById('bekararPlayIcon');
  const bekararPlayText = document.getElementById('bekararPlayText');
  const bekararStopBtn = document.getElementById('bekararStopBtn');
  const bekararCurrentTime = document.getElementById('bekararCurrentTime');
  const bekararTotalTime = document.getElementById('bekararTotalTime');
  const bekararProgressContainer = document.getElementById('bekararProgressContainer');
  const bekararProgressFill = document.getElementById('bekararProgressFill');
  const bekararVolumeSlider = document.getElementById('bekararVolumeSlider');
  const bekararMissingMsg = document.getElementById('bekararMissingMsg');

  // DOM Elements - Intro & Book
  const introOverlay = document.getElementById('introOverlay');
  const antiqueBook = document.getElementById('antiqueBook');
  const openBookBtn = document.getElementById('openBookBtn');
  const skipIntroBtn = document.getElementById('skipIntroBtn');
  const soundConsentCheckbox = document.getElementById('soundConsentCheckbox');
  const typewriterSubtitle = document.getElementById('typewriterSubtitle');

  // DOM Elements - Countdown
  const countDays = document.getElementById('countDays');
  const countHours = document.getElementById('countHours');
  const countMinutes = document.getElementById('countMinutes');
  const countSeconds = document.getElementById('countSeconds');
  const countdownTargetYearNote = document.getElementById('countdownTargetYearNote');
  const todayBirthdayBanner = document.getElementById('todayBirthdayBanner');

  // DOM Elements - Navigation & Mobile Menu
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');

  // =========================================================================
  // 2. CENTRAL AUDIO COORDINATOR & EVENT HANDLERS
  // =========================================================================

  // Set default initial volumes
  bgAudio.volume = 0.45;
  bekararAudio.volume = 0.85;

  /**
   * Attempt to play background music safely respecting browser policies
   */
  function startBackgroundMusic() {
    if (!state.bgAudioEnabled || state.bgAudioExplicitlyPaused || state.bekararPlaying || !bekararAudio.paused || state.activeVideo) {
      return;
    }

    bgAudio.loop = true;
    const playPromise = bgAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          state.bgAudioPlaying = true;
          updateAudioDockUI();
          hideAudioAlert();
        })
        .catch((error) => {
          console.warn('Autoplay blocked or audio not yet loaded:', error.message);
          state.bgAudioPlaying = false;
          updateAudioDockUI();
          showAudioAlert();
        });
    }
  }

  /**
   * Pause background music
   */
  function pauseBackgroundMusic(isExplicitUserAction = false) {
    bgAudio.pause();
    state.bgAudioPlaying = false;
    if (isExplicitUserAction) {
      state.bgAudioExplicitlyPaused = true;
      state.bgAudioWasInterruptedByBekarar = false;
      state.bgAudioWasInterruptedByVideo = false;
    }
    updateAudioDockUI();
  }

  /**
   * Update Floating Music Dock Visuals
   */
  function updateAudioDockUI() {
    if (state.bgAudioPlaying || !bgAudio.paused) {
      dockEqualizer.classList.add('playing');
      musicDockStatus.textContent = 'Music: Playing';
    } else {
      dockEqualizer.classList.remove('playing');
      musicDockStatus.textContent = state.bgAudioExplicitlyPaused ? 'Music: Paused' : 'Music: Off';
    }

    if (state.bgAudioMuted || bgAudio.muted) {
      dockVolumeIcon.textContent = '🔇';
    } else {
      dockVolumeIcon.textContent = '🔊';
    }
  }

  // Ensure continuous looping & state synchronization
  bgAudio.loop = true;
  bgAudio.addEventListener('play', () => {
    state.bgAudioPlaying = true;
    updateAudioDockUI();
    hideAudioAlert();
    if (state.bekararPlaying || !bekararAudio.paused) {
      stopBekarar();
    }
  });

  bgAudio.addEventListener('pause', () => {
    state.bgAudioPlaying = false;
    updateAudioDockUI();
  });

  function showAudioAlert() {
    if (audioAlertBanner) audioAlertBanner.style.display = 'flex';
  }

  function hideAudioAlert() {
    if (audioAlertBanner) audioAlertBanner.style.display = 'none';
  }

  // Toggle Background Music Click
  bgMusicToggleBtn.addEventListener('click', () => {
    if (state.bgAudioPlaying || !bgAudio.paused) {
      pauseBackgroundMusic(true);
    } else {
      state.bgAudioExplicitlyPaused = false;
      state.bgAudioEnabled = true;
      state.bgAudioWasInterruptedByBekarar = false;
      state.bgAudioWasInterruptedByVideo = false;
      // If Bekarar or video is active, pause/stop them when user explicitly triggers BG music
      if (state.bekararPlaying || !bekararAudio.paused) stopBekarar();
      if (state.activeVideo) {
        state.activeVideo.pause();
        state.activeVideo = null;
      }
      startBackgroundMusic();
    }
  });

  // Mute / Unmute
  bgMuteToggleBtn.addEventListener('click', () => {
    bgAudio.muted = !bgAudio.muted;
    state.bgAudioMuted = bgAudio.muted;
    updateAudioDockUI();
  });

  if (unmuteAlertBtn) {
    unmuteAlertBtn.addEventListener('click', () => {
      state.bgAudioExplicitlyPaused = false;
      state.bgAudioEnabled = true;
      state.bgAudioWasInterruptedByBekarar = false;
      state.bgAudioWasInterruptedByVideo = false;
      if (state.bekararPlaying || !bekararAudio.paused) stopBekarar();
      if (state.activeVideo) {
        state.activeVideo.pause();
        state.activeVideo = null;
      }
      startBackgroundMusic();
      hideAudioAlert();
    });
  }

  if (closeAlertBtn) {
    closeAlertBtn.addEventListener('click', hideAudioAlert);
  }

  // =========================================================================
  // 3. BEKARAR VINYL PLAYER CONTROLS
  // =========================================================================

  function playBekarar() {
    // 1. Coordinate priority: Pause background music if playing and mark interrupted
    if (state.bgAudioPlaying || !bgAudio.paused) {
      state.bgAudioWasInterruptedByBekarar = true;
      pauseBackgroundMusic(false);
    } else if (state.bgAudioExplicitlyPaused) {
      state.bgAudioWasInterruptedByBekarar = false;
    }

    // 2. Pause any playing video
    if (state.activeVideo) {
      state.activeVideo.pause();
      state.activeVideo = null;
    }

    const playPromise = bekararAudio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          if (bekararMissingMsg) bekararMissingMsg.style.display = 'none';
        })
        .catch((err) => {
          console.warn('Could not play Bekarar audio:', err.message);
          if (bekararMissingMsg) bekararMissingMsg.style.display = 'flex';
          // Resume BG music if Bekarar couldn't play and was interrupted
          if (state.bgAudioWasInterruptedByBekarar && !state.bgAudioExplicitlyPaused && state.bgAudioEnabled) {
            startBackgroundMusic();
          }
        });
    }
  }

  function pauseBekarar() {
    state.bekararPlaying = false;
    bekararAudio.pause();

    // Resume BG music only if it was previously playing and user has not turned it off
    if (state.bgAudioWasInterruptedByBekarar && !state.bgAudioExplicitlyPaused && state.bgAudioEnabled && !state.activeVideo) {
      state.bgAudioWasInterruptedByBekarar = false;
      startBackgroundMusic();
    }
  }

  function stopBekarar() {
    state.bekararPlaying = false;
    bekararAudio.pause();
    bekararAudio.currentTime = 0;
    bekararProgressFill.style.width = '0%';
    bekararCurrentTime.textContent = '0:00';

    // Resume BG music only if it was previously playing and user has not turned it off
    if (state.bgAudioWasInterruptedByBekarar && !state.bgAudioExplicitlyPaused && state.bgAudioEnabled && !state.activeVideo) {
      state.bgAudioWasInterruptedByBekarar = false;
      startBackgroundMusic();
    }
  }

  bekararPlayBtn.addEventListener('click', () => {
    if (!bekararAudio.paused) {
      pauseBekarar();
    } else {
      playBekarar();
    }
  });

  bekararStopBtn.addEventListener('click', stopBekarar);

  // Bekarar Audio Events
  bekararAudio.addEventListener('play', () => {
    state.bekararPlaying = true;
    if (state.bgAudioPlaying || !bgAudio.paused) {
      state.bgAudioWasInterruptedByBekarar = true;
      pauseBackgroundMusic(false);
    }
    vinylDisc.classList.add('spinning');
    turntableTonearm.classList.add('playing');
    bekararPlayIcon.textContent = '❚❚';
    bekararPlayText.textContent = 'Pause Bekarar';
    if (bekararMissingMsg) bekararMissingMsg.style.display = 'none';
  });

  bekararAudio.addEventListener('pause', () => {
    state.bekararPlaying = false;
    vinylDisc.classList.remove('spinning');
    turntableTonearm.classList.remove('playing');
    bekararPlayIcon.textContent = '▶';
    bekararPlayText.textContent = 'Play Bekarar';
  });

  bekararAudio.addEventListener('ended', () => {
    stopBekarar();
  });

  bekararAudio.addEventListener('timeupdate', () => {
    if (bekararAudio.duration) {
      const progress = (bekararAudio.currentTime / bekararAudio.duration) * 100;
      bekararProgressFill.style.width = `${progress}%`;
      bekararCurrentTime.textContent = formatTime(bekararAudio.currentTime);
      bekararTotalTime.textContent = formatTime(bekararAudio.duration);
    }
  });

  function updateBekararDuration() {
    if (bekararAudio.duration && !isNaN(bekararAudio.duration)) {
      bekararTotalTime.textContent = formatTime(bekararAudio.duration);
      if (bekararMissingMsg) bekararMissingMsg.style.display = 'none';
    }
  }

  bekararAudio.addEventListener('loadedmetadata', updateBekararDuration);
  bekararAudio.addEventListener('canplay', updateBekararDuration);
  updateBekararDuration();

  bekararAudio.addEventListener('error', () => {
    if (bekararMissingMsg) bekararMissingMsg.style.display = 'flex';
  });

  // Seek bar click
  bekararProgressContainer.addEventListener('click', (e) => {
    if (!bekararAudio.duration) return;
    const rect = bekararProgressContainer.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const width = rect.width;
    const newTime = (clickX / width) * bekararAudio.duration;
    bekararAudio.currentTime = newTime;
  });

  // Volume slider
  bekararVolumeSlider.addEventListener('input', (e) => {
    bekararAudio.volume = parseFloat(e.target.value);
  });

  function formatTime(seconds) {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  // =========================================================================
  // 4. VIDEO GALLERY COORDINATION (9 VIDEOS)
  // =========================================================================
  const allVideos = document.querySelectorAll('.gallery-video');

  allVideos.forEach((video, index) => {
    const videoIndex = index + 1;

    // Graceful fallback for missing video file
    const triggerFallback = () => {
      handleVideoFallback(video, videoIndex);
    };

    const source = video.querySelector('source');
    if (source) {
      source.addEventListener('error', triggerFallback);
    }
    video.addEventListener('error', triggerFallback);

    if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || video.error) {
      triggerFallback();
    }

    video.addEventListener('play', () => {
      // Pause any other video playing
      allVideos.forEach((otherVideo) => {
        if (otherVideo !== video && !otherVideo.paused) {
          otherVideo.pause();
        }
      });

      state.activeVideo = video;

      // Rule 1: Video takes top priority -> pause bgAudio and bekarar
      if (state.bekararPlaying || !bekararAudio.paused) {
        state.bekararWasInterruptedByVideo = true;
        pauseBekarar();
      } else {
        state.bekararWasInterruptedByVideo = false;
      }

      if (state.bgAudioPlaying || !bgAudio.paused) {
        state.bgAudioWasInterruptedByVideo = true;
        pauseBackgroundMusic(false);
      } else {
        state.bgAudioWasInterruptedByVideo = false;
      }
    });

    video.addEventListener('pause', () => {
      handleVideoStop();
    });

    video.addEventListener('ended', () => {
      handleVideoStop();
    });
  });

  function handleVideoStop() {
    // Check if any other video is currently playing
    const anyVideoPlaying = Array.from(allVideos).some((v) => !v.paused && !v.ended);
    if (anyVideoPlaying) return;

    state.activeVideo = null;

    // 1. If Bekarar was interrupted, resume it
    if (state.bekararWasInterruptedByVideo) {
      state.bekararWasInterruptedByVideo = false;
      playBekarar();
      return;
    }

    // 2. If background music was interrupted by video, resume it (if user hasn't turned it off)
    if (state.bgAudioWasInterruptedByVideo) {
      state.bgAudioWasInterruptedByVideo = false;
      if (!state.bgAudioExplicitlyPaused && state.bgAudioEnabled && !state.bekararPlaying && bekararAudio.paused) {
        startBackgroundMusic();
      }
      return;
    }
  }

  // =========================================================================
  // 5. OPENING EXPERIENCE & 3D BOOK ANIMATION
  // =========================================================================

  // Typewriter effect on intro subtitle
  const subtitleText = "A Little Universe Made Just for You";
  let typeIndex = 0;
  function runTypewriter() {
    if (!typewriterSubtitle) return;
    typewriterSubtitle.textContent = "";
    const timer = setInterval(() => {
      if (typeIndex < subtitleText.length) {
        typewriterSubtitle.textContent += subtitleText.charAt(typeIndex);
        typeIndex++;
      } else {
        clearInterval(timer);
      }
    }, 45);
  }
  runTypewriter();

  function triggerOpenWebsite() {
    // Check sound consent
    if (soundConsentCheckbox && !soundConsentCheckbox.checked) {
      state.bgAudioEnabled = false;
      state.bgAudioExplicitlyPaused = true;
    } else {
      state.bgAudioEnabled = true;
      state.bgAudioExplicitlyPaused = false;
      startBackgroundMusic();
    }

    // Book 3D Opening Animation
    antiqueBook.classList.add('open-book');
    launchCelebrationConfetti();

    setTimeout(() => {
      introOverlay.classList.add('hidden');
      document.body.classList.remove('loading-active');
    }, 900);
  }

  openBookBtn.addEventListener('click', triggerOpenWebsite);

  skipIntroBtn.addEventListener('click', () => {
    introOverlay.classList.add('hidden');
    document.body.classList.remove('loading-active');
    if (soundConsentCheckbox && !soundConsentCheckbox.checked) {
      state.bgAudioEnabled = false;
      state.bgAudioExplicitlyPaused = true;
    } else {
      state.bgAudioEnabled = true;
      state.bgAudioExplicitlyPaused = false;
      startBackgroundMusic();
    }
  });

  // =========================================================================
  // 6. LIVE COUNTDOWN TO DECEMBER 6 (DYNAMIC RECURRING YEAR)
  // =========================================================================
  function updateBirthdayCountdown() {
    const now = new Date();
    const currentYear = now.getFullYear();

    // Construct target: December 6th of current year (Month is 0-indexed: 11 = Dec)
    let targetDate = new Date(currentYear, 11, 6, 0, 0, 0);

    // Check if today is December 6th
    const isTodayBirthday = (now.getMonth() === 11 && now.getDate() === 6);

    if (isTodayBirthday) {
      if (todayBirthdayBanner) todayBirthdayBanner.style.display = 'block';
      countDays.textContent = '00';
      countHours.textContent = '00';
      countMinutes.textContent = '00';
      countSeconds.textContent = '00';
      if (countdownTargetYearNote) countdownTargetYearNote.textContent = `Celebrating Ankush's Birthday Today (${currentYear})! 🎉`;
      return;
    } else {
      if (todayBirthdayBanner) todayBirthdayBanner.style.display = 'none';
    }

    // If December 6 has already passed this year, count down to next year's Dec 6
    if (now > targetDate) {
      targetDate = new Date(currentYear + 1, 11, 6, 0, 0, 0);
    }

    const difference = targetDate - now;

    if (difference > 0) {
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      countDays.textContent = String(days).padStart(2, '0');
      countHours.textContent = String(hours).padStart(2, '0');
      countMinutes.textContent = String(minutes).padStart(2, '0');
      countSeconds.textContent = String(seconds).padStart(2, '0');

      if (countdownTargetYearNote) {
        countdownTargetYearNote.textContent = `Next upcoming celebration: December 6, ${targetDate.getFullYear()}`;
      }
    }
  }

  updateBirthdayCountdown();
  setInterval(updateBirthdayCountdown, 1000);

  // =========================================================================
  // 7. PHOTO SCRAPBOOK LIGHTBOX (12 PICTURES)
  // =========================================================================
  const photoCaptions = [
    "Where Chunchana gave us our first picture, and time began writing our story. 🎞️❤️",
    "One birthday, one beginning, and a whole year of memories later — still counting. 🎂🫶",
    "A birthday, four friends, endless laughter, and a day worth keeping forever. 🧸🎈",
    "Some nights build projects; this one built a bond stronger than words. ✨",
    "Two journeys home, one shared road, and conversations that made the distance shorter. 🚌",
    "No occasion, no plans — just another ordinary day that became a memory. 🐻",
    "Different branches, separate dance floors, but one unforgettable Chunchana rhythm. 💃✨",
    "A little shopping, a lot of excitement, and fest memories waiting to happen. 🛍️🎀",
    "Dressed for the celebration, unknowingly creating another favourite memory. 🌸✨",
    "The same celebration, a different moment, and another reason to smile. 🦋",
    "The fest was over, but the memory of this day stayed with us. 🌙❤️",
    "No destination planned, no reason needed — just us making life a little less ordinary. 🌷🫶"
  ];

  const photoLightbox = document.getElementById('photoLightbox');
  const lightboxHolder = document.getElementById('lightboxHolder');
  const lbCaptionText = document.getElementById('lbCaptionText');
  const lbCaptionCount = document.getElementById('lbCaptionCount');

  window.openLightbox = (index) => {
    state.lightboxActiveIndex = index;
    renderLightboxPhoto();
    photoLightbox.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  };

  window.closeLightbox = () => {
    photoLightbox.style.display = 'none';
    document.body.style.overflow = '';
  };

  window.nextLightbox = () => {
    state.lightboxActiveIndex = (state.lightboxActiveIndex + 1) % photoCaptions.length;
    renderLightboxPhoto();
  };

  window.prevLightbox = () => {
    state.lightboxActiveIndex =
      (state.lightboxActiveIndex - 1 + photoCaptions.length) % photoCaptions.length;
    renderLightboxPhoto();
  };

  function renderLightboxPhoto() {
    const idx = state.lightboxActiveIndex;
    const photoNumber = idx + 1;

    lightboxHolder.innerHTML = `
      <img src="assets/photo${photoNumber}.jpg" alt="Memory ${photoNumber}"
           onerror="this.onerror=null; this.parentElement.innerHTML='<div class=\\'fallback-card\\'><div class=\\'fallback-icon\\'>📷</div><div class=\\'fallback-title\\'>Photo ${photoNumber} Slot</div><div class=\\'fallback-path\\'>assets/photo${photoNumber}.jpg</div><div class=\\'fallback-tip\\'>Place your image file in the assets directory</div></div>'">
    `;

    lbCaptionText.textContent = photoCaptions[idx];
    lbCaptionCount.textContent = `${photoNumber} / ${photoCaptions.length}`;
  }

  // Lightbox Keyboard Navigation (Escape, Arrow Keys)
  document.addEventListener('keydown', (e) => {
    if (photoLightbox.style.display === 'flex') {
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowRight') nextLightbox();
      if (e.key === 'ArrowLeft') prevLightbox();
    }
  });
  // =========================================================================
  // 8. INTERACTIVE WAX SEAL LETTER
  // =========================================================================
  const vintageEnvelope = document.getElementById('vintageEnvelope');
  const letterToggleLabel = document.getElementById('letterToggleLabel');

  window.toggleLetter = () => {
    state.letterOpened = !state.letterOpened;
    if (state.letterOpened) {
      vintageEnvelope.classList.add('letter-opened');
      if (letterToggleLabel) letterToggleLabel.textContent = 'Fold Letter Back';
      launchCelebrationConfetti(0.3);
    } else {
      vintageEnvelope.classList.remove('letter-opened');
      if (letterToggleLabel) letterToggleLabel.textContent = 'Tap Wax Seal to Open Letter';
    }
  };

  // =========================================================================
  // 9. FRIENDSHIP QUIZ (EXACTLY 5 QUESTIONS)
  // =========================================================================
  const quizData = [
    {
      question: "What is the date when we met for the first time.",
      options: [
        { letter: "A", text: "10/09/2025", correct: true },
        { letter: "B", text: "08/09/2025", correct: false },
        { letter: "C", text: "11/09/2025", correct: false },
        { letter: "D", text: "09/09/2025", correct: false }
      ],
      explanation: "10/09/2025 — The exact date where it all began!"
    },
    {
      question: "Which is the most common spot for us.",
      options: [
        { letter: "A", text: "Desi licious Cafe", correct: false },
        { letter: "B", text: "Library", correct: false },
        { letter: "C", text: "Aroma", correct: true },
        { letter: "D", text: "Park", correct: false }
      ],
      explanation: "Aroma — The undisputed headquarters of our best conversations & caffeine!"
    },
    {
      question: "What is the most common dish we order.",
      options: [
        { letter: "A", text: "Sandwich", correct: false },
        { letter: "B", text: "Coffee", correct: true },
        { letter: "C", text: "Ice cream", correct: false },
        { letter: "D", text: "Momo", correct: false }
      ],
      explanation: "Coffee — Fueling every single laugh, debate, and milestone."
    },
    {
      question: "Which is the most special day for both of us.",
      options: [
        { letter: "A", text: "My birthday", correct: false },
        { letter: "B", text: "Your birthday", correct: false },
        { letter: "C", text: "Hackathon", correct: true },
        { letter: "D", text: "Trip", correct: false }
      ],
      explanation: "Hackathon — The ultimate blend of hustle, synergy, and unforgettable teamwork!"
    },
    {
      question: "Name the person who is close to both of us even before we meet.",
      options: [
        { letter: "A", text: "Ganavi", correct: false },
        { letter: "B", text: "Adithya", correct: false },
        { letter: "C", text: "Thammanna Uncle", correct: false },
        { letter: "D", text: "Shreya.V", correct: true }
      ],
      explanation: "Shreya.V — The golden connection who brought great paths together!"
    }
  ];

  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizOptionsGrid = document.getElementById('quizOptionsGrid');
  const quizFeedbackBox = document.getElementById('quizFeedbackBox');
  const feedbackIcon = document.getElementById('feedbackIcon');
  const feedbackText = document.getElementById('feedbackText');
  const quizNextBtn = document.getElementById('quizNextBtn');
  const quizStepText = document.getElementById('quizStepText');
  const quizScoreLive = document.getElementById('quizScoreLive');
  const quizProgressFill = document.getElementById('quizProgressFill');
  const quizCard = document.getElementById('quizCard');
  const quizResultsCard = document.getElementById('quizResultsCard');
  const finalScoreNumber = document.getElementById('finalScoreNumber');
  const finalRatingTitle = document.getElementById('finalRatingTitle');
  const finalScoreMessage = document.getElementById('finalScoreMessage');

  function renderQuizQuestion() {
    const currentQ = quizData[state.currentQuestionIndex];
    state.quizAnswered = false;

    quizQuestionText.textContent = currentQ.question;
    quizStepText.textContent = `Question ${state.currentQuestionIndex + 1} of 5`;
    quizScoreLive.textContent = `Score: ${state.quizScore} / 5`;
    quizProgressFill.style.width = `${((state.currentQuestionIndex + 1) / 5) * 100}%`;

    quizFeedbackBox.style.display = 'none';
    quizNextBtn.style.display = 'none';

    quizOptionsGrid.innerHTML = '';
    currentQ.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-option-btn';
      btn.setAttribute('aria-label', `Option ${opt.letter}: ${opt.text}`);
      btn.innerHTML = `
        <span class="option-letter">${opt.letter}</span>
        <span class="option-text">${opt.text}</span>
      `;
      btn.onclick = () => selectQuizAnswer(idx, btn);
      quizOptionsGrid.appendChild(btn);
    });
  }

  function selectQuizAnswer(selectedIndex, selectedBtn) {
    if (state.quizAnswered) return; // Prevent multi scoring
    state.quizAnswered = true;

    const currentQ = quizData[state.currentQuestionIndex];
    const isCorrect = currentQ.options[selectedIndex].correct;
    const allOptionButtons = quizOptionsGrid.querySelectorAll('.quiz-option-btn');

    // Disable all options
    allOptionButtons.forEach((btn) => (btn.disabled = true));

    if (isCorrect) {
      state.quizScore++;
      selectedBtn.classList.add('correct-choice');
      feedbackIcon.textContent = '✨ ✦';
      feedbackText.textContent = `Correct! ${currentQ.explanation}`;
      quizFeedbackBox.className = 'quiz-feedback-box correct';
      launchCelebrationConfetti(0.2);
    } else {
      selectedBtn.classList.add('incorrect-choice');
      feedbackIcon.textContent = '✦';
      feedbackText.textContent = `Not quite! ${currentQ.explanation}`;
      quizFeedbackBox.className = 'quiz-feedback-box incorrect';

      // Highlight the correct one
      currentQ.options.forEach((opt, i) => {
        if (opt.correct) {
          allOptionButtons[i].classList.add('correct-choice');
        }
      });
    }

    quizFeedbackBox.style.display = 'flex';
    quizScoreLive.textContent = `Score: ${state.quizScore} / 5`;

    // Show Next or Results
    if (state.currentQuestionIndex < quizData.length - 1) {
      quizNextBtn.querySelector('span').textContent = 'Next Question ❯';
    } else {
      quizNextBtn.querySelector('span').textContent = 'View Final Results 🏆';
    }
    quizNextBtn.style.display = 'inline-flex';
  }

  window.nextQuestion = () => {
    if (state.currentQuestionIndex < quizData.length - 1) {
      state.currentQuestionIndex++;
      renderQuizQuestion();
    } else {
      showQuizResults();
    }
  };

  function showQuizResults() {
    quizCard.style.display = 'none';
    quizResultsCard.style.display = 'block';
    finalScoreNumber.textContent = state.quizScore;

    if (state.quizScore === 5) {
      finalRatingTitle.textContent = "100% Memory Master — Legendary Bond!";
      finalScoreMessage.textContent = "You remembered every single milestone flawlessly, Ankuuu! Not a single detail missed. Always a legendary friend!";
      launchCelebrationConfetti(1.0);
    } else if (state.quizScore >= 3) {
      finalRatingTitle.textContent = "Certified Best Friend!";
      finalScoreMessage.textContent = "Great memory! You know the chapters that truly matter. Here’s to making a hundred more memories together!";
      launchCelebrationConfetti(0.6);
    } else {
      finalRatingTitle.textContent = "Classic Kuchu Puchu Chaos!";
      finalScoreMessage.textContent = "We might need another coffee run at Aroma to refresh these memories, but the friendship remains 100% gold!";
    }
  }

  window.restartQuiz = () => {
    state.currentQuestionIndex = 0;
    state.quizScore = 0;
    state.quizAnswered = false;
    quizResultsCard.style.display = 'none';
    quizCard.style.display = 'block';
    renderQuizQuestion();
  };

  renderQuizQuestion();

  // =========================================================================
  // 10. FINAL SURPRISE & REPLAY LOGIC
  // =========================================================================
  window.replaySurprise = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      introOverlay.classList.remove('hidden');
      antiqueBook.classList.remove('open-book');
      document.body.classList.add('loading-active');
      runTypewriter();
    }, 600);
  };

  // =========================================================================
  // 11. AMBIENT PARTICLES & CELEBRATION CONFETTI CANVAS
  // =========================================================================
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Ambient Golden Stardust Particles
  const particles = [];
  const particleCount = 45;

  class DustParticle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.size = Math.random() * 2 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = -Math.random() * 0.5 - 0.2;
      this.alpha = Math.random() * 0.6 + 0.1;
      this.fadeSpeed = Math.random() * 0.005 + 0.002;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.alpha += this.fadeSpeed;
      if (this.alpha > 0.7 || this.alpha < 0.1) {
        this.fadeSpeed = -this.fadeSpeed;
      }
      if (this.y < 0 || this.x < 0 || this.x > width) {
        this.reset();
        this.y = height;
      }
    }
    draw() {
      ctx.save();
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(235, 202, 101, ${this.alpha})`;
      ctx.shadowBlur = 8;
      ctx.shadowColor = 'rgba(212, 175, 55, 0.4)';
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new DustParticle());
  }

  // Celebration Confetti Particles
  const confettiList = [];

  class ConfettiParticle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.size = Math.random() * 8 + 4;
      this.speedX = (Math.random() - 0.5) * 12;
      this.speedY = Math.random() * -12 - 4;
      this.gravity = 0.35;
      this.rotation = Math.random() * 360;
      this.rotSpeed = (Math.random() - 0.5) * 8;
      this.colors = ['#d4af37', '#e7ca65', '#9e1829', '#f7f2e4', '#66121f', '#f3d478'];
      this.color = this.colors[Math.floor(Math.random() * this.colors.length)];
      this.alpha = 1;
      this.decay = Math.random() * 0.015 + 0.008;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.speedY += this.gravity;
      this.rotation += this.rotSpeed;
      this.alpha -= this.decay;
    }
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size * 0.6);
      ctx.restore();
    }
  }

  window.launchCelebrationConfetti = (intensity = 0.8) => {
    const count = Math.floor(70 * intensity);
    for (let i = 0; i < count; i++) {
      confettiList.push(new ConfettiParticle(width * 0.5, height * 0.45));
    }
  };

  // Animation Loop
  function animateScene() {
    ctx.clearRect(0, 0, width, height);

    // Update Dust Particles
    particles.forEach((p) => {
      p.update();
      p.draw();
    });

    // Update Confetti
    for (let i = confettiList.length - 1; i >= 0; i--) {
      const c = confettiList[i];
      c.update();
      c.draw();
      if (c.alpha <= 0 || c.y > height + 20) {
        confettiList.splice(i, 1);
      }
    }

    requestAnimationFrame(animateScene);
  }
  animateScene();

  // =========================================================================
  // 12. SCROLL REVEAL OBSERVER & NAVIGATION
  // =========================================================================
  const scrollElements = document.querySelectorAll('.reveal-on-scroll');

  const scrollObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  scrollElements.forEach((el) => scrollObserver.observe(el));

  // Mobile Menu Toggle
  if (mobileMenuBtn && navLinks) {
    mobileMenuBtn.addEventListener('click', () => {
      const expanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', !expanded);
      navLinks.classList.toggle('mobile-open');
    });

    // Close menu when clicking nav link
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('mobile-open');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

});
/* =========================================
   FINAL FRIENDSHIP MEMORY COUNTDOWN
========================================= */

document.addEventListener("DOMContentLoaded", function () {
  const revealSection = document.getElementById("friendshipReveal");
  const countdownBox = document.getElementById("friendshipCountdown");
  const countdownNumber = document.getElementById("countdownNumber");
  const friendshipMemory = document.getElementById("friendshipMemory");

  if (!revealSection || !countdownBox || !countdownNumber || !friendshipMemory) {
    return;
  }

  let count = 6;
  let started = false;

  function startFriendshipCountdown() {
    if (started) return;
    started = true;

    countdownNumber.textContent = count;

    const timer = setInterval(function () {
      count--;
      countdownNumber.textContent = count;

      if (count === 0) {
        clearInterval(timer);

        setTimeout(function () {
          countdownBox.style.display = "none";
          friendshipMemory.hidden = false;
        }, 700);
      }
    }, 1000);
  }

  const observer = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      startFriendshipCountdown();
      observer.disconnect();
    }
  }, { threshold: 0.2 });

  observer.observe(revealSection);
});
