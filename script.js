
/* =========================================
   SAKINA & ABBAS
   DAWAT-E-BAAT PAKKI
   COMPLETE UPDATED JAVASCRIPT
   3-PAGE HORIZONTAL SLIDER
   PLAY BUTTON + MUSIC + VIDEO
========================================= */


/* =========================================
   1. ELEMENTS
========================================= */

const slider = document.getElementById("slider");
const slides = document.getElementById("slides");

const openingSwipeHint =
    document.getElementById("openingSwipeHint");

const childhoodVideo =
    document.getElementById("childhoodVideo");

const soundStartOverlay =
    document.getElementById("soundStartOverlay");

const startExperienceBtn =
    document.getElementById("startExperienceBtn");

const rsvpForm =
    document.getElementById("rsvpForm");

const rsvpConfirmation =
    document.getElementById("rsvpConfirmation");


/* =========================================
   2. PAGE SETTINGS
========================================= */

const totalPages = 3;

let currentPage = 0;
let navigationLocked = false;

const SWIPE_THRESHOLD = 45;
const TRANSITION_DURATION = 750;


/* =========================================
   3. MUSIC SETTINGS
========================================= */

const YOUTUBE_VIDEO_ID = "vGJTaP6anOU";

let youtubePlayer = null;
let youtubeReady = false;
let musicRequested = false;
let musicLoopTimer = null;

const MUSIC_LOOP_START = 27.73;
const MUSIC_LOOP_END = 36.56;


/* =========================================
   4. EXPERIENCE START
========================================= */

let experienceStarted = false;

function startExperience() {

    if (experienceStarted) return;

    experienceStarted = true;

    // Remove the welcome overlay

    if (soundStartOverlay) {

        soundStartOverlay.style.opacity = "0";
        soundStartOverlay.style.visibility = "hidden";
        soundStartOverlay.style.pointerEvents = "none";

        setTimeout(function () {

            soundStartOverlay.style.display = "none";

        }, 550);

    }


    // Allow background animations

    document.body.classList.remove("experience-paused");


    // Play childhood video

    if (childhoodVideo) {

        childhoodVideo.muted = false;
        childhoodVideo.volume = 1;

        const videoPromise = childhoodVideo.play();

        if (videoPromise !== undefined) {

            videoPromise.catch(function (error) {

                console.log("Video playback:", error);

                // Keep the video available with its controls.
                // Some browsers may require another direct tap
                // on the video to enable playback.

            });

        }

    }


    // Start background music

    musicRequested = true;

    startBackgroundMusic();


    // Tell any other website scripts that playback has started

    document.dispatchEvent(
        new CustomEvent("invitationStarted")
    );

}


// Play button

if (startExperienceBtn) {

    startExperienceBtn.addEventListener(
        "click",
        startExperience
    );

}


/* =========================================
   5. LOAD YOUTUBE API
========================================= */

function loadYouTubeAPI() {

    if (window.YT && window.YT.Player) {

        createYouTubePlayer();
        return;

    }

    if (document.getElementById("youtube-api-script")) {
        return;
    }

    const script = document.createElement("script");

    script.id = "youtube-api-script";

    script.src =
        "https://www.youtube.com/iframe_api";

    document.head.appendChild(script);

}


window.onYouTubeIframeAPIReady = function () {

    createYouTubePlayer();

};


/* =========================================
   6. CREATE YOUTUBE PLAYER
========================================= */

function createYouTubePlayer() {

    if (
        youtubePlayer ||
        !window.YT ||
        !window.YT.Player
    ) {
        return;
    }

    youtubePlayer = new YT.Player("youtube-player", {

        width: "200",
        height: "200",

        videoId: YOUTUBE_VIDEO_ID,

        playerVars: {

            autoplay: 0,
            controls: 0,
            loop: 0,
            playsinline: 1,
            rel: 0,
            modestbranding: 1

        },

        events: {

            onReady: function () {

                youtubeReady = true;

                // Make player accessible to other scripts

                window.musicPlayer = youtubePlayer;

                youtubePlayer.setVolume(70);

                if (musicRequested) {

                    startBackgroundMusic();

                }

            },

            onStateChange: function (event) {

                if (
                    event.data === YT.PlayerState.ENDED &&
                    musicRequested
                ) {

                    youtubePlayer.seekTo(
                        MUSIC_LOOP_START,
                        true
                    );

                    youtubePlayer.playVideo();

                }

            },

            onError: function (event) {

                console.log(
                    "YouTube music error:",
                    event.data
                );

            }

        }

    });

}


/* =========================================
   7. START BACKGROUND MUSIC
========================================= */

function startBackgroundMusic() {

    musicRequested = true;

    if (!youtubeReady || !youtubePlayer) {
        return;
    }

    try {

        youtubePlayer.unMute();

        youtubePlayer.setVolume(70);

        // Start from the selected music section
        // when first played.

        const currentTime =
            youtubePlayer.getCurrentTime();

        if (
            currentTime < MUSIC_LOOP_START ||
            currentTime >= MUSIC_LOOP_END
        ) {

            youtubePlayer.seekTo(
                MUSIC_LOOP_START,
                true
            );

        }

        youtubePlayer.playVideo();


        // Start music loop checker only once

        if (!musicLoopTimer) {

            musicLoopTimer = setInterval(
                checkMusicLoop,
                150
            );

        }

    } catch (error) {

        console.log("Music playback error:", error);

    }

}


/* =========================================
   8. MUSIC LOOP
========================================= */

function checkMusicLoop() {

    if (
        !youtubeReady ||
        !youtubePlayer ||
        !musicRequested
    ) {
        return;
    }

    try {

        if (
            youtubePlayer.getPlayerState() !==
            YT.PlayerState.PLAYING
        ) {
            return;
        }

        const currentTime =
            youtubePlayer.getCurrentTime();

        if (currentTime >= MUSIC_LOOP_END) {

            youtubePlayer.seekTo(
                MUSIC_LOOP_START,
                true
            );

            youtubePlayer.playVideo();

        }

    } catch (error) {

        console.log("Music loop error:", error);

    }

}


/* =========================================
   9. CHILDHOOD VIDEO
========================================= */

function playChildhoodVideo() {

    if (!childhoodVideo) return;

    // Before the visitor presses the big button,
    // keep the video muted.

    if (!experienceStarted) {

        childhoodVideo.muted = true;

    }

    const playPromise = childhoodVideo.play();

    if (playPromise !== undefined) {

        playPromise.catch(function () {

            console.log(
                "Video will start after visitor interaction."
            );

        });

    }

}


/* =========================================
   10. PAGE NAVIGATION
========================================= */

function updateSlider() {

    if (!slides) return;

    const translateValue =
        currentPage * (100 / totalPages);

    slides.style.transform =
        `translate3d(-${translateValue}%, 0, 0)`;

}


function goToPage(pageNumber) {

    if (navigationLocked) return;

    const newPage = Math.max(
        0,
        Math.min(totalPages - 1, pageNumber)
    );

    if (newPage === currentPage) return;

    currentPage = newPage;

    updateSlider();

    navigationLocked = true;

    setTimeout(function () {

        navigationLocked = false;

    }, TRANSITION_DURATION);

}


function nextPage() {

    if (currentPage < totalPages - 1) {

        goToPage(currentPage + 1);

    }

}


function previousPage() {

    if (currentPage > 0) {

        goToPage(currentPage - 1);

    }

}


/* =========================================
   11. INTERACTIVE ELEMENT CHECK
========================================= */

function isInteractiveElement(target) {

    if (!target || !target.closest) {
        return false;
    }

    return Boolean(

        target.closest(
            "a, button, input, textarea, select, video, form, label, iframe"
        )

    );

}


/* =========================================
   12. MOBILE SWIPE + DESKTOP DRAG
   POINTER EVENTS
========================================= */

let pointerStartX = 0;
let pointerStartY = 0;

let pointerActive = false;
let pointerStartedOnControl = false;

let activePointerId = null;


if (slider) {

    slider.addEventListener(
        "pointerdown",
        function (event) {

            // Only the main mouse button or one touch pointer

            if (
                event.pointerType === "mouse" &&
                event.button !== 0
            ) {
                return;
            }

            if (pointerActive) return;

            pointerStartX = event.clientX;
            pointerStartY = event.clientY;

            activePointerId = event.pointerId;

            pointerStartedOnControl =
                isInteractiveElement(event.target);

            pointerActive = true;

        },
        { passive: true }
    );


    window.addEventListener(
        "pointerup",
        function (event) {

            if (!pointerActive) return;

            if (
                activePointerId !== null &&
                event.pointerId !== activePointerId
            ) {
                return;
            }

            const differenceX =
                event.clientX - pointerStartX;

            const differenceY =
                event.clientY - pointerStartY;

            const startedOnControl =
                pointerStartedOnControl;

            pointerActive = false;
            pointerStartedOnControl = false;
            activePointerId = null;


            // Do not navigate when interacting with controls

            if (startedOnControl) return;


            // Ignore short movements

            if (
                Math.abs(differenceX) <
                SWIPE_THRESHOLD
            ) {
                return;
            }


            // Ignore vertical movement

            if (
                Math.abs(differenceX) <=
                Math.abs(differenceY)
            ) {
                return;
            }


            // Swipe left = next page

            if (differenceX < 0) {

                nextPage();

            }

            // Swipe right = previous page

            else {

                previousPage();

            }

        },
        { passive: true }
    );


    window.addEventListener(
        "pointercancel",
        function () {

            pointerActive = false;

            pointerStartedOnControl = false;

            activePointerId = null;

        },
        { passive: true }
    );

}


/* =========================================
   13. TRACKPAD NAVIGATION
========================================= */

let lastWheelNavigation = 0;

if (slider) {

    slider.addEventListener(
        "wheel",
        function (event) {

            if (isInteractiveElement(event.target)) {
                return;
            }

            const horizontalMovement =
                Math.abs(event.deltaX);

            const verticalMovement =
                Math.abs(event.deltaY);


            // Only use horizontal trackpad movement

            if (
                horizontalMovement <= verticalMovement ||
                horizontalMovement < 15
            ) {
                return;
            }

            event.preventDefault();

            const now = Date.now();

            if (now - lastWheelNavigation < 800) {
                return;
            }

            lastWheelNavigation = now;

            if (event.deltaX > 0) {

                nextPage();

            } else {

                previousPage();

            }

        },
        { passive: false }
    );

}


/* =========================================
   14. KEYBOARD NAVIGATION
========================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (isInteractiveElement(event.target)) {
            return;
        }

        if (event.key === "ArrowRight") {

            event.preventDefault();

            nextPage();

        }

        if (event.key === "ArrowLeft") {

            event.preventDefault();

            previousPage();

        }

    }
);


/* =========================================
   15. RSVP FORM
========================================= */

if (rsvpForm) {

    rsvpForm.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();

            const guestName =
                document.getElementById("guestName")
                    ?.value.trim() || "";

            const contactNumber =
                document.getElementById("contactNumber")
                    ?.value.trim() || "";

            const attendance =
                document.getElementById("attendance")
                    ?.value || "";

            const guestCount =
                document.getElementById("guestCount")
                    ?.value || "";

            const wishes =
                document.getElementById("wishes")
                    ?.value.trim() || "";


            const response = {

                name: guestName,

                contact: contactNumber,

                attendance: attendance,

                guests: guestCount,

                wishes: wishes

            };


            console.log(
                "RSVP Response:",
                response
            );


            if (rsvpConfirmation) {

                rsvpConfirmation.textContent =
                    `Thank you, ${guestName}! Your RSVP details have been entered.`;

                rsvpConfirmation.classList.add("show");

            }

            rsvpForm.reset();

        }
    );

}


/* =========================================
   16. VIDEO EVENTS
========================================= */

if (childhoodVideo) {

    childhoodVideo.addEventListener(
        "ended",
        function () {

            if (videoCaption) {

                videoCaption.textContent =
                    "And now, a beautiful new chapter begins...";

            }

        }
    );

}


/* =========================================
   17. INITIALIZE WEBSITE
========================================= */

function initializeWebsite() {

    currentPage = 0;

    navigationLocked = false;

    experienceStarted = false;

    document.body.classList.add(
        "experience-paused"
    );


    // Start at first page

    updateSlider();


    // Prepare childhood video

    if (childhoodVideo) {

        childhoodVideo.muted = true;

        childhoodVideo.loop = true;

        playChildhoodVideo();

    }


    // Load YouTube player in advance.
    // Music will wait for the visitor's play-button tap.

    loadYouTubeAPI();


    // Make sure opening overlay is visible

    if (soundStartOverlay) {

        soundStartOverlay.style.display = "flex";

        soundStartOverlay.style.opacity = "1";

        soundStartOverlay.style.visibility = "visible";

        soundStartOverlay.style.pointerEvents = "auto";

    }


    if (openingSwipeHint) {

        openingSwipeHint.classList.add("visible");

    }

}


if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeWebsite
    );

} else {

    initializeWebsite();

}


/* =========================================
   END OF SCRIPT
========================================= */
