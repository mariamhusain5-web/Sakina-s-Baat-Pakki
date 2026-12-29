
/* =========================================
   SAKINA & ABBAS
   DAWAT-E-BAAT PAKKI
   COMPLETE WEBSITE JAVASCRIPT
========================================= */

(() => {

    "use strict";


    /* =====================================
       1. ELEMENTS
    ===================================== */

    const slider = document.getElementById("slider");
    const slides = document.getElementById("slides");

    const startOverlay = document.getElementById("soundStartOverlay");
    const startButton = document.getElementById("startExperienceBtn");

    const childhoodVideo = document.getElementById("childhoodVideo");

    const rsvpForm = document.getElementById("rsvpForm");
    const rsvpConfirmation = document.getElementById("rsvpConfirmation");

    if (!slider || !slides) {
        console.error("Slider or slides element was not found.");
        return;
    }

    const pages = Array.from(
        slides.querySelectorAll(".page")
    );

    const totalPages = pages.length;

    if (totalPages === 0) {
        console.error("No pages were found.");
        return;
    }


    /* =====================================
       2. PAGE NAVIGATION
    ===================================== */

    let currentPage = 0;

    let navigationLocked = false;
    let navigationTimer = null;

    const TRANSITION_DURATION = 1050;

    function updatePageIndicators() {

        const pageDots = document.querySelectorAll(".page-dot");

        pageDots.forEach((dot, index) => {

            dot.classList.toggle(
                "active",
                index === currentPage
            );

            dot.setAttribute(
                "aria-current",
                index === currentPage ? "page" : "false"
            );

        });

    }

    function goToPage(index) {

        if (navigationLocked) return;

        const nextPage = Math.max(
            0,
            Math.min(index, totalPages - 1)
        );

        if (nextPage === currentPage) return;

        currentPage = nextPage;

        const position = currentPage * (100 / totalPages);

        slides.style.transform =
            `translate3d(-${position}%, 0, 0)`;

        updatePageIndicators();

        // Reset the previous page's scroll position.
        pages.forEach((page, pageIndex) => {

            if (pageIndex !== currentPage) {
                page.scrollTop = 0;
            }

        });

        navigationLocked = true;

        clearTimeout(navigationTimer);

        navigationTimer = setTimeout(() => {

            navigationLocked = false;

        }, TRANSITION_DURATION);

    }


    /* =====================================
       3. PAGE DOT NAVIGATION
    ===================================== */

    document.querySelectorAll(".page-dot").forEach((dot, index) => {

        dot.addEventListener("click", () => {

            goToPage(index);

        });

    });

    updatePageIndicators();


    /* =====================================
       4. INTERACTIVE ELEMENT CHECK
    ===================================== */

    function isInteractiveElement(element) {

        if (!element || !element.closest) return false;

        return Boolean(
            element.closest(
                "a, button, input, textarea, select, label, video, audio"
            )
        );

    }


    /* =====================================
       5. MOBILE TOUCH SWIPING
    ===================================== */

    let touchStartX = 0;
    let touchStartY = 0;

    let touchStartTime = 0;

    let touchActive = false;
    let touchDirection = null;

    const MOBILE_SWIPE_DISTANCE = 65;
    const MOBILE_MAX_VERTICAL_MOVEMENT = 85;
    const MOBILE_MAX_SWIPE_TIME = 1500;

    slider.addEventListener("touchstart", (event) => {

        if (event.touches.length !== 1) {

            touchActive = false;

            return;
        }

        if (isInteractiveElement(event.target)) {

            touchActive = false;

            return;
        }

        const touch = event.touches[0];

        touchStartX = touch.clientX;
        touchStartY = touch.clientY;

        touchStartTime = Date.now();

        touchActive = true;

        touchDirection = null;

    }, { passive: true });


    slider.addEventListener("touchmove", (event) => {

        if (!touchActive) return;

        if (event.touches.length !== 1) {

            touchActive = false;

            return;
        }

        const touch = event.touches[0];

        const differenceX = touch.clientX - touchStartX;
        const differenceY = touch.clientY - touchStartY;

        if (!touchDirection) {

            if (
                Math.abs(differenceX) > 12 ||
                Math.abs(differenceY) > 12
            ) {

                touchDirection =
                    Math.abs(differenceX) > Math.abs(differenceY) * 1.2
                        ? "horizontal"
                        : "vertical";

            }

        }

    }, { passive: true });


    slider.addEventListener("touchend", (event) => {

        if (!touchActive) return;

        touchActive = false;

        if (!event.changedTouches.length) return;

        const touch = event.changedTouches[0];

        const differenceX = touch.clientX - touchStartX;
        const differenceY = touch.clientY - touchStartY;

        const elapsed = Date.now() - touchStartTime;

        // Do not turn ordinary vertical scrolling into navigation.
        if (touchDirection !== "horizontal") return;

        if (Math.abs(differenceY) > MOBILE_MAX_VERTICAL_MOVEMENT) {
            return;
        }

        if (Math.abs(differenceX) < MOBILE_SWIPE_DISTANCE) {
            return;
        }

        if (elapsed > MOBILE_MAX_SWIPE_TIME) return;

        if (navigationLocked) return;

        if (differenceX < 0) {

            // Swipe left = next page.
            goToPage(currentPage + 1);

        } else {

            // Swipe right = previous page.
            goToPage(currentPage - 1);

        }

    }, { passive: true });


    slider.addEventListener("touchcancel", () => {

        touchActive = false;
        touchDirection = null;

    }, { passive: true });


    /* =====================================
       6. LAPTOP MOUSE DRAGGING
    ===================================== */

    let mouseStartX = 0;
    let mouseStartY = 0;

    let mouseDragging = false;

    const LAPTOP_DRAG_DISTANCE = 110;

    slider.addEventListener("mousedown", (event) => {

        if (event.button !== 0) return;

        if (isInteractiveElement(event.target)) return;

        mouseStartX = event.clientX;
        mouseStartY = event.clientY;

        mouseDragging = true;

    });


    window.addEventListener("mouseup", (event) => {

        if (!mouseDragging) return;

        mouseDragging = false;

        const differenceX = event.clientX - mouseStartX;
        const differenceY = event.clientY - mouseStartY;

        if (Math.abs(differenceX) < LAPTOP_DRAG_DISTANCE) {
            return;
        }

        if (Math.abs(differenceX) <= Math.abs(differenceY)) {
            return;
        }

        if (navigationLocked) return;

        if (differenceX < 0) {

            goToPage(currentPage + 1);

        } else {

            goToPage(currentPage - 1);

        }

    });


    /* =====================================
       7. HORIZONTAL TRACKPAD SCROLL
    ===================================== */

    let lastWheelTime = 0;

    slider.addEventListener("wheel", (event) => {

        // Only horizontal trackpad movement navigates.
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
            return;
        }

        event.preventDefault();

        const now = Date.now();

        if (navigationLocked) return;

        if (now - lastWheelTime < 1100) return;

        if (Math.abs(event.deltaX) < 35) return;

        lastWheelTime = now;

        if (event.deltaX > 0) {

            goToPage(currentPage + 1);

        } else {

            goToPage(currentPage - 1);

        }

    }, { passive: false });


    /* =====================================
       8. KEYBOARD NAVIGATION
    ===================================== */

    document.addEventListener("keydown", (event) => {

        const active = document.activeElement;

        if (
            active &&
            (
                active.tagName === "INPUT" ||
                active.tagName === "TEXTAREA" ||
                active.tagName === "SELECT" ||
                active.isContentEditable
            )
        ) {
            return;
        }

        if (event.key === "ArrowRight") {

            goToPage(currentPage + 1);

        }

        if (event.key === "ArrowLeft") {

            goToPage(currentPage - 1);

        }

    });


    /* =====================================
       9. CHILDHOOD VIDEO
    ===================================== */

    function playChildhoodVideo() {

        if (!childhoodVideo) return;

        const playPromise = childhoodVideo.play();

        if (playPromise !== undefined) {

            playPromise.catch((error) => {

                console.warn(
                    "Childhood video could not start:",
                    error
                );

            });

        }

    }

    function pauseChildhoodVideo() {

        if (childhoodVideo) {

            childhoodVideo.pause();

        }

    }


    /* =====================================
       10. YOUTUBE BACKGROUND MUSIC
    ===================================== */

    const YOUTUBE_VIDEO_ID = "LJRA8UrlqCM";

    const MUSIC_START = 27.73;
    const MUSIC_END = 36.56;

    let musicPlayer = null;

    let youtubeAPIReady = false;

    let musicRequested = false;

    let musicLoopInterval = null;

    let musicPlaying = false;

    window.musicPlayer = null;


    function loadYouTubeAPI() {

        // API is already available.
        if (window.YT && window.YT.Player) {

            youtubeAPIReady = true;

            createMusicPlayer();

            return;
        }

        // Avoid adding the API script twice.
        if (
            document.querySelector(
                'script[src="https://www.youtube.com/iframe_api"]'
            )
        ) {
            return;
        }

        const tag = document.createElement("script");

        tag.src = "https://www.youtube.com/iframe_api";

        const firstScript = document.querySelector("script");

        if (firstScript) {

            firstScript.parentNode.insertBefore(tag, firstScript);

        } else {

            document.head.appendChild(tag);

        }

    }


    // YouTube calls this when its API is ready.
    const previousYouTubeCallback =
        window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = function () {

        youtubeAPIReady = true;

        createMusicPlayer();

        if (typeof previousYouTubeCallback === "function") {

            previousYouTubeCallback();

        }

    };


    function createMusicPlayer() {

        if (!youtubeAPIReady) return;

        if (musicPlayer) return;

        if (!window.YT || !window.YT.Player) return;

        const playerContainer =
            document.getElementById("youtube-player");

        if (!playerContainer) {

            console.error("YouTube player container was not found.");

            return;
        }

        musicPlayer = new YT.Player("youtube-player", {

            height: "1",
            width: "1",

            videoId: YOUTUBE_VIDEO_ID,

            playerVars: {

                autoplay: 0,
                controls: 0,
                disablekb: 1,
                fs: 0,
                modestbranding: 1,
                playsinline: 1,
                rel: 0

            },

            events: {

                onReady: function (event) {

                    window.musicPlayer = event.target;

                    event.target.setVolume(55);

                    if (musicRequested) {

                        startBackgroundMusic();

                    }

                },

                onStateChange: function (event) {

                    if (
                        event.data === YT.PlayerState.PLAYING
                    ) {

                        musicPlaying = true;

                    }

                    if (
                        event.data === YT.PlayerState.PAUSED ||
                        event.data === YT.PlayerState.ENDED
                    ) {

                        musicPlaying = false;

                    }

                    if (
                        event.data === YT.PlayerState.ENDED &&
                        musicRequested
                    ) {

                        startBackgroundMusic();

                    }

                },

                onError: function (event) {

                    console.error(
                        "YouTube music error:",
                        event.data
                    );

                }

            }

        });

    }


    /* =====================================
       11. MUSIC LOOP
    ===================================== */

    function startMusicLoop() {

        if (musicLoopInterval) {

            clearInterval(musicLoopInterval);

        }

        musicLoopInterval = setInterval(() => {

            if (!musicPlayer || !musicRequested) return;

            if (document.hidden) return;

            try {

                const currentTime =
                    musicPlayer.getCurrentTime();

                if (currentTime >= MUSIC_END) {

                    musicPlayer.seekTo(MUSIC_START, true);

                    musicPlayer.playVideo();

                }

            } catch (error) {

                console.warn(
                    "Music loop error:",
                    error
                );

            }

        }, 250);

    }


    function startBackgroundMusic() {

        musicRequested = true;

        if (!musicPlayer) return;

        try {

            musicPlayer.setVolume(55);

            musicPlayer.seekTo(MUSIC_START, true);

            musicPlayer.playVideo();

            startMusicLoop();

        } catch (error) {

            console.warn(
                "Background music could not start:",
                error
            );

        }

    }


    function pauseBackgroundMusic() {

        if (!musicPlayer) return;

        try {

            musicPlayer.pauseVideo();

        } catch (error) {

            console.warn(error);

        }

    }


    /* =====================================
       12. START EXPERIENCE BUTTON
    ===================================== */

    let experienceStarted = false;

    function startExperience() {

        if (experienceStarted) return;

        experienceStarted = true;

        // Remove the paused state.
        document.body.classList.remove("experience-paused");

        // Start the childhood video.
        playChildhoodVideo();

        // Request music after the visitor's click.
        musicRequested = true;

        if (musicPlayer) {

            startBackgroundMusic();

        }

        // Hide the start overlay.
        if (startOverlay) {

            startOverlay.classList.add("hidden");

            window.setTimeout(() => {

                startOverlay.style.display = "none";

            }, 650);

        }

        document.dispatchEvent(
            new CustomEvent("invitationStarted")
        );

    }


    if (startButton) {

        startButton.addEventListener(
            "click",
            startExperience
        );

    }


    /* =====================================
       13. SAFE HTML TEXT
    ===================================== */

    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, (character) => {

            const characters = {

                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"

            };

            return characters[character];

        });

    }


    /* =====================================
       14. RSVP FORM
    ===================================== */

    if (rsvpForm) {

        rsvpForm.addEventListener("submit", (event) => {

            event.preventDefault();

            const guestName =
                document.getElementById("guestName").value.trim();

            const contactNumber =
                document.getElementById("contactNumber").value.trim();

            const attendance =
                document.getElementById("attendance").value;

            const guestCount =
                document.getElementById("guestCount").value;

            const wishes =
                document.getElementById("wishes").value.trim();


            if (!guestName || !contactNumber || !attendance) {

                alert("Please fill in all the required fields.");

                return;

            }


            if (rsvpConfirmation) {

                rsvpConfirmation.style.display = "block";

                rsvpConfirmation.innerHTML = `
                    <h3>Thank You, ${escapeHTML(guestName)}!</h3>
                    <p>Your RSVP details have been received on this page.</p>
                    <p>We look forward to celebrating with you!</p>
                `;

                rsvpConfirmation.scrollIntoView({

                    behavior: "smooth",
                    block: "nearest"

                });

            }


            // Display the RSVP information in the browser console.
            // This does not send the information to the hosts.

            console.log("RSVP details:", {

                guestName,
                contactNumber,
                attendance,
                guestCount,
                wishes

            });


            rsvpForm.reset();

        });

    }


    /* =====================================
       15. PAGE VISIBILITY
    ===================================== */

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            pauseChildhoodVideo();

            pauseBackgroundMusic();

        } else if (experienceStarted) {

            playChildhoodVideo();

            if (musicRequested) {

                startBackgroundMusic();

            }

        }

    });


    /* =====================================
       16. INITIAL SETTINGS
    ===================================== */

    document.body.classList.add("experience-paused");

    currentPage = 0;

    slides.style.transform =
        "translate3d(0, 0, 0)";

    updatePageIndicators();


    // Do not autoplay the childhood video.
    if (childhoodVideo) {

        childhoodVideo.pause();

        try {

            childhoodVideo.currentTime = 0;

        } catch (error) {

            console.warn(error);

        }

    }


    // Load YouTube in advance without playing music.
    loadYouTubeAPI();


})();
