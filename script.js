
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


    /* =====================================
       2. PAGE NAVIGATION
    ===================================== */

    const pages = Array.from(
        slides.querySelectorAll(".page")
    );

    const totalPages = pages.length;

    let currentPage = 0;

    function goToPage(index) {

        if (totalPages === 0) return;

        currentPage = Math.max(
            0,
            Math.min(index, totalPages - 1)
        );

        const position = currentPage * (100 / totalPages);

        slides.style.transform =
            `translate3d(-${position}%, 0, 0)`;

        updatePageIndicators();

        // Keep each page at the top when navigating.
        pages.forEach((page, pageIndex) => {
            if (pageIndex !== currentPage) {
                page.scrollTop = 0;
            }
        });
    }


    /* =====================================
       3. PAGE INDICATORS
    ===================================== */

    let pageDots = Array.from(
        document.querySelectorAll(".page-dot")
    );

    function updatePageIndicators() {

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

    pageDots.forEach((dot, index) => {
        dot.addEventListener("click", () => {
            goToPage(index);
        });
    });

    updatePageIndicators();


    /* =====================================
       4. SWIPE AND MOUSE DRAG
    ===================================== */

    const SWIPE_THRESHOLD = 35;

    let pointerStartX = 0;
    let pointerStartY = 0;

    let pointerActive = false;
    let pointerMoved = false;

    let activePointerId = null;

    function isInteractiveElement(element) {

        return Boolean(
            element.closest(
                "a, button, input, textarea, select, label, video, audio"
            )
        );
    }

    slider.addEventListener("pointerdown", (event) => {

        if (event.pointerType === "mouse" && event.button !== 0) {
            return;
        }

        if (isInteractiveElement(event.target)) {
            return;
        }

        pointerStartX = event.clientX;
        pointerStartY = event.clientY;

        pointerActive = true;
        pointerMoved = false;

        activePointerId = event.pointerId;

    });

    window.addEventListener("pointerup", (event) => {

        if (!pointerActive) return;

        if (
            activePointerId !== null &&
            event.pointerId !== activePointerId
        ) {
            return;
        }

        const differenceX = event.clientX - pointerStartX;
        const differenceY = event.clientY - pointerStartY;

        pointerActive = false;
        activePointerId = null;

        // Ignore vertical scrolling gestures.
        if (Math.abs(differenceY) > Math.abs(differenceX)) {
            return;
        }

        if (Math.abs(differenceX) < SWIPE_THRESHOLD) {
            return;
        }

        pointerMoved = true;

        // Swipe left = next page.
        if (differenceX < 0) {
            goToPage(currentPage + 1);
        }

        // Swipe right = previous page.
        else {
            goToPage(currentPage - 1);
        }

    });

    window.addEventListener("pointercancel", () => {
        pointerActive = false;
        activePointerId = null;
    });


    /* =====================================
       5. TRACKPAD HORIZONTAL SCROLL
    ===================================== */

    slider.addEventListener(
        "wheel",
        (event) => {

            // Only use horizontal wheel movement.
            if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
                return;
            }

            event.preventDefault();

            if (event.deltaX > 15) {
                goToPage(currentPage + 1);
            } else if (event.deltaX < -15) {
                goToPage(currentPage - 1);
            }

        },
        { passive: false }
    );


    /* =====================================
       6. KEYBOARD NAVIGATION
    ===================================== */

    document.addEventListener("keydown", (event) => {

        const active = document.activeElement;

        if (
            active &&
            ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)
        ) {
            return;
        }

        if (event.key === "ArrowLeft") {
            goToPage(currentPage - 1);
        }

        if (event.key === "ArrowRight") {
            goToPage(currentPage + 1);
        }

    });


    /* =====================================
       7. CHILDHOOD VIDEO
    ===================================== */

    function playChildhoodVideo() {

        if (!childhoodVideo) return;

        childhoodVideo.muted = true;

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


    /* =====================================
       8. BACKGROUND MUSIC - YOUTUBE
    ===================================== */

    const YOUTUBE_VIDEO_ID = "LJRA8UrlqCM";

    const MUSIC_START = 27.73;
    const MUSIC_END = 36.56;

    let musicPlayer = null;
    let youtubeAPIReady = false;
    let musicRequested = false;
    let musicLoopInterval = null;

    window.musicPlayer = null;

    function loadYouTubeAPI() {

        if (
            document.querySelector(
                'script[src="https://www.youtube.com/iframe_api"]'
            )
        ) {
            return;
        }

        const tag = document.createElement("script");

        tag.src = "https://www.youtube.com/iframe_api";

        const firstScript = document.getElementsByTagName("script")[0];

        firstScript.parentNode.insertBefore(tag, firstScript);
    }

    window.onYouTubeIframeAPIReady = function () {

        youtubeAPIReady = true;

        createMusicPlayer();
    };

    function createMusicPlayer() {

        if (!youtubeAPIReady) return;

        if (musicPlayer) return;

        const playerContainer = document.getElementById("youtube-player");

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
                rel: 0,
                loop: 1,
                playlist: YOUTUBE_VIDEO_ID
            },

            events: {

                onReady: function (event) {

                    window.musicPlayer = event.target;

                    event.target.setVolume(70);

                    if (musicRequested) {
                        startBackgroundMusic();
                    }
                },

                onStateChange: function (event) {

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

    function startMusicLoop() {

        if (musicLoopInterval) {
            clearInterval(musicLoopInterval);
        }

        musicLoopInterval = setInterval(() => {

            if (!musicPlayer || !musicRequested) return;

            try {

                const currentTime = musicPlayer.getCurrentTime();

                if (currentTime >= MUSIC_END) {
                    musicPlayer.seekTo(MUSIC_START, true);
                    musicPlayer.playVideo();
                }

            } catch (error) {
                console.warn("Music loop error:", error);
            }

        }, 250);
    }

    function startBackgroundMusic() {

        if (!musicPlayer) {
            musicRequested = true;
            return;
        }

        try {

            musicRequested = true;

            musicPlayer.setVolume(70);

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


    /* =====================================
       9. START EXPERIENCE BUTTON
    ===================================== */

    let experienceStarted = false;

    function startExperience() {

        if (experienceStarted) return;

        experienceStarted = true;

        // Start video after the visitor's click.
        playChildhoodVideo();

        // Start background music.
        musicRequested = true;

        if (musicPlayer) {
            startBackgroundMusic();
        }

        // Hide the opening overlay.
        if (startOverlay) {

            startOverlay.classList.add("hidden");

            setTimeout(() => {
                startOverlay.style.display = "none";
            }, 650);

        }

        // Allow page transitions and background animations.
        document.body.classList.remove("experience-paused");

    }

    if (startButton) {

        startButton.addEventListener(
            "click",
            startExperience
        );

    }


    /* =====================================
       10. RSVP FORM
    ===================================== */

    if (rsvpForm) {

        rsvpForm.addEventListener("submit", (event) => {

            event.preventDefault();

            const guestName =
                document.getElementById("guestName")?.value.trim() || "";

            const contactNumber =
                document.getElementById("contactNumber")?.value.trim() || "";

            const attendance =
                document.getElementById("attendance")?.value || "";

            const guestCount =
                document.getElementById("guestCount")?.value || "";

            const wishes =
                document.getElementById("wishes")?.value.trim() || "";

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
                    block: "center"
                });

            }

            // This currently displays an on-page confirmation.
            // It does not send or save the RSVP to a database.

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
       11. SAFE TEXT DISPLAY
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
       12. PAGE VISIBILITY
    ===================================== */

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            if (childhoodVideo && !childhoodVideo.paused) {
                childhoodVideo.pause();
            }

            if (musicPlayer && musicRequested) {
                try {
                    musicPlayer.pauseVideo();
                } catch (error) {
                    console.warn(error);
                }
            }

        } else if (experienceStarted) {

            playChildhoodVideo();

            if (musicPlayer && musicRequested) {
                startBackgroundMusic();
            }

        }

    });


    /* =====================================
       13. INITIAL SETTINGS
    ===================================== */

    document.body.classList.add("experience-paused");

    goToPage(0);

    // Do not autoplay the childhood video.
    if (childhoodVideo) {
        childhoodVideo.pause();
        childhoodVideo.currentTime = 0;
    }

    // Load the music player in advance, but do not play it.
    loadYouTubeAPI();

})();
