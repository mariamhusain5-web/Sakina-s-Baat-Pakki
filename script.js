
/* ==========================================
   SAKINA & ABBAS
   FOUR-SCREEN GESTURE NAVIGATION
========================================== */

const YOUTUBE_VIDEO_ID = "LJRA8UrlqCM";

const slides = document.getElementById("slides");
const slider = document.getElementById("slider");
const indicators = document.querySelectorAll(".indicator");

const ropeHandle = document.getElementById("ropeHandle");
const ropePage = document.querySelector(".rope-page");

const musicControl = document.getElementById("musicControl");

let currentPage = 0;
const totalPages = 4;

let musicPlayer = null;
let playerReady = false;
let musicRequested = false;

let startX = 0;
let startY = 0;
let isDragging = false;
let dragDistance = 0;

let ropeStartY = 0;
let ropeDragging = false;


/* ==========================================
   PAGE NAVIGATION
========================================== */

function goToPage(page) {

    if (page < 0 || page >= totalPages) {
        return;
    }

    currentPage = page;

    slides.style.transform =
        `translateX(-${currentPage * 25}%)`;

    indicators.forEach((indicator, index) => {

        indicator.classList.toggle(
            "active",
            index === currentPage
        );

    });

}


/* ==========================================
   ROPE PULL GESTURE
========================================== */

function beginRopePull(event) {

    if (currentPage !== 0 || ropeDragging) {
        return;
    }

    ropeDragging = true;

    ropeStartY = event.clientY;

    ropeHandle.setPointerCapture(event.pointerId);

    ropeHandle.style.transition = "none";

}


function moveRopePull(event) {

    if (!ropeDragging) {
        return;
    }

    const distance = Math.max(
        0,
        Math.min(event.clientY - ropeStartY, 110)
    );

    ropeHandle.style.transform =
        `translateY(${distance}px)`;

}


function endRopePull(event) {

    if (!ropeDragging) {
        return;
    }

    const distance = event.clientY - ropeStartY;

    ropeDragging = false;

    ropeHandle.style.transition = "transform .4s ease";

    ropeHandle.style.transform = "translateY(0)";

    if (distance > 55) {

        openInvitation();

    }

}


function openInvitation() {

    if (currentPage !== 0) {
        return;
    }

    ropePage.classList.add("pulled");

    musicRequested = true;

    startMusic();

    setTimeout(() => {

        goToPage(1);

    }, 650);

}


ropeHandle.addEventListener(
    "pointerdown",
    beginRopePull
);

ropeHandle.addEventListener(
    "pointermove",
    moveRopePull
);

ropeHandle.addEventListener(
    "pointerup",
    endRopePull
);

ropeHandle.addEventListener(
    "pointercancel",
    endRopePull
);


/* Keyboard accessibility for rope */

ropeHandle.addEventListener("keydown", function(event) {

    if (event.key === "Enter" || event.key === " ") {

        event.preventDefault();

        openInvitation();

    }

});


/* ==========================================
   HORIZONTAL SWIPE / MOUSE DRAG
========================================== */

slider.addEventListener("pointerdown", function(event) {

    // The rope has its own downward gesture.
    if (event.target.closest("#ropeHandle")) {
        return;
    }

    // Do not start a slide gesture on form controls.
    if (event.target.closest("input, textarea, select, button, a, label")) {
        return;
    }

    startX = event.clientX;
    startY = event.clientY;

    isDragging = true;
    dragDistance = 0;

});


slider.addEventListener("pointermove", function(event) {

    if (!isDragging) {
        return;
    }

    const distanceX = event.clientX - startX;
    const distanceY = event.clientY - startY;

    // Only horizontal gestures move between screens.
    if (Math.abs(distanceX) > Math.abs(distanceY)) {

        dragDistance = distanceX;

    }

});


slider.addEventListener("pointerup", function() {

    if (!isDragging) {
        return;
    }

    isDragging = false;

    if (dragDistance < -65) {

        goToPage(currentPage + 1);

    } else if (dragDistance > 65) {

        goToPage(currentPage - 1);

    }

    dragDistance = 0;

});


slider.addEventListener("pointercancel", function() {

    isDragging = false;
    dragDistance = 0;

});


/* ==========================================
   TRACKPAD HORIZONTAL GESTURES
========================================== */

slider.addEventListener("wheel", function(event) {

    // Only horizontal trackpad gestures navigate.
    if (Math.abs(event.deltaX) < 25) {
        return;
    }

    event.preventDefault();

    if (event.deltaX > 0) {

        goToPage(currentPage + 1);

    } else {

        goToPage(currentPage - 1);

    }

}, { passive: false });


/* ==========================================
   YOUTUBE MUSIC API
========================================== */

function loadYouTubeAPI() {

    if (window.YT && window.YT.Player) {

        createMusicPlayer();

        return;

    }

    if (!document.getElementById("youtube-api-script")) {

        const script = document.createElement("script");

        script.id = "youtube-api-script";

        script.src =
            "https://www.youtube.com/iframe_api";

        document.head.appendChild(script);

    }

    window.onYouTubeIframeAPIReady =
        createMusicPlayer;

}


/* ==========================================
   CREATE MUSIC PLAYER
========================================== */

function createMusicPlayer() {

    if (musicPlayer || !window.YT) {
        return;
    }

    musicPlayer = new YT.Player("youtube-player", {

        height: "200",
        width: "200",

        videoId: YOUTUBE_VIDEO_ID,

        playerVars: {

            autoplay: 0,
            controls: 0,
            loop: 1,
            playlist: YOUTUBE_VIDEO_ID,
            playsinline: 1,
            rel: 0

        },

        events: {

            onReady: function() {

                playerReady = true;

                updateMusicButton();

                if (musicRequested) {
                    startMusic();
                }

            },

            onStateChange: function(event) {

                if (
                    event.data === YT.PlayerState.ENDED
                ) {

                    musicPlayer.playVideo();

                }

                updateMusicButton();

            },

            onError: function() {

                musicControl.textContent =
                    "♫ Music unavailable";

            }

        }

    });

}


/* ==========================================
   START MUSIC
========================================== */

function startMusic() {

    musicRequested = true;

    if (!playerReady || !musicPlayer) {

        musicControl.textContent =
            "♫ Loading Music";

        return;

    }

    musicPlayer.playVideo();

    updateMusicButton();

}


/* ==========================================
   PAUSE MUSIC
========================================== */

function pauseMusic() {

    musicRequested = false;

    if (!playerReady || !musicPlayer) {
        return;
    }

    musicPlayer.pauseVideo();

    updateMusicButton();

}


/* ==========================================
   MUSIC BUTTON
========================================== */

function updateMusicButton() {

    if (!musicControl) {
        return;
    }

    if (!playerReady) {

        musicControl.textContent =
            "♫ Loading Music";

        return;

    }

    if (
        musicPlayer.getPlayerState() ===
        YT.PlayerState.PLAYING
    ) {

        musicControl.textContent =
            "Ⅱ Pause Music";

    } else {

        musicControl.textContent =
            "♫ Play Music";

    }

}


musicControl.addEventListener("click", function() {

    if (!playerReady) {
        return;
    }

    if (
        musicPlayer.getPlayerState() ===
        YT.PlayerState.PLAYING
    ) {

        pauseMusic();

    } else {

        startMusic();

    }

});


/* ==========================================
   RSVP FORM
========================================== */

const rsvpForm = document.getElementById("rsvpForm");

const rsvpMessage =
    document.getElementById("rsvpMessage");


rsvpForm.addEventListener("submit", function(event) {

    event.preventDefault();

    if (!rsvpForm.reportValidity()) {
        return;
    }

    const formData = new FormData(rsvpForm);

    const guestName = formData.get("guestName");
    const attendance = formData.get("attendance");

    const guestCount = formData.get("guestCount");

    const guestMessage = formData.get("guestMessage");

    const response = {

        name: guestName,
        attendance: attendance,
        guests: guestCount,
        message: guestMessage

    };

    console.log("RSVP details:", response);

    rsvpMessage.textContent =
        "Thank you, " + guestName +
        "! Your response has been prepared. Please connect an RSVP delivery service to send it to the hosts.";

});


/* ==========================================
   INITIALIZE
========================================== */

goToPage(0);

loadYouTubeAPI();
