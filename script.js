
/* =========================================
   SAKINA & ABBAS
   DAWAT-E-BAAT PAKKI
   COMPLETE WEBSITE SCRIPT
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
   2. WEBSITE SETTINGS
========================================= */

const totalPages = 3;

let currentPage = 0;
let invitationOpened = false;
let navigationLocked = false;

let isPullingRope = false;
let ropeStartY = 0;
let ropeCurrentY = 0;

let touchStartX = 0;
let touchStartY = 0;
let touchCurrentX = 0;
let touchCurrentY = 0;
let horizontalGesture = false;

let mouseStartX = 0;
let mouseStartY = 0;
let isMouseDragging = false;

const SWIPE_THRESHOLD = 45;
const ROPE_PULL_THRESHOLD = 75;


/* =========================================
   3. YOUTUBE MUSIC SETTINGS
========================================= */

const YOUTUBE_VIDEO_ID = "vGJTaP6anOU";

let youtubePlayer = null;
let youtubeReady = false;
let musicRequested = false;
let musicLoopTimer = null;

/*
   These are estimated timestamps, not verified
   against the exact lyric in your video.

   Adjust them if the wrong part of the song repeats.
*/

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

    const tag = document.createElement("script");

    tag.id = "youtube-api-script";
    tag.src = "https://www.youtube.com/iframe_api";

    const firstScript = document.getElementsByTagName("script")[0];

    firstScript.parentNode.insertBefore(tag, firstScript);
}


/* =========================================
   5. CREATE YOUTUBE PLAYER
========================================= */

window.onYouTubeIframeAPIReady = function () {
    createYouTubePlayer();
};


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
            playlist: YOUTUBE_VIDEO_ID,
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
   6. START BACKGROUND MUSIC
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

        console.log("Music could not start:", error);

    }

}


/* =========================================
   7. REPEAT SELECTED MUSIC SECTION
========================================= */

function checkMusicLoop() {

    if (!youtubeReady || !youtubePlayer || !musicRequested) {
        return;
    }

    try {

        const playerState = youtubePlayer.getPlayerState();

        if (playerState !== YT.PlayerState.PLAYING) {
            return;
        }

        const currentTime = youtubePlayer.getCurrentTime();

        if (currentTime >= MUSIC_LOOP_END) {

            youtubePlayer.seekTo(MUSIC_LOOP_START, true);
            youtubePlayer.playVideo();

        }

    } catch (error) {

        console.log("Music loop check:", error);

    }

}


/* =========================================
   8. PLAY CHILDHOOD VIDEO
========================================= */

function playChildhoodVideo() {

    if (!childhoodVideo) {
        return;
    }

    childhoodVideo.currentTime = 0;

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
   9. OPEN THE INVITATION
========================================= */

function openInvitation() {

    if (invitationOpened) {
        return;
    }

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
        ropeInstruction.textContent = "With love, Sakina & Abbas";
    }

    if (openingSwipeHint) {
        openingSwipeHint.classList.add("visible");
    }

    if (memoryCard) {
        memoryCard.classList.add("visible");
    }

    // Start music after the user's rope-pull interaction.
    musicRequested = true;
    startBackgroundMusic();

    // Play the childhood video after the card rises.
    setTimeout(function () {
        playChildhoodVideo();
    }, 900);

}


/* =========================================
   10. ROPE PULL INTERACTION
========================================= */

function startRopePull(event) {

    if (invitationOpened) {
        return;
    }

    isPullingRope = true;

    if (event.type === "pointerdown") {
        ropeStartY = event.clientY;
    } else {
        ropeStartY = event.touches[0].clientY;
    }

    ropeCurrentY = ropeStartY;

}


function moveRopePull(event) {

    if (!isPullingRope || invitationOpened) {
        return;
    }

    let currentY;

    if (event.type === "pointermove") {
        currentY = event.clientY;
    } else {
        currentY = event.touches[0].clientY;
    }

    ropeCurrentY = currentY;

    const distance = Math.max(0, currentY - ropeStartY);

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

    if (!isPullingRope) {
        return;
    }

    isPullingRope = false;

    const distance = ropeCurrentY - ropeStartY;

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

    if (navigationLocked) {
        return;
    }

    const newPage = Math.max(
        0,
        Math.min(totalPages - 1, pageNumber)
    );

    if (newPage === currentPage) {
        return;
    }

    currentPage = newPage;

    if (slides) {

        slides.style.transform =
            `translateX(-${currentPage * 33.333333}%)`;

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
   13. IGNORE SWIPES ON INTERACTIVE ELEMENTS
========================================= */

function isInteractiveElement(target) {

    if (!target) {
        return false;
    }

    return Boolean(
        target.closest(
            "a, button, input, textarea, select, video, form, label"
        )
    );

}


/* =========================================
   14. MOBILE TOUCH NAVIGATION
========================================= */

if (slider) {

    slider.addEventListener("touchstart", function (event) {

        if (event.touches.length !== 1) {
            horizontalGesture = false;
            return;
        }

        if (isInteractiveElement(event.target)) {
            horizontalGesture = false;
            return;
        }

        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;

        touchCurrentX = touchStartX;
        touchCurrentY = touchStartY;

        horizontalGesture = false;

    }, { passive: true });


    slider.addEventListener("touchmove", function (event) {

        if (event.touches.length !== 1) {
            return;
        }

        touchCurrentX = event.touches[0].clientX;
        touchCurrentY = event.touches[0].clientY;

        const deltaX = touchCurrentX - touchStartX;
        const deltaY = touchCurrentY - touchStartY;

        // Detect a horizontal swipe without blocking vertical scrolling.
        if (
            Math.abs(deltaX) > 10 &&
            Math.abs(deltaX) > Math.abs(deltaY) * 1.2
        ) {

            horizontalGesture = true;

            if (event.cancelable) {
                event.preventDefault();
            }

        }

    }, { passive: false });


    slider.addEventListener("touchend", function () {

        if (!horizontalGesture) {
            return;
        }

        const deltaX = touchCurrentX - touchStartX;

        if (Math.abs(deltaX) >= SWIPE_THRESHOLD) {

            if (deltaX < 0) {
                nextPage();
            } else {
                previousPage();
            }

        }

        horizontalGesture = false;

    }, { passive: true });


    slider.addEventListener("touchcancel", function () {

        horizontalGesture = false;

    }, { passive: true });

}


/* =========================================
   15. LAPTOP MOUSE DRAG NAVIGATION
========================================= */

if (slider) {

    slider.addEventListener("mousedown", function (event) {

        if (event.button !== 0) {
            return;
        }

        if (isInteractiveElement(event.target)) {
            return;
        }

        mouseStartX = event.clientX;
        mouseStartY = event.clientY;

        isMouseDragging = true;

    });


    window.addEventListener("mouseup", function (event) {

        if (!isMouseDragging) {
            return;
        }

        const deltaX = event.clientX - mouseStartX;
        const deltaY = event.clientY - mouseStartY;

        isMouseDragging = false;

        if (
            Math.abs(deltaX) >= SWIPE_THRESHOLD &&
            Math.abs(deltaX) > Math.abs(deltaY)
        ) {

            if (deltaX < 0) {
                nextPage();
            } else {
                previousPage();
            }

        }

    });

}


/* =========================================
   16. TRACKPAD HORIZONTAL SCROLL
========================================= */

if (slider) {

    slider.addEventListener("wheel", function (event) {

        if (isInteractiveElement(event.target)) {
            return;
        }

        const horizontalAmount = event.deltaX;
        const verticalAmount = event.deltaY;

        if (
            Math.abs(horizontalAmount) > Math.abs(verticalAmount) &&
            Math.abs(horizontalAmount) > 10
        ) {

            event.preventDefault();

            if (horizontalAmount > 0) {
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


        const rsvpDetails = {

            name: guestName,
            attendance: attendance,
            guests: guestCount,
            message: guestMessage

        };


        console.log("RSVP Response:", rsvpDetails);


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

        // Do not navigate automatically.
        // The opening page stays visible.

    });

}


/* =========================================
   20. INITIALIZE WEBSITE
========================================= */

function initializeWebsite() {

    currentPage = 0;
    invitationOpened = false;
    navigationLocked = false;

    if (slides) {
        slides.style.transform = "translateX(0%)";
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
        ropeInstruction.textContent = "Pull the rope to open your invitation";
    }

    if (videoCaption) {
        videoCaption.textContent =
            "A little journey through childhood memories...";
    }

    if (childhoodVideo) {
        childhoodVideo.pause();
        childhoodVideo.currentTime = 0;
    }

    resetRope();

    loadYouTubeAPI();

}


document.addEventListener("DOMContentLoaded", initializeWebsite);
