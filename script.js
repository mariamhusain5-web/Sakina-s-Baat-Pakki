
/* =========================================
   SAKINA & ABBAS
   DAWAT-E-BAAT PAKKI
   COMPLETE WEBSITE JAVASCRIPT
========================================= */

(() => {
    "use strict";

    /* =====================================
       1. CONFIGURATION
    ===================================== */

    const RSVP_GOOGLE_SCRIPT_URL =
        "https://script.google.com/macros/s/AKfycbz6eTXzYCDh_tuwE7MSuslBfEv1-sSTkWdKgr2KtnmgD7jeHejbaVU7-2ss_KENvQdPOA/exec";

    const RSVP_WHATSAPP_NUMBER = "919977246526";

    const MUSIC_VIDEO_ID = "LJRA8UrlqCM";
    const MUSIC_START = 87;
    const MUSIC_VOLUME = 55;

    /* =====================================
       2. ELEMENTS
    ===================================== */

    const slider = document.getElementById("slider");
    const slides = document.getElementById("slides");

    const pages = document.querySelectorAll(".page");
    const dots = document.querySelectorAll(".page-dot");

    const video = document.getElementById("childhoodVideo");

    const startOverlay =
        document.getElementById("soundStartOverlay");

    const startButton =
        document.getElementById("startExperienceBtn");

    const rsvpForm =
        document.getElementById("rsvpForm");

    const rsvpConfirmation =
        document.getElementById("rsvpConfirmation");

    let currentPage = 0;

    let musicPlayer = null;
    let musicReady = false;
    let musicRequested = false;
    let musicLoopTimer = null;

    /* =====================================
       3. PAGE NAVIGATION
    ===================================== */

    function goToPage(index) {

        if (!slides || !pages.length) return;

        currentPage = Math.max(
            0,
            Math.min(index, pages.length - 1)
        );

        slides.style.transform =
            `translateX(-${currentPage * (100 / pages.length)}%)`;

        dots.forEach((dot, i) => {

            dot.classList.toggle(
                "active",
                i === currentPage
            );

            dot.setAttribute(
                "aria-current",
                i === currentPage ? "page" : "false"
            );

        });
    }

    dots.forEach((dot, index) => {

        dot.addEventListener("click", () => {
            goToPage(index);
        });

    });

    /* =====================================
       4. CHECK INTERACTIVE PHOTO AREA
    ===================================== */

    function isInsidePhotoFrame(target) {

        return Boolean(
            target.closest &&
            target.closest("#functionPhotosFrame")
        );

    }

    /* =====================================
       5. MOBILE SWIPE NAVIGATION
    ===================================== */

    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;

    if (slider) {

        slider.addEventListener("touchstart", (event) => {

            if (isInsidePhotoFrame(event.target)) return;

            if (event.touches.length !== 1) return;

            touchStartX = event.touches[0].clientX;
            touchStartY = event.touches[0].clientY;

            touchStartTime = Date.now();

        }, { passive: true });

        slider.addEventListener("touchend", (event) => {

            if (isInsidePhotoFrame(event.target)) return;

            if (event.changedTouches.length !== 1) return;

            const differenceX =
                event.changedTouches[0].clientX - touchStartX;

            const differenceY =
                event.changedTouches[0].clientY - touchStartY;

            const duration = Date.now() - touchStartTime;

            if (
                Math.abs(differenceX) > 65 &&
                Math.abs(differenceX) >
                    Math.abs(differenceY) * 1.2 &&
                duration < 1200
            ) {

                goToPage(
                    differenceX < 0
                        ? currentPage + 1
                        : currentPage - 1
                );

            }

        }, { passive: true });

    }

    /* =====================================
       6. LAPTOP MOUSE DRAG
    ===================================== */

    let mouseStartX = 0;
    let mouseDragging = false;

    if (slider) {

        slider.addEventListener("mousedown", (event) => {

            if (isInsidePhotoFrame(event.target)) return;

            if (event.button !== 0) return;

            mouseStartX = event.clientX;
            mouseDragging = true;

        });

        window.addEventListener("mouseup", (event) => {

            if (!mouseDragging) return;

            const difference =
                event.clientX - mouseStartX;

            mouseDragging = false;

            if (Math.abs(difference) > 100) {

                goToPage(
                    difference < 0
                        ? currentPage + 1
                        : currentPage - 1
                );

            }

        });

    }

    /* =====================================
       7. TRACKPAD / MOUSE WHEEL
    ===================================== */

    let lastWheelTime = 0;

    if (slider) {

        slider.addEventListener("wheel", (event) => {

            if (isInsidePhotoFrame(event.target)) return;

            const horizontal = Math.abs(event.deltaX);
            const vertical = Math.abs(event.deltaY);

            if (horizontal < 30 && vertical < 30) return;

            event.preventDefault();

            const now = Date.now();

            if (now - lastWheelTime < 1100) return;

            lastWheelTime = now;

            const direction =
                horizontal > vertical
                    ? event.deltaX
                    : event.deltaY;

            goToPage(
                direction > 0
                    ? currentPage + 1
                    : currentPage - 1
            );

        }, { passive: false });

    }

    /* =====================================
       8. KEYBOARD NAVIGATION
    ===================================== */

    document.addEventListener("keydown", (event) => {

        if (
            event.target.matches("input, textarea, select") ||
            event.target.isContentEditable ||
            isInsidePhotoFrame(event.target)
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

        if (!video) return;

        video.muted = false;
        video.volume = 1;

        const playPromise = video.play();

        if (
            playPromise &&
            typeof playPromise.catch === "function"
        ) {

            playPromise.catch((error) => {
                console.warn(
                    "Childhood video could not play:",
                    error
                );
            });

        }

    }

    /* =====================================
       10. YOUTUBE MUSIC
       START AT 1:27 UNTIL END
       THEN REPEAT FROM 1:27
    ===================================== */

    function loadYouTubeAPI() {

        if (window.YT && window.YT.Player) {

            createMusicPlayer();
            return;

        }

        if (
            document.getElementById("youtube-iframe-api")
        ) {
            return;
        }

        const tag = document.createElement("script");

        tag.id = "youtube-iframe-api";
        tag.src = "https://www.youtube.com/iframe_api";

        document.head.appendChild(tag);

    }

    window.onYouTubeIframeAPIReady = function () {

        createMusicPlayer();

    };

    function createMusicPlayer() {

        if (
            musicPlayer ||
            !window.YT ||
            !window.YT.Player
        ) {
            return;
        }

        musicPlayer = new YT.Player("youtube-player", {

            height: "0",
            width: "0",

            videoId: MUSIC_VIDEO_ID,

            playerVars: {

                autoplay: 0,
                controls: 0,
                disablekb: 1,
                fs: 0,
                loop: 1,
                playlist: MUSIC_VIDEO_ID,
                playsinline: 1,
                start: Math.floor(MUSIC_START)

            },

            events: {

                onReady: (event) => {

                    musicReady = true;

                    event.target.setVolume(MUSIC_VOLUME);

                    if (musicRequested) {
                        startMusic();
                    }

                },

                onStateChange: (event) => {

                    if (
                        event.data ===
                            YT.PlayerState.PLAYING &&
                        musicRequested
                    ) {
                        startMusicLoop();
                    }

                },

                onError: (event) => {

                    console.warn(
                        "YouTube music error:",
                        event.data
                    );

                }

            }

        });

    }

    function startMusic() {

        if (!musicReady || !musicPlayer) return;

        try {

            musicRequested = true;

            musicPlayer.setVolume(MUSIC_VOLUME);

            musicPlayer.seekTo(MUSIC_START, true);

            musicPlayer.playVideo();

            startMusicLoop();

        } catch (error) {

            console.warn(
                "Music could not start:",
                error
            );

        }

    }

    function startMusicLoop() {

        clearInterval(musicLoopTimer);

        musicLoopTimer = setInterval(() => {

            if (!musicPlayer || !musicRequested) return;

            try {

                if (
                    musicPlayer.getPlayerState() ===
                    YT.PlayerState.PLAYING
                ) {

                    const currentTime =
                        musicPlayer.getCurrentTime();

                    const duration =
                        musicPlayer.getDuration();

                    if (
                        duration > MUSIC_START &&
                        currentTime >= duration - 0.5
                    ) {

                        musicPlayer.seekTo(
                            MUSIC_START,
                            true
                        );

                    }

                }

            } catch (error) {

                console.warn("Music loop error:", error);

            }

        }, 250);

    }

    function pauseMusic() {

        musicRequested = false;

        clearInterval(musicLoopTimer);

        if (musicPlayer && musicReady) {
            musicPlayer.pauseVideo();
        }

    }

    loadYouTubeAPI();

    /* =====================================
       11. START EXPERIENCE
    ===================================== */

    if (startButton) {

        startButton.addEventListener("click", () => {

            playChildhoodVideo();

            musicRequested = true;

            if (musicReady) {
                startMusic();
            }

            if (startOverlay) {
                startOverlay.style.display = "none";
            }

        });

    }

    /* =====================================
       12. TAB VISIBILITY
    ===================================== */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (document.hidden) {

                if (video) {
                    video.pause();
                }

                pauseMusic();

            }

        }
    );

    /* =====================================
       13. RSVP SUBMISSION
       GOOGLE SHEETS + WHATSAPP
    ===================================== */

    if (rsvpForm) {

        rsvpForm.addEventListener(
            "submit",
            (event) => {

                event.preventDefault();

                const submitButton =
                    rsvpForm.querySelector(
                        'button[type="submit"], input[type="submit"]'
                    );

                if (
                    submitButton &&
                    submitButton.disabled
                ) {
                    return;
                }

                const formData = new FormData(rsvpForm);

                const guestName = String(
                    formData.get("guestName") || ""
                ).trim();

                const contactNumber = String(
                    formData.get("contactNumber") || ""
                ).trim();

                const attendance = String(
                    formData.get("attendance") || ""
                ).trim();

                const numberOfGuests = String(
                    formData.get("numberOfGuests") || "1"
                ).trim();

                const wishes = String(
                    formData.get("wishes") || ""
                ).trim();

                const contactPattern =
                    /^[0-9+\s()-]{7,20}$/;

                if (
                    !guestName ||
                    !contactNumber ||
                    !attendance
                ) {

                    alert(
                        "Please fill in your name, contact number and attendance."
                    );

                    return;

                }

                if (!contactPattern.test(contactNumber)) {

                    alert(
                        "Please enter a valid contact number."
                    );

                    return;

                }

                const whatsappMessage =

                    "Sakina & Abbas - Dawat-e-Baat Pakki RSVP\n\n" +

                    "Guest Name: " + guestName + "\n" +

                    "Contact Number: " + contactNumber + "\n" +

                    "Attendance: " + attendance + "\n" +

                    "Number of Guests: " + numberOfGuests + "\n" +

                    "Wishes & Duas: " +
                    (wishes || "None") + "\n\n" +

                    "Date: 17th January 2027\n" +

                    "Time: 7:30 PM onwards\n" +

                    "Venue: Shambhala Resort, Bhopal";

                const whatsappURL =

                    "https://wa.me/" +
                    RSVP_WHATSAPP_NUMBER +
                    "?text=" +
                    encodeURIComponent(whatsappMessage);

                if (submitButton) {

                    submitButton.disabled = true;

                    submitButton.textContent =
                        "Submitting...";

                }

                try {

                    let iframe =
                        document.getElementById(
                            "rsvp-hidden-iframe"
                        );

                    if (!iframe) {

                        iframe =
                            document.createElement("iframe");

                        iframe.id = "rsvp-hidden-iframe";
                        iframe.name = "rsvp-hidden-iframe";

                        iframe.style.display = "none";

                        document.body.appendChild(iframe);

                    }

                    const hiddenForm =
                        document.createElement("form");

                    hiddenForm.method = "POST";

                    hiddenForm.action =
                        RSVP_GOOGLE_SCRIPT_URL;

                    hiddenForm.target =
                        "rsvp-hidden-iframe";

                    hiddenForm.style.display = "none";

                    const fields = {

                        guestName: guestName,

                        contactNumber: contactNumber,

                        attendance: attendance,

                        numberOfGuests: numberOfGuests,

                        wishes: wishes

                    };

                    Object.entries(fields).forEach(
                        ([name, value]) => {

                            const input =
                                document.createElement("input");

                            input.type = "hidden";
                            input.name = name;
                            input.value = value;

                            hiddenForm.appendChild(input);

                        }
                    );

                    document.body.appendChild(hiddenForm);

                    hiddenForm.submit();

                    hiddenForm.remove();

                    if (rsvpConfirmation) {

                        rsvpConfirmation.hidden = false;

                        rsvpConfirmation.textContent =
                            "Thank you! Your RSVP has been submitted. Please send the WhatsApp message to complete your confirmation.";

                    }

                    rsvpForm.reset();

                    rsvpForm.style.display = "none";

                    setTimeout(() => {

                        window.location.href = whatsappURL;

                    }, 1500);

                } catch (error) {

                    console.error(
                        "RSVP submission error:",
                        error
                    );

                    alert(
                        "Unable to submit your RSVP. Please try again."
                    );

                    if (submitButton) {

                        submitButton.disabled = false;

                        submitButton.textContent =
                            "Submit RSVP";

                    }

                }

            }
        );

    }

    /* =====================================
       14. INITIAL PAGE
    ===================================== */

    goToPage(0);

})();
