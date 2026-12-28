
/* =========================================
   ELEMENTS
========================================= */

const slides = document.getElementById("slides");
const slider = document.querySelector(".slider");
const ropeArea = document.getElementById("ropeArea");
const rope = document.getElementById("rope");

const totalPages = 4;

let currentPage = 0;
let isDragging = false;
let startX = 0;
let dragDistance = 0;
let navigationLocked = false;
let wheelLocked = false;
let ropeOpened = false;


/* =========================================
   PAGE NAVIGATION
========================================= */

function goToPage(page) {

    if (page < 0 || page >= totalPages) return;
    if (page === currentPage) return;

    currentPage = page;

    slides.style.transform =
        `translateX(-${currentPage * 25}%)`;
}


/* =========================================
   ROPE INVITATION
========================================= */

function openInvitation() {

    if (ropeOpened) return;

    ropeOpened = true;

    if (rope) {
        rope.style.transition = "transform 0.5s ease";
        rope.style.transform = "translateY(100px)";
    }

    if (ropeArea) {
        ropeArea.style.opacity = "0.3";
    }

    setTimeout(() => {
        goToPage(1);
        startMusic();
    }, 650);
}

if (ropeArea) {

    ropeArea.addEventListener("click", openInvitation);

    ropeArea.addEventListener("touchend", function(event) {
        event.preventDefault();
        openInvitation();
    });
}


/* =========================================
   MOUSE DRAG AND TOUCH SWIPE
   SWIPE RIGHT = NEXT PAGE
   SWIPE LEFT = PREVIOUS PAGE
========================================= */

slider.addEventListener("pointerdown", function(event) {

    if (event.target.closest("a, button, input, textarea, select, label")) {
        return;
    }

    isDragging = true;
    startX = event.clientX;
    dragDistance = 0;
});

slider.addEventListener("pointermove", function(event) {

    if (!isDragging) return;

    dragDistance = event.clientX - startX;
});

slider.addEventListener("pointerup", function() {

    if (!isDragging) return;

    isDragging = false;

    if (dragDistance > 65) {
        // RIGHT = NEXT PAGE
        goToPage(currentPage + 1);

    } else if (dragDistance < -65) {
        // LEFT = PREVIOUS PAGE
        goToPage(currentPage - 1);
    }

    dragDistance = 0;
});

slider.addEventListener("pointercancel", function() {
    isDragging = false;
    dragDistance = 0;
});


/* =========================================
   TRACKPAD HORIZONTAL NAVIGATION
========================================= */

slider.addEventListener("wheel", function(event) {

    if (Math.abs(event.deltaX) < Math.abs(event.deltaY)) {
        return;
    }

    event.preventDefault();

    if (wheelLocked) return;

    wheelLocked = true;

    if (event.deltaX > 0) {
        goToPage(currentPage + 1);
    } else if (event.deltaX < 0) {
        goToPage(currentPage - 1);
    }

    setTimeout(() => {
        wheelLocked = false;
    }, 900);

}, { passive: false });


/* =========================================
   MUSIC
========================================= */

let youtubePlayer = null;
let youtubeReady = false;

function loadYouTubeAPI() {

    if (document.getElementById("youtube-api")) return;

    const tag = document.createElement("script");

    tag.id = "youtube-api";
    tag.src = "https://www.youtube.com/iframe_api";

    document.body.appendChild(tag);
}

window.onYouTubeIframeAPIReady = function() {

    youtubePlayer = new YT.Player("youtube-player", {
        height: "0",
        width: "0",
        videoId: "LJRA8UrlqCM",

        playerVars: {
            autoplay: 0,
            controls: 0,
            loop: 1,
            playlist: "LJRA8UrlqCM"
        },

        events: {
            onReady: function() {
                youtubeReady = true;
            }
        }
    });
};

function startMusic() {

    if (youtubeReady && youtubePlayer) {

        youtubePlayer.playVideo();

    } else {

        loadYouTubeAPI();

        setTimeout(() => {
            if (youtubeReady && youtubePlayer) {
                youtubePlayer.playVideo();
            }
        }, 1500);
    }
}


/* =========================================
   HIDDEN YOUTUBE PLAYER
========================================= */

const playerFrame = document.createElement("div");

playerFrame.id = "youtube-player";

playerFrame.style.position = "fixed";
playerFrame.style.width = "1px";
playerFrame.style.height = "1px";
playerFrame.style.opacity = "0";
playerFrame.style.pointerEvents = "none";
playerFrame.style.bottom = "0";
playerFrame.style.left = "0";

document.body.appendChild(playerFrame);


/* =========================================
   RSVP FORM
========================================= */

const rsvpForm = document.getElementById("rsvpForm");
const rsvpMessage = document.getElementById("rsvpMessage");

if (rsvpForm) {

    rsvpForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const guestName =
            document.getElementById("guestName").value.trim();

        const attendance =
            document.getElementById("attendance").value;

        const guests =
            document.getElementById("guests").value;

        const message =
            document.getElementById("message").value.trim();

        if (!guestName || !attendance) {
            rsvpMessage.textContent =
                "Please complete the required details.";
            return;
        }

        const response = {
            name: guestName,
            attendance: attendance,
            guests: guests || "Not specified",
            message: message
        };

        console.log("RSVP Response:", response);

        rsvpMessage.textContent =
            "Thank you, " + guestName +
            "! Your response has been prepared.";

        rsvpForm.reset();
    });
}


/* =========================================
   INITIALIZE WEBSITE
========================================= */

document.addEventListener("DOMContentLoaded", function() {

    currentPage = 0;

    slides.style.transform = "translateX(0%)";

});
