
/* =========================================
   SAKINA & ABBAS
   DAWAT-E-BAAT PAKKI
   COMPLETE JAVASCRIPT
========================================= */


/* =========================================
   1. ELEMENTS
========================================= */

const slider = document.getElementById("slider");
const slides = document.getElementById("slides");

const invitationGate = document.getElementById("invitationGate");
const envelope = document.getElementById("envelope");

const ropeArea = document.getElementById("ropeArea");
const ropeLine = document.getElementById("ropeLine");
const pullRope = document.getElementById("pullRope");
const ropeInstruction = document.getElementById("ropeInstruction");

const openingSwipeHint = document.getElementById("openingSwipeHint");

const memoryCard = document.getElementById("memoryCard");
const childhoodVideo = document.getElementById("childhoodVideo");
const videoCaption = document.getElementById("videoCaption");

const rsvpForm = document.getElementById("rsvpForm");
const rsvpConfirmation = document.getElementById("rsvpConfirmation");


/* =========================================
   2. SETTINGS
========================================= */

const totalPages = 3;

let currentPage = 0;
let invitationOpened = false;
let navigationLocked = false;

const SWIPE_THRESHOLD = 45;
const ROPE_PULL_THRESHOLD = 75;


/* =========================================
   3. MUSIC SETTINGS
========================================= */

const YOUTUBE_VIDEO_ID = "vGJTaP6anOU";

let youtubePlayer = null;
let youtubeReady = false;
let musicRequested = false;
let musicLoopTimer = null;

// Estimated lyric loop timestamps.
// These have not been independently verified.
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

    const firstScript = document.getElementsByTagName("script")[0];

    firstScript.parentNode.insertBefore(script, firstScript);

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

    childhoodVideo.currentTime = 0;

    childhoodVideo.play()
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


/* =========================================
   9. OPEN INVITATION
========================================= */

function openInvitation() {

    if (invitationOpened) return;

    invitationOpened = true;

    if (invitationGate) {
        invitationGate.classList.add("opened");
    }

    if (envelope) {
        envelope.classList.add("opened");
    }

    if (ropeArea) {
        ropeArea.classList.add("opened");
    }

    if (ropeInstruction) {
        ropeInstruction.textContent =
            "With love, Sakina & Abbas";
    }

    if (memoryCard) {
        memoryCard.classList.add("visible");
    }

    if (openingSwipeHint) {
        openingSwipeHint.classList.add("visible");
    }

    musicRequested = true;
    startBackgroundMusic();

    setTimeout(function () {
        playChildhoodVideo();
    }, 900);

}


/* =========================================
   10. ROPE PULL
========================================= */

let isPullingRope = false;
let ropeStartY = 0;
let ropeCurrentY = 0;


function startRopePull(event) {

    if (invitationOpened) return;

    isPullingRope = true;

    ropeStartY = event.clientY;
    ropeCurrentY = event.clientY;

}


function moveRopePull(event) {

    if (!isPullingRope || invitationOpened) return;

    ropeCurrentY = event.clientY;

    const distance = Math.max(
        0,
        ropeCurrentY - ropeStartY
    );

    if (ropeLine) {
        ropeLine.style.height = (65 + distance) + "px";
    }

    if (distance >= ROPE_PULL_THRESHOLD) {

        isPullingRope = false;

        resetRope();

        openInvitation();

    }

}


function endRopePull() {

    if (!isPullingRope) return;

    const distance = ropeCurrentY - ropeStartY;

    isPullingRope = false;

    resetRope();

    if (distance >= ROPE_PULL_THRESHOLD) {
        openInvitation();
    }

}


function resetRope() {

    if (ropeLine) {
        ropeLine.style.height = "";
    }

}


/* =========================================
   11. ROPE EVENT LISTENERS
========================================= */

if (pullRope) {

    pullRope.addEventListener("pointerdown", function (event) {

        if (invitationOpened) return;

        event.preventDefault();

        startRopePull(event);

        if (pullRope.setPointerCapture) {
            pullRope.setPointerCapture(event.pointerId);
        }

    });

    pullRope.addEventListener("pointermove", moveRopePull);

    pullRope.addEventListener("pointerup", endRopePull);

    pullRope.addEventListener("pointercancel", endRopePull);

    pullRope.addEventListener("click", function () {

        if (!invitationOpened) {
            openInvitation();
        }

    });

}


/* =========================================
   12. PAGE NAVIGATION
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
            `translate3d(-${currentPage * 33.333333}%, 0, 0)`;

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
   13. INTERACTIVE ELEMENT CHECK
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
   14. MOBILE SWIPE NAVIGATION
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

        if (touchStartedOnControl) return;

        const differenceX = touchEndX - touchStartX;
        const differenceY = touchEndY - touchStartY;

        // Only respond to a clear horizontal swipe.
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
   15. LAPTOP MOUSE DRAG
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
   16. TRACKPAD NAVIGATION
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
   17. KEYBOARD NAVIGATION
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
   18. RSVP FORM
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
   19. VIDEO ENDED
========================================= */

if (childhoodVideo) {

    childhoodVideo.addEventListener("ended", function () {

        if (videoCaption) {

            videoCaption.textContent =
                "And now, a beautiful new chapter begins...";

        }

        // Stay on the opening page.
        // No automatic page navigation.

    });

}


/* =========================================
   20. INITIALIZE
========================================= */

function initializeWebsite() {

    currentPage = 0;
    invitationOpened = false;
    navigationLocked = false;

    if (slides) {
        slides.style.transform = "translate3d(0, 0, 0)";
    }

    if (invitationGate) {
        invitationGate.classList.remove("opened");
    }

    if (envelope) {
        envelope.classList.remove("opened");
    }

    if (ropeArea) {
        ropeArea.classList.remove("opened");
    }

    if (memoryCard) {
        memoryCard.classList.remove("visible");
    }

    if (openingSwipeHint) {
        openingSwipeHint.classList.remove("visible");
    }

    if (ropeInstruction) {
        ropeInstruction.textContent =
            "Pull the rope to open your invitation";
    }

    if (childhoodVideo) {
        childhoodVideo.pause();
        childhoodVideo.currentTime = 0;
    }

    resetRope();

    loadYouTubeAPI();

}


if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", initializeWebsite);

} else {

    initializeWebsite();

}
