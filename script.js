
/* =========================================
   SAKINA & ABBAS
   DAWAT-E-BAAT PAKKI
   UPDATED JAVASCRIPT
   VIDEO REVEAL - NO ROPE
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

const videoCaption =
    document.getElementById("videoCaption");

const rsvpForm =
    document.getElementById("rsvpForm");

const rsvpConfirmation =
    document.getElementById("rsvpConfirmation");


/* =========================================
   2. SETTINGS
========================================= */

const totalPages = 3;

let currentPage = 0;
let navigationLocked = false;

const SWIPE_THRESHOLD = 45;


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
   4. LOAD YOUTUBE API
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
    script.src = "https://www.youtube.com/iframe_api";

    document.head.appendChild(script);
}

window.onYouTubeIframeAPIReady = function () {
    createYouTubePlayer();
};


/* =========================================
   5. CREATE YOUTUBE PLAYER
========================================= */

function createYouTubePlayer() {

    if (youtubePlayer || !window.YT || !window.YT.Player) {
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
            rel: 0
        },

        events: {

            onReady: function () {

                youtubeReady = true;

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

            }

        }

    });

}


/* =========================================
   6. START MUSIC
========================================= */

function startBackgroundMusic() {

    musicRequested = true;

    if (!youtubeReady || !youtubePlayer) {
        return;
    }

    try {

        youtubePlayer.unMute();
        youtubePlayer.setVolume(70);
        youtubePlayer.playVideo();

        if (!musicLoopTimer) {
            musicLoopTimer = setInterval(checkMusicLoop, 100);
        }

    } catch (error) {

        console.log("Music error:", error);

    }

}


/* =========================================
   7. MUSIC LOOP
========================================= */

function checkMusicLoop() {

    if (!youtubeReady || !youtubePlayer || !musicRequested) {
        return;
    }

    try {

        if (
            youtubePlayer.getPlayerState() !==
            YT.PlayerState.PLAYING
        ) {
            return;
        }

        const currentTime = youtubePlayer.getCurrentTime();

        if (currentTime >= MUSIC_LOOP_END) {

            youtubePlayer.seekTo(MUSIC_LOOP_START, true);
            youtubePlayer.playVideo();

        }

    } catch (error) {

        console.log("Music loop error:", error);

    }

}


/* =========================================
   8. CHILDHOOD VIDEO
========================================= */

function playChildhoodVideo() {

    if (!childhoodVideo) return;

    childhoodVideo.muted = true;

    const playPromise = childhoodVideo.play();

    if (playPromise !== undefined) {

        playPromise
            .then(function () {

                if (videoCaption) {
                    videoCaption.textContent =
                        "A little journey through childhood memories...";
                }

            })
            .catch(function () {

                if (videoCaption) {
                    videoCaption.textContent =
                        "Press play to watch the childhood memories.";
                }

            });

    }

}


/* =========================================
   9. PAGE NAVIGATION
========================================= */

function goToPage(pageNumber) {

    if (navigationLocked) return;

    const newPage = Math.max(
        0,
        Math.min(totalPages - 1, pageNumber)
    );

    if (newPage === currentPage) return;

    currentPage = newPage;

    if (slides) {

        slides.style.transform =
            `translate3d(-${currentPage * (100 / totalPages)}%, 0, 0)`;

    }

    navigationLocked = true;

    setTimeout(function () {
        navigationLocked = false;
    }, 750);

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
   10. INTERACTIVE ELEMENT CHECK
========================================= */

function isInteractiveElement(target) {

    if (!target || !target.closest) return false;

    return Boolean(
        target.closest(
            "a, button, input, textarea, select, video, form, label"
        )
    );

}


/* =========================================
   11. MOBILE SWIPE NAVIGATION
========================================= */

let touchStartX = 0;
let touchStartY = 0;
let touchEndX = 0;
let touchEndY = 0;

let touchStartedOnControl = false;

if (slider) {

    slider.addEventListener("touchstart", function (event) {

        if (event.touches.length !== 1) return;

        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;

        touchEndX = touchStartX;
        touchEndY = touchStartY;

        touchStartedOnControl =
            isInteractiveElement(event.target);

    }, { passive: true });


    slider.addEventListener("touchmove", function (event) {

        if (event.touches.length !== 1) return;

        touchEndX = event.touches[0].clientX;
        touchEndY = event.touches[0].clientY;

    }, { passive: true });


    slider.addEventListener("touchend", function () {

        if (touchStartedOnControl) {
            touchStartedOnControl = false;
            return;
        }

        const differenceX = touchEndX - touchStartX;
        const differenceY = touchEndY - touchStartY;

        if (Math.abs(differenceX) < SWIPE_THRESHOLD) return;

        if (Math.abs(differenceX) <= Math.abs(differenceY)) return;

        if (differenceX < 0) {
            nextPage();
        } else {
            previousPage();
        }

    }, { passive: true });


    slider.addEventListener("touchcancel", function () {
        touchStartedOnControl = false;
    }, { passive: true });

}


/* =========================================
   12. LAPTOP MOUSE DRAG
========================================= */

let mouseStartX = 0;
let mouseStartY = 0;
let isMouseDragging = false;

if (slider) {

    slider.addEventListener("mousedown", function (event) {

        if (event.button !== 0) return;

        if (isInteractiveElement(event.target)) return;

        mouseStartX = event.clientX;
        mouseStartY = event.clientY;

        isMouseDragging = true;

    });


    window.addEventListener("mouseup", function (event) {

        if (!isMouseDragging) return;

        const differenceX = event.clientX - mouseStartX;
        const differenceY = event.clientY - mouseStartY;

        isMouseDragging = false;

        if (Math.abs(differenceX) < SWIPE_THRESHOLD) return;

        if (Math.abs(differenceX) <= Math.abs(differenceY)) return;

        if (differenceX < 0) {
            nextPage();
        } else {
            previousPage();
        }

    });

}


/* =========================================
   13. TRACKPAD NAVIGATION
========================================= */

if (slider) {

    slider.addEventListener("wheel", function (event) {

        if (isInteractiveElement(event.target)) return;

        if (
            Math.abs(event.deltaX) > Math.abs(event.deltaY) &&
            Math.abs(event.deltaX) > 10
        ) {

            event.preventDefault();

            if (event.deltaX > 0) {
                nextPage();
            } else {
                previousPage();
            }

        }

    }, { passive: false });

}


/* =========================================
   14. KEYBOARD NAVIGATION
========================================= */

document.addEventListener("keydown", function (event) {

    if (isInteractiveElement(event.target)) return;

    if (event.key === "ArrowRight") {

        event.preventDefault();
        nextPage();

    }

    if (event.key === "ArrowLeft") {

        event.preventDefault();
        previousPage();

    }

});


/* =========================================
   15. RSVP FORM
========================================= */

if (rsvpForm) {

    rsvpForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const guestName =
            document.getElementById("guestName")?.value.trim() || "";

        const attendance =
            document.getElementById("attendance")?.value || "";

        const guestCount =
            document.getElementById("guestCount")?.value || "";

        const guestMessage =
            document.getElementById("guestMessage")?.value.trim() || "";

        const response = {
            name: guestName,
            attendance: attendance,
            guests: guestCount,
            message: guestMessage
        };

        console.log("RSVP Response:", response);

        if (rsvpConfirmation) {

            rsvpConfirmation.textContent =
                `Thank you, ${guestName}! Your response has been received.`;

            rsvpConfirmation.classList.add("show");

        }

        rsvpForm.reset();

    });

}


/* =========================================
   16. VIDEO ENDED
========================================= */

if (childhoodVideo) {

    childhoodVideo.addEventListener("ended", function () {

        if (videoCaption) {

            videoCaption.textContent =
                "And now, a beautiful new chapter begins...";

        }

    });

}


/* =========================================
   17. INITIALIZE WEBSITE
========================================= */

function initializeWebsite() {

    currentPage = 0;
    navigationLocked = false;

    if (slides) {
        slides.style.transform = "translate3d(0, 0, 0)";
    }

    if (childhoodVideo) {

        childhoodVideo.muted = true;
        childhoodVideo.loop = true;

        playChildhoodVideo();

    }

    loadYouTubeAPI();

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
