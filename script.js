
/* =========================================
   SAKINA & ABBAS
   DAWAT-E-BAAT PAKKI
   COMPLETE WEBSITE JAVASCRIPT

   FEATURES:
   1. Horizontal page navigation
   2. Mobile left/right swipe
   3. Laptop mouse drag
   4. Trackpad navigation
   5. Keyboard navigation
   6. Childhood video playback
   7. YouTube background music
   8. Automatic music loop
   9. Google Sheets RSVP
   10. WhatsApp RSVP message
========================================= */

(() => {

    "use strict";


    /* =====================================
       1. GOOGLE SHEETS + WHATSAPP SETTINGS
    ===================================== */

    const RSVP_GOOGLE_SCRIPT_URL =
        "https://script.google.com/macros/s/AKfycbz6eTXzYCDh_tuwE7MSuslBfEv1-sSTkWdKgr2KtnmgD7jeHejbaVU7-2ss_KENvQdPOA/exec";

    const RSVP_WHATSAPP_NUMBER = "919977246526";


    /* =====================================
       2. ELEMENTS
    ===================================== */

    const slider = document.getElementById("slider");
    const slides = document.getElementById("slides");

    const pages = slides
        ? Array.from(slides.querySelectorAll(".page"))
        : [];

    const dots = document.querySelectorAll(".page-dot");

    const overlay = document.getElementById("soundStartOverlay");
    const startButton = document.getElementById("startExperienceBtn");

    const childhoodVideo = document.getElementById("childhoodVideo");

    const rsvpForm = document.getElementById("rsvpForm");
    const rsvpConfirmation = document.getElementById("rsvpConfirmation");


    /* =====================================
       3. SLIDER SETTINGS
    ===================================== */

    let currentPage = 0;

    const totalPages = pages.length;

    let navigationLocked = false;

    const TRANSITION_DURATION = 1000;
    const SWIPE_THRESHOLD = 65;

    let navigationTimer = null;


    /* =====================================
       4. PAGE NAVIGATION
    ===================================== */

    function goToPage(index, force = false) {

        if (!slides || totalPages === 0) return;

        if (navigationLocked && !force) return;

        const nextPage = Math.max(
            0,
            Math.min(index, totalPages - 1)
        );

        if (nextPage === currentPage) return;

        currentPage = nextPage;

        navigationLocked = true;

        slides.style.transform =
            `translate3d(-${currentPage * (100 / totalPages)}%, 0, 0)`;

        // Update navigation dots
        dots.forEach((dot, i) => {

            dot.classList.toggle(
                "active",
                i === currentPage
            );

        });

        // Reset the scroll position of the page being left
        pages.forEach((page, i) => {

            if (i !== currentPage) {
                page.scrollTop = 0;
            }

        });

        clearTimeout(navigationTimer);

        navigationTimer = setTimeout(() => {

            navigationLocked = false;

        }, TRANSITION_DURATION + 100);

    }


    function nextPage() {
        goToPage(currentPage + 1);
    }


    function previousPage() {
        goToPage(currentPage - 1);
    }


    // Navigation dots
    dots.forEach((dot) => {

        dot.addEventListener("click", () => {

            const pageIndex = Number(dot.dataset.page);

            if (Number.isInteger(pageIndex)) {
                goToPage(pageIndex);
            }

        });

    });


    // Initial slider position
    if (slides) {

        slides.style.transform =
            `translate3d(0, 0, 0)`;

    }


    /* =====================================
       5. INTERACTIVE ELEMENT DETECTION
    ===================================== */

    function isInteractiveElement(element) {

        return Boolean(
            element &&
            element.closest(
                "a, button, input, textarea, select, label, video, audio, form"
            )
        );

    }


    /* =====================================
       6. MOBILE TOUCH SWIPE
    ===================================== */

    let touchStartX = 0;
    let touchStartY = 0;

    let touchStartTime = 0;

    let touchTracking = false;

    if (slider) {

        slider.addEventListener(
            "touchstart",
            (event) => {

                if (event.touches.length !== 1) {
                    touchTracking = false;
                    return;
                }

                const target = event.target;

                if (isInteractiveElement(target)) {
                    touchTracking = false;
                    return;
                }

                const touch = event.touches[0];

                touchStartX = touch.clientX;
                touchStartY = touch.clientY;

                touchStartTime = Date.now();

                touchTracking = true;

            },
            { passive: true }
        );


        slider.addEventListener(
            "touchend",
            (event) => {

                if (!touchTracking || !event.changedTouches.length) {
                    touchTracking = false;
                    return;
                }

                const touch = event.changedTouches[0];

                const differenceX = touch.clientX - touchStartX;

                const differenceY = touch.clientY - touchStartY;

                const elapsed = Date.now() - touchStartTime;

                touchTracking = false;

                // Only respond to horizontal swipes
                if (
                    Math.abs(differenceX) > SWIPE_THRESHOLD &&
                    Math.abs(differenceX) > Math.abs(differenceY) * 1.2 &&
                    elapsed < 1200
                ) {

                    if (differenceX < 0) {
                        nextPage();
                    } else {
                        previousPage();
                    }

                }

            },
            { passive: true }
        );


        slider.addEventListener(
            "touchcancel",
            () => {
                touchTracking = false;
            },
            { passive: true }
        );

    }


    /* =====================================
       7. LAPTOP MOUSE DRAG
    ===================================== */

    let mouseDown = false;
    let mouseStartX = 0;
    let mouseStartY = 0;
    let mouseDragged = false;

    if (slider) {

        slider.addEventListener("mousedown", (event) => {

            if (event.button !== 0) return;

            if (isInteractiveElement(event.target)) return;

            mouseDown = true;

            mouseDragged = false;

            mouseStartX = event.clientX;
            mouseStartY = event.clientY;

        });


        window.addEventListener("mouseup", (event) => {

            if (!mouseDown) return;

            const differenceX = event.clientX - mouseStartX;

            const differenceY = event.clientY - mouseStartY;

            mouseDown = false;

            if (
                Math.abs(differenceX) > 100 &&
                Math.abs(differenceX) > Math.abs(differenceY)
            ) {

                mouseDragged = true;

                if (differenceX < 0) {
                    nextPage();
                } else {
                    previousPage();
                }

                setTimeout(() => {
                    mouseDragged = false;
                }, 100);

            }

        });


        slider.addEventListener("click", (event) => {

            if (mouseDragged) {

                event.preventDefault();
                event.stopPropagation();

            }

        }, true);


        window.addEventListener("blur", () => {

            mouseDown = false;

        });

    }


    /* =====================================
       8. TRACKPAD HORIZONTAL SCROLL
    ===================================== */

    let lastWheelNavigation = 0;

    if (slider) {

        slider.addEventListener(
            "wheel",
            (event) => {

                const horizontalMovement = event.deltaX;

                const verticalMovement = event.deltaY;

                // Ignore ordinary vertical scrolling
                if (
                    Math.abs(horizontalMovement) <
                    Math.abs(verticalMovement) ||
                    Math.abs(horizontalMovement) < 30
                ) {
                    return;
                }

                event.preventDefault();

                const now = Date.now();

                if (now - lastWheelNavigation < 1100) {
                    return;
                }

                lastWheelNavigation = now;

                if (horizontalMovement > 0) {
                    nextPage();
                } else {
                    previousPage();
                }

            },
            { passive: false }
        );

    }


    /* =====================================
       9. KEYBOARD NAVIGATION
    ===================================== */

    document.addEventListener("keydown", (event) => {

        if (
            event.target.matches(
                "input, textarea, select, [contenteditable='true']"
            )
        ) {
            return;
        }

        if (event.key === "ArrowRight") {

            nextPage();

        } else if (event.key === "ArrowLeft") {

            previousPage();

        }

    });


    /* =====================================
       10. CHILDHOOD VIDEO
    ===================================== */

    if (childhoodVideo) {

        childhoodVideo.addEventListener("ended", () => {

            childhoodVideo.currentTime = 0;

        });

        childhoodVideo.addEventListener("error", () => {

            console.error(
                "Childhood video could not be loaded. Check sakinaabbasnew.mp4."
            );

        });

    }


    /* =====================================
       11. YOUTUBE BACKGROUND MUSIC
    ===================================== */

    const MUSIC_VIDEO_ID = "LJRA8UrlqCM";

    const MUSIC_START = 27.73;

    const MUSIC_END = 36.56;

    const MUSIC_VOLUME = 55;

    let musicPlayer = null;

    let youtubeReady = false;

    let musicRequested = false;

    let musicLoopTimer = null;


    // Load YouTube iframe API
    function loadYouTubeAPI() {

        if (
            document.getElementById("youtube-iframe-api") ||
            window.YT
        ) {
            return;
        }

        const script = document.createElement("script");

        script.id = "youtube-iframe-api";

        script.src = "https://www.youtube.com/iframe_api";

        script.async = true;

        document.head.appendChild(script);

    }


    // YouTube API callback
    window.onYouTubeIframeAPIReady = function () {

        const playerContainer =
            document.getElementById("youtube-player");

        if (!playerContainer) return;

        musicPlayer = new YT.Player("youtube-player", {

            width: "1",
            height: "1",

            videoId: MUSIC_VIDEO_ID,

            playerVars: {

                autoplay: 0,
                controls: 0,
                disablekb: 1,
                fs: 0,
                loop: 1,
                playlist: MUSIC_VIDEO_ID,
                playsinline: 1,
                rel: 0

            },

            events: {

                onReady: (event) => {

                    youtubeReady = true;

                    event.target.setVolume(MUSIC_VOLUME);

                    if (musicRequested) {
                        startMusic();
                    }

                },

                onStateChange: (event) => {

                    if (
                        event.data === YT.PlayerState.PLAYING
                    ) {

                        startMusicLoop();

                    } else {

                        stopMusicLoop();

                    }

                },

                onError: (event) => {

                    console.error(
                        "YouTube music player error:",
                        event.data
                    );

                }

            }

        });

    };


    function startMusicLoop() {

        stopMusicLoop();

        musicLoopTimer = setInterval(() => {

            if (
                !musicPlayer ||
                !youtubeReady ||
                !musicRequested
            ) {
                return;
            }

            try {

                const currentTime =
                    musicPlayer.getCurrentTime();

                if (currentTime >= MUSIC_END) {

                    musicPlayer.seekTo(MUSIC_START, true);

                    musicPlayer.playVideo();

                }

            } catch (error) {

                console.warn("Music loop check:", error);

            }

        }, 250);

    }


    function stopMusicLoop() {

        if (musicLoopTimer) {

            clearInterval(musicLoopTimer);

            musicLoopTimer = null;

        }

    }


    function startMusic() {

        if (!musicPlayer || !youtubeReady) {
            return;
        }

        musicRequested = true;

        try {

            musicPlayer.setVolume(MUSIC_VOLUME);

            const currentTime =
                musicPlayer.getCurrentTime();

            if (
                currentTime < MUSIC_START ||
                currentTime >= MUSIC_END
            ) {

                musicPlayer.seekTo(MUSIC_START, true);

            }

            musicPlayer.playVideo();

        } catch (error) {

            console.error("Music could not start:", error);

        }

    }


    function pauseMusic() {

        musicRequested = false;

        stopMusicLoop();

        if (musicPlayer && youtubeReady) {

            try {

                musicPlayer.pauseVideo();

            } catch (error) {

                console.warn("Music pause error:", error);

            }

        }

    }


    loadYouTubeAPI();


    /* =====================================
       12. START EXPERIENCE BUTTON
    ===================================== */

    if (startButton) {

        startButton.addEventListener("click", () => {

            // Begin the video
            if (childhoodVideo) {

                childhoodVideo.muted = false;

                const videoPromise = childhoodVideo.play();

                if (videoPromise) {

                    videoPromise.catch((error) => {

                        console.warn(
                            "Video playback was blocked:",
                            error
                        );

                    });

                }

            }

            // Start background music
            musicRequested = true;

            if (youtubeReady) {

                startMusic();

            }

            // Hide the overlay
            if (overlay) {

                overlay.classList.add("overlay-hidden");

                overlay.style.display = "none";

            }

        });

    }


    /* =====================================
       13. PAUSE VIDEO AND MUSIC WHEN HIDDEN
    ===================================== */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {

                if (
                    childhoodVideo &&
                    !childhoodVideo.paused
                ) {

                    childhoodVideo.pause();

                }

                pauseMusic();

            }

        }
    );


    /* =====================================
       14. RSVP FORM
       GOOGLE SHEETS + WHATSAPP
    ===================================== */

    if (rsvpForm) {

        rsvpForm.addEventListener(
            "submit",
            async (event) => {

                event.preventDefault();

                if (!rsvpForm.reportValidity()) {
                    return;
                }

                const submitButton =
                    rsvpForm.querySelector(
                        'button[type="submit"]'
                    );

                const formData =
                    new FormData(rsvpForm);

                const guestName =
                    (formData.get("guestName") || "").trim();

                const contactNumber =
                    (formData.get("contactNumber") || "").trim();

                const attendance =
                    formData.get("attendance") || "";

                const numberOfGuests =
                    formData.get("numberOfGuests") || "1";

                const wishes =
                    (formData.get("wishes") || "").trim();


                // Validate details
                if (
                    !guestName ||
                    !contactNumber ||
                    !attendance
                ) {

                    alert("Please complete all required fields.");

                    return;

                }


                if (!/^[0-9+\s()-]{7,20}$/.test(contactNumber)) {

                    alert("Please enter a valid contact number.");

                    return;

                }


                // Disable button during submission
                if (submitButton) {

                    submitButton.disabled = true;

                    submitButton.textContent = "SUBMITTING...";

                }


                // Prepare data for Google Sheets
                const sheetData = new URLSearchParams();

                sheetData.append("guestName", guestName);

                sheetData.append("contactNumber", contactNumber);

                sheetData.append("attendance", attendance);

                sheetData.append("numberOfGuests", numberOfGuests);

                sheetData.append("wishes", wishes);


                // Prepare WhatsApp message
                const whatsappMessage = [
                    "*SAKINA & ABBAS - DAWAT-E-BAAT PAKKI RSVP*",
                    "",
                    `*Guest Name:* ${guestName}`,
                    `*Contact Number:* ${contactNumber}`,
                    `*Attendance:* ${attendance}`,
                    `*Number of Guests:* ${numberOfGuests}`,
                    `*Wishes & Duas:* ${wishes || "Not provided"}`
                ].join("\n");


                const whatsappURL =
                    "https://wa.me/" +
                    RSVP_WHATSAPP_NUMBER +
                    "?text=" +
                    encodeURIComponent(whatsappMessage);


                try {

                    /*
                     * SEND TO GOOGLE SHEETS
                     *
                     * no-cors means the browser cannot read
                     * Google's response. A resolved fetch
                     * does not independently confirm that
                     * the spreadsheet row was saved.
                     */

                    await fetch(RSVP_GOOGLE_SCRIPT_URL, {

                        method: "POST",

                        mode: "no-cors",

                        body: sheetData

                    });


                    // Show thank-you confirmation
                    if (rsvpConfirmation) {

                        rsvpConfirmation.hidden = false;

                    }


                    // Hide the form after submission
                    rsvpForm.style.display = "none";


                    // Open WhatsApp with prefilled message
                    window.location.href = whatsappURL;


                } catch (error) {

                    console.error(
                        "RSVP submission error:",
                        error
                    );

                    alert(
                        "Something went wrong while submitting your RSVP. Please try again."
                    );


                    if (submitButton) {

                        submitButton.disabled = false;

                        submitButton.textContent = "SEND RSVP ✧";

                    }

                }

            }
        );

    }


    /* =====================================
       15. INITIAL PAGE STATE
    ===================================== */

    dots.forEach((dot, index) => {

        dot.classList.toggle(
            "active",
            index === 0
        );

    });


    console.log(
        "Sakina & Abbas invitation website loaded successfully."
    );

})();
