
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

const rsvpForm = document.getElementById("rsvpForm");
const rsvpMessage = document.getElementById("rsvpMessage");

const totalPages = 4;

let currentPage = 0;

let musicPlayer = null;
let playerReady = false;
let musicRequested = false;

let startX = 0;
let startY = 0;
let dragDistance = 0;
let isDragging = false;

let ropeStartY = 0;
let ropeDragging = false;

let navigationLocked = false;
let wheelLocked = false;


/* ==========================================
   PAGE NAVIGATION
========================================== */

function goToPage(page) {

    if (page < 0 || page >= totalPages) {
        return;
    }

    if (page === currentPage) {
        return;
    }

    currentPage = page;

    /*
       Each slide occupies 25% of the
       complete 400% slider track.
    */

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

    if (event.button !== undefined && event.button !== 0) {
        return;
    }

    event.preventDefault();

    ropeDragging = true;

    ropeStartY = event.clientY;

    try {
        ropeHandle.setPointerCapture(event.pointerId);
    } catch (error) {
        // Continue if pointer capture is unavailable.
    }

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

    const distance = Math.max(
        0,
        event.clientY - ropeStartY
    );

    ropeDragging = false;

    ropeHandle.style.transition =
        "transform 0.4s ease";

    ropeHandle.style.transform =
        "translateY(0)";

    if (distance > 55) {
        openInvitation();
    }
}


/* ==========================================
   OPEN INVITATION
========================================== */

function openInvitation() {

    if (currentPage !== 0 || navigationLocked) {
        return;
    }

    navigationLocked = true;

    ropePage.classList.add("pulled");

    /*
       Start music directly from the user's
       rope-pull interaction.
    */

    musicRequested = true;

    startMusic();

    /*
       Move to the full-screen GIF page.
    */

    setTimeout(() => {

        goToPage(1);

        navigationLocked = false;

    }, 650);

}


/* ROPE POINTER EVENTS */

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


/* KEYBOARD ACCESSIBILITY */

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

    /*
       Page 1 opens only through the rope.
    */

    if (currentPage === 0) {
        return;
    }

    /*
       Do not interfere with the rope.
    */

    if (event.target.closest("#ropeHandle")) {
        return;
    }

    /*
       Do not start a gesture on interactive
       elements or form controls.
    */

    if (
        event.target.closest(
            "input, textarea, select, button, a, label"
        )
    ) {
        return;
    }

    if (event.button !== undefined && event.button !== 0) {
        return;
    }

    startX = event.clientX;
    startY = event.clientY;

    dragDistance = 0;
    isDragging = true;

    try {
        slider.setPointerCapture(event.pointerId);
    } catch (error) {
        // Continue without pointer capture.
    }

});


slider.addEventListener("pointermove", function(event) {

    if (!isDragging) {
        return;
    }

    const distanceX = event.clientX - startX;
    const distanceY = event.clientY - startY;

    /*
       Only horizontal movement changes pages.
       Vertical movement remains available
       for scrolling inside a slide.
    */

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
   TRACKPAD HORIZONTAL NAVIGATION
========================================== */

slider.addEventListener("wheel", function(event) {

    /*
       Ignore ordinary vertical scrolling.
    */

    if (Math.abs(event.deltaX) < 25) {
        return;
    }

    /*
       Do not navigate while the first
       invitation screen is displayed.
    */

    if (currentPage === 0) {
        return;
    }

    event.preventDefault();

    if (wheelLocked) {
        return;
    }

    wheelLocked = true;

    if (event.deltaX > 0) {

        goToPage(currentPage + 1);

    } else {

        goToPage(currentPage - 1);

    }

    setTimeout(() => {
        wheelLocked = false;
    }, 850);

}, { passive: false });


/* ==========================================
   YOUTUBE MUSIC API
========================================== */

function loadYouTubeAPI() {

    if (window.YT && window.YT.Player) {

        createMusicPlayer();

        return;
    }

    /*
       Set the API-ready callback before
       loading the external script.
    */

    window.onYouTubeIframeAPIReady =
        createMusicPlayer;

    if (!document.getElementById("youtube-api-script")) {

        const script = document.createElement("script");

        script.id = "youtube-api-script";

        script.src =
            "https://www.youtube.com/iframe_api";

        script.async = true;

        document.head.appendChild(script);

    }

}


/* ==========================================
   CREATE MUSIC PLAYER
========================================== */

function createMusicPlayer() {

    if (musicPlayer || !window.YT || !window.YT.Player) {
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

    try {

        musicPlayer.playVideo();

        updateMusicButton();

    } catch (error) {

        musicControl.textContent =
            "♫ Play Music";

    }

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

    if (!playerReady || !musicPlayer) {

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

    if (!playerReady || !musicPlayer) {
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
   INITIALIZE WEBSITE
========================================== */

goToPage(0);

loadYouTubeAPI();
