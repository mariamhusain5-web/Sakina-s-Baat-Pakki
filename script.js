
/* =========================================
   SAKINA & ABBAS
   DAWAT-E-BAAT PAKKI
   COMPLETE WEBSITE SCRIPT
========================================= */


/* =========================================
   1. GET HTML ELEMENTS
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
   2. GENERAL SETTINGS
========================================= */

const totalPages = 3;

let currentPage = 0;

let invitationOpened = false;
let navigationLocked = false;

let isDraggingPage = false;
let pageDragStarted = false;

let startX = 0;
let startY = 0;
let dragDistance = 0;

let musicRequested = false;
let musicPlayer = null;
let musicReady = false;
let musicLoopTimer = null;


/* =========================================
   3. MUSIC SETTINGS
   ELVIS PRESLEY
   CAN'T HELP FALLING IN LOVE
========================================= */

const MUSIC_VIDEO_ID = "vGJTaP6anOU";

/*
   Repeat the section containing:
   "Falling in love with you"

   Approximate lyric timing:
   Start: 27.73 seconds
   End:   36.56 seconds

   These values are seconds.
*/

const MUSIC_LOOP_START = 27.73;
const MUSIC_LOOP_END = 36.56;


/* =========================================
   4. YOUTUBE IFRAME API
========================================= */

function loadYouTubeAPI() {

    if (window.YT && window.YT.Player) {
        createMusicPlayer();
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


/* =========================================
   5. CREATE MUSIC PLAYER
========================================= */

window.onYouTubeIframeAPIReady = function () {

    createMusicPlayer();

};


function createMusicPlayer() {

    if (!window.YT || !window.YT.Player) {
        return;
    }

    if (musicPlayer) {
        return;
    }

    musicPlayer = new YT.Player("youtube-player", {

        height: "200",
        width: "200",

        videoId: MUSIC_VIDEO_ID,

        playerVars: {

            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            playsinline: 1,
            rel: 0,
            modestbranding: 1

        },

        events: {

            onReady: function () {

                musicReady = true;

                if (musicRequested) {
                    startMusic();
                }

            },

            onStateChange: function (event) {

                if (event.data === YT.PlayerState.PLAYING) {
                    startMusicLoopChecker();
                }

                if (event.data === YT.PlayerState.ENDED) {
                    startMusic();
                }

            },

            onError: function (event) {

                console.error(
                    "YouTube music player error:",
                    event.data
                );

            }

        }

    });

}


/* =========================================
   6. START MUSIC
========================================= */

function startMusic() {

    musicRequested = true;

    if (!musicReady || !musicPlayer) {
        return;
    }

    try {

        musicPlayer.seekTo(MUSIC_LOOP_START, true);

        musicPlayer.playVideo();

    } catch (error) {

        console.error("Music could not start:", error);

    }

}


/* =========================================
   7. REPEAT ONLY THE SELECTED MUSIC SECTION
========================================= */

function startMusicLoopChecker() {

    if (musicLoopTimer) {
        return;
    }

    musicLoopTimer = setInterval(function () {

        if (!musicPlayer || !musicReady) {
            return;
        }

        try {

            const currentTime = musicPlayer.getCurrentTime();

            const playerState = musicPlayer.getPlayerState();

            if (
                playerState === YT.PlayerState.PLAYING &&
                currentTime >= MUSIC_LOOP_END
            ) {

                musicPlayer.seekTo(MUSIC_LOOP_START, true);

                musicPlayer.playVideo();

            }

        } catch (error) {

            console.error("Music loop error:", error);

        }

    }, 100);

}


/* =========================================
   8. LOAD MUSIC API WHEN WEBSITE LOADS
========================================= */

loadYouTubeAPI();


/* =========================================
   9. OPEN INVITATION
========================================= */

function openInvitation() {

    if (invitationOpened) {
        return;
    }

    invitationOpened = true;

    invitationGate.classList.add("opened");

    if (ropeInstruction) {
        ropeInstruction.textContent = "YOUR INVITATION IS OPEN";
    }

    if (openingSwipeHint) {
        openingSwipeHint.textContent = "SWIPE LEFT TO CONTINUE";
    }

    /*
       Start music after the user pulls the rope.
    */

    musicRequested = true;

    startMusic();

    /*
       Give the card time to rise before
       playing the childhood video.
    */

    setTimeout(function () {

        playChildhoodVideo();

    }, 900);

}


/* =========================================
   10. PLAY CHILDHOOD VIDEO
========================================= */

function playChildhoodVideo() {

    if (!childhoodVideo) {
        return;
    }

    childhoodVideo.currentTime = 0;

    childhoodVideo.muted = false;

    const playPromise = childhoodVideo.play();

    if (playPromise !== undefined) {

        playPromise.then(function () {

            if (videoCaption) {
                videoCaption.textContent =
                    "Beautiful memories, forever cherished";
            }

        }).catch(function (error) {

            console.warn(
                "Video autoplay was prevented. Use the video play button.",
                error
            );

            if (videoCaption) {
                videoCaption.textContent =
                    "Press play to watch the memories";
            }

        });

    }

}


/* =========================================
   11. VIDEO ENDS
   STAY ON THE OPENING PAGE
========================================= */

if (childhoodVideo) {

    childhoodVideo.addEventListener("ended", function () {

        if (videoCaption) {

            videoCaption.textContent =
                "A lifetime of beautiful memories";

        }

        /*
           Do not automatically navigate
           to the next invitation page.
        */

    });

}


/* =========================================
   12. ROPE PULL INTERACTION
========================================= */

let ropePointerActive = false;

let ropeStartY = 0;
let ropePullDistance = 0;

const ROPE_OPEN_DISTANCE = 75;
const ROPE_MAX_DISTANCE = 150;


function beginRopePull(event) {

    if (invitationOpened) {
        return;
    }

    event.preventDefault();
    event.stopPropagation();

    ropePointerActive = true;

    ropeStartY = event.clientY;
    ropePullDistance = 0;

    if (pullRope.setPointerCapture) {

        pullRope.setPointerCapture(event.pointerId);

    }

}


function moveRope(event) {

    if (!ropePointerActive || invitationOpened) {
        return;
    }

    event.preventDefault();

    const currentY = event.clientY;

    ropePullDistance = Math.max(
        0,
        Math.min(
            currentY - ropeStartY,
            ROPE_MAX_DISTANCE
        )
    );

    if (ropeLine) {

        ropeLine.style.height =
            (65 + ropePullDistance) + "px";

    }

    if (pullRope) {

        pullRope.style.transform =
            `translateY(${ropePullDistance}px)`;

    }

    if (ropeInstruction) {

        if (ropePullDistance > 25) {

            ropeInstruction.textContent =
                "KEEP PULLING DOWN...";

        } else {

            ropeInstruction.textContent =
                "PULL TO OPEN YOUR INVITATION";

        }

    }

    if (ropePullDistance >= ROPE_OPEN_DISTANCE) {

        finishRopePull();

    }

}


function finishRopePull() {

    if (!ropePointerActive || invitationOpened) {
        return;
    }

    ropePointerActive = false;

    resetRopePosition();

    openInvitation();

}


function endRopePull() {

    if (!ropePointerActive) {
        return;
    }

    ropePointerActive = false;

    resetRopePosition();

}


function resetRopePosition() {

    if (ropeLine) {

        ropeLine.style.height = "";

    }

    if (pullRope) {

        pullRope.style.transform = "";

    }

}


if (pullRope) {

    pullRope.addEventListener(
        "pointerdown",
        beginRopePull
    );

    pullRope.addEventListener(
        "pointermove",
        moveRope
    );

    pullRope.addEventListener(
        "pointerup",
        endRopePull
    );

    pullRope.addEventListener(
        "pointercancel",
        endRopePull
    );

}


/* =========================================
   13. CLICK TO OPEN AS AN ALTERNATIVE
========================================= */

if (pullRope) {

    pullRope.addEventListener("click", function () {

        if (!invitationOpened) {

            openInvitation();

        }

    });

}


/* =========================================
   14. HORIZONTAL PAGE NAVIGATION
========================================= */

function goToPage(pageNumber) {

    if (navigationLocked) {
        return;
    }

    const newPage = Math.max(
        0,
        Math.min(pageNumber, totalPages - 1)
    );

    if (newPage === currentPage) {
        return;
    }

    currentPage = newPage;

    navigationLocked = true;

    slides.style.transform =
        `translateX(-${currentPage * 33.333333}%)`;

    setTimeout(function () {

        navigationLocked = false;

    }, 900);

}


/* =========================================
   15. NEXT AND PREVIOUS PAGE
========================================= */

function nextPage() {

    goToPage(currentPage + 1);

}


function previousPage() {

    goToPage(currentPage - 1);

}


/* =========================================
   16. MOUSE AND TOUCH DRAGGING
========================================= */

if (slider) {

    slider.addEventListener("pointerdown", function (event) {

        /*
           Do not start page dragging
           when pulling the rope or using controls.
        */

        if (
            event.target.closest("#pullRope") ||
            event.target.closest("#ropeArea") ||
            event.target.closest("video") ||
            event.target.closest("a") ||
            event.target.closest("button") ||
            event.target.closest("input") ||
            event.target.closest("select") ||
            event.target.closest("textarea") ||
            event.target.closest("form")
        ) {
            return;
        }

        if (navigationLocked) {
            return;
        }

        isDraggingPage = true;
        pageDragStarted = false;

        startX = event.clientX;
        startY = event.clientY;

        dragDistance = 0;

        slider.classList.add("dragging");

    });


    slider.addEventListener("pointermove", function (event) {

        if (!isDraggingPage) {
            return;
        }

        const deltaX = event.clientX - startX;
        const deltaY = event.clientY - startY;

        if (
            Math.abs(deltaX) > 12 &&
            Math.abs(deltaX) > Math.abs(deltaY) * 1.2
        ) {

            pageDragStarted = true;

            dragDistance = deltaX;

            if (event.pointerType === "mouse") {
                event.preventDefault();
            }

        }

    });


    function finishPageDrag() {

        if (!isDraggingPage) {
            return;
        }

        isDraggingPage = false;

        slider.classList.remove("dragging");

        if (!pageDragStarted) {
            return;
        }

        const threshold = 65;

        if (dragDistance < -threshold) {

            nextPage();

        } else if (dragDistance > threshold) {

            previousPage();

        }

    }


    slider.addEventListener(
        "pointerup",
        finishPageDrag
    );

    slider.addEventListener(
        "pointercancel",
        finishPageDrag
    );

}


/* =========================================
   17. TRACKPAD HORIZONTAL SCROLLING
========================================= */

if (slider) {

    slider.addEventListener("wheel", function (event) {

        if (
            Math.abs(event.deltaX) <= Math.abs(event.deltaY)
        ) {
            return;
        }

        if (navigationLocked) {
            return;
        }

        event.preventDefault();

        if (event.deltaX > 35) {

            nextPage();

        } else if (event.deltaX < -35) {

            previousPage();

        }

    }, { passive: false });

}


/* =========================================
   18. KEYBOARD NAVIGATION
========================================= */

document.addEventListener("keydown", function (event) {

    if (
        event.target.matches("input, textarea, select")
    ) {
        return;
    }

    if (event.key === "ArrowRight") {

        nextPage();

    }

    if (event.key === "ArrowLeft") {

        previousPage();

    }

});


/* =========================================
   19. RSVP FORM
========================================= */

if (rsvpForm) {

    rsvpForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const guestName =
            document.getElementById("guestName").value.trim();

        const attendance =
            document.getElementById("attendance").value;

        const guestCount =
            document.getElementById("guestCount").value;

        const guestMessage =
            document.getElementById("guestMessage").value.trim();


        const response = {

            name: guestName,

            attendance: attendance,

            guests: guestCount,

            message: guestMessage,

            submittedAt: new Date().toISOString()

        };


        console.log("RSVP RESPONSE:", response);


        if (rsvpConfirmation) {

            rsvpConfirmation.style.display = "block";

            if (attendance === "Yes") {

                rsvpConfirmation.textContent =
                    "Thank you, " + guestName +
                    "! We look forward to celebrating with you.";

            } else {

                rsvpConfirmation.textContent =
                    "Thank you for letting us know, " +
                    guestName + ". You will be missed.";

            }

        }

        rsvpForm.reset();

    });

}


/* =========================================
   20. INITIAL WEBSITE POSITION
========================================= */

function initializeWebsite() {

    currentPage = 0;

    if (slides) {

        slides.style.transform = "translateX(0)";

    }

    if (invitationGate) {

        invitationGate.classList.remove("opened");

    }

    if (childhoodVideo) {

        childhoodVideo.pause();

        childhoodVideo.currentTime = 0;

    }

}


/* =========================================
   21. START WEBSITE
========================================= */

document.addEventListener("DOMContentLoaded", function () {

    initializeWebsite();

});

