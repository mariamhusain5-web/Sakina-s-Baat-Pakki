
/* =========================================
   SAKINA & ABBAS
   DAWAT-E-BAAT PAKKI
   HORIZONTAL THREE-SCREEN WEBSITE
========================================= */


/* =========================================
   1. ELEMENTS
========================================= */

const slides = document.getElementById("slides");
const slider = document.getElementById("slider");

const invitationGate = document.getElementById("invitationGate");
const openingContent = document.querySelector(".opening-content");

const pullRope = document.getElementById("pullRope");
const ropeLine = document.getElementById("ropeLine");
const ropeInstruction = document.getElementById("ropeInstruction");

const childhoodVideo = document.getElementById("childhoodVideo");
const videoCaption = document.getElementById("videoCaption");

const openingSwipeHint = document.getElementById("openingSwipeHint");

const rsvpForm = document.getElementById("rsvpForm");
const rsvpConfirmation = document.getElementById("rsvpConfirmation");


/* =========================================
   2. SLIDER SETTINGS
========================================= */

const totalPages = 3;

let currentPage = 0;
let isDragging = false;
let startX = 0;
let dragDistance = 0;

let navigationLocked = false;
let wheelLocked = false;

const DRAG_THRESHOLD = 65;
const LOCK_DURATION = 950;


/* =========================================
   3. NAVIGATION
========================================= */

function goToPage(page) {

    if (page < 0 || page >= totalPages) {
        return;
    }

    if (navigationLocked || page === currentPage) {
        return;
    }

    currentPage = page;

    slides.style.transform =
        `translateX(-${currentPage * (100 / totalPages)}%)`;

    navigationLocked = true;

    setTimeout(() => {
        navigationLocked = false;
    }, LOCK_DURATION);
}


function nextPage() {
    goToPage(currentPage + 1);
}


function previousPage() {
    goToPage(currentPage - 1);
}


/* =========================================
   4. MOUSE AND TOUCH DRAG NAVIGATION
========================================= */

slider.addEventListener("pointerdown", (event) => {

    // Do not start page navigation when interacting
    // with buttons, forms, links or the video.

    if (
        event.target.closest("button, input, select, textarea, a, video, label")
    ) {
        return;
    }

    if (event.pointerType === "mouse" && event.button !== 0) {
        return;
    }

    isDragging = true;
    startX = event.clientX;
    dragDistance = 0;

    slider.classList.add("dragging");
});


slider.addEventListener("pointermove", (event) => {

    if (!isDragging) {
        return;
    }

    dragDistance = event.clientX - startX;
});


function endSliderDrag() {

    if (!isDragging) {
        return;
    }

    isDragging = false;
    slider.classList.remove("dragging");

    if (Math.abs(dragDistance) > DRAG_THRESHOLD) {

        // Drag right = next screen
        if (dragDistance > 0) {
            nextPage();
        }

        // Drag left = previous screen
        else {
            previousPage();
        }
    }

    dragDistance = 0;
}


slider.addEventListener("pointerup", endSliderDrag);
slider.addEventListener("pointercancel", endSliderDrag);
slider.addEventListener("lostpointercapture", endSliderDrag);


/* =========================================
   5. TRACKPAD HORIZONTAL SCROLL
========================================= */

slider.addEventListener("wheel", (event) => {

    if (Math.abs(event.deltaX) < Math.abs(event.deltaY)) {
        return;
    }

    event.preventDefault();

    if (wheelLocked || navigationLocked) {
        return;
    }

    if (event.deltaX > 0) {
        nextPage();
    } else if (event.deltaX < 0) {
        previousPage();
    }

    wheelLocked = true;

    setTimeout(() => {
        wheelLocked = false;
    }, LOCK_DURATION);

}, { passive: false });


/* =========================================
   6. KEYBOARD NAVIGATION
========================================= */

document.addEventListener("keydown", (event) => {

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
   7. ROPE PULL
========================================= */

let ropeDragging = false;
let ropeStartY = 0;
let ropePullDistance = 0;

let invitationOpened = false;


pullRope.addEventListener("pointerdown", (event) => {

    if (invitationOpened) {
        return;
    }

    ropeDragging = true;
    ropeStartY = event.clientY;
    ropePullDistance = 0;

    pullRope.setPointerCapture(event.pointerId);
});


pullRope.addEventListener("pointermove", (event) => {

    if (!ropeDragging || invitationOpened) {
        return;
    }

    ropePullDistance = Math.max(
        0,
        event.clientY - ropeStartY
    );

    const pullAmount = Math.min(ropePullDistance, 75);

    pullRope.style.transform = `translateY(${pullAmount}px)`;

    ropeLine.style.height = `${80 + pullAmount}px`;

    if (ropePullDistance >= 65) {
        openInvitation();
    }
});


pullRope.addEventListener("pointerup", () => {

    ropeDragging = false;

    if (!invitationOpened) {
        pullRope.style.transform = "";
        ropeLine.style.height = "";
    }
});


pullRope.addEventListener("pointercancel", () => {

    ropeDragging = false;

    if (!invitationOpened) {
        pullRope.style.transform = "";
        ropeLine.style.height = "";
    }
});


/* Click also opens the invitation */

pullRope.addEventListener("click", () => {

    if (!invitationOpened) {
        openInvitation();
    }
});


/* =========================================
   8. OPEN THE ENVELOPE
========================================= */

function openInvitation() {

    if (invitationOpened) {
        return;
    }

    invitationOpened = true;

    invitationGate.classList.add("opened");
    openingContent.classList.add("is-open");

    ropeInstruction.textContent = "";

    // Start background music after the user's action.
    startMusic();

    // Reveal and play the video after the card animation.
    setTimeout(() => {
        playChildhoodVideo();
    }, 1500);
}


/* =========================================
   9. CHILDHOOD VIDEO
========================================= */

function playChildhoodVideo() {

    if (!childhoodVideo) {
        return;
    }

    childhoodVideo.pause();
    childhoodVideo.currentTime = 0;

    childhoodVideo.loop = false;

    videoCaption.textContent = "A little glimpse of our memories";

    const playPromise = childhoodVideo.play();

    if (playPromise !== undefined) {

        playPromise
            .then(() => {
                console.log("Childhood video started.");
            })
            .catch((error) => {
                console.log("Video playback needs user interaction:", error);
                videoCaption.textContent =
                    "Press play to watch our memories";
            });
    }
}


/* Video finishes but the website stays on screen 1 */

childhoodVideo.addEventListener("ended", () => {

    videoCaption.textContent = "A beautiful beginning, a lifetime of memories.";

    // No automatic page navigation here.
});


/* =========================================
   10. YOUTUBE BACKGROUND MUSIC
========================================= */

let youtubePlayer;
let youtubeReady = false;
let musicStarted = false;


function loadYouTubeAPI() {

    if (document.getElementById("youtube-api")) {
        return;
    }

    const tag = document.createElement("script");

    tag.id = "youtube-api";
    tag.src = "https://www.youtube.com/iframe_api";

    document.body.appendChild(tag);
}


window.onYouTubeIframeAPIReady = function () {

    youtubePlayer = new YT.Player("youtube-player", {

        height: "1",
        width: "1",

        videoId: "LJRA8UrlqCM",

        playerVars: {
            autoplay: 0,
            controls: 0,
            loop: 1,
            playlist: "LJRA8UrlqCM",
            playsinline: 1
        },

        events: {
            onReady: function () {
                youtubeReady = true;

                if (musicStarted) {
                    playMusic();
                }
            }
        }
    });
};


function startMusic() {

    musicStarted = true;

    if (youtubeReady) {
        playMusic();
    } else {
        loadYouTubeAPI();
    }
}


function playMusic() {

    if (!youtubePlayer || !youtubeReady) {
        return;
    }

    youtubePlayer.setVolume(45);
    youtubePlayer.playVideo();
}


/* =========================================
   11. RSVP FORM
========================================= */

rsvpForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const guestName =
        document.getElementById("guestName").value.trim();

    const attendance =
        document.getElementById("attendance").value;

    const guestCount =
        document.getElementById("guestCount").value;

    const guestMessage =
        document.getElementById("guestMessage").value.trim();


    if (!guestName || !attendance) {
        return;
    }


    console.log("RSVP RESPONSE");

    console.log({
        name: guestName,
        attendance: attendance,
        guests: guestCount,
        message: guestMessage
    });


    rsvpConfirmation.textContent =
        `Thank you, ${guestName}! Your response has been received.`;

    rsvpForm.reset();

});


/* =========================================
   12. INITIAL SETTINGS
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    currentPage = 0;

    slides.style.transform = "translateX(0%)";

    childhoodVideo.loop = false;

    console.log("Sakina & Abbas invitation website ready.");

});
