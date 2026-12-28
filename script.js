
/* =========================================
   ELEMENTS
========================================= */

const slides = document.getElementById("slides");
const slider = document.querySelector(".slider");

const invitationGate = document.getElementById("invitationGate");
const pullRope = document.getElementById("pullRope");
const ropeLine = document.getElementById("ropeLine");
const ropeInstruction = document.getElementById("ropeInstruction");

const envelopeFlap = document.getElementById("envelopeFlap");

const totalPages = 4;

let currentPage = 0;

let isDragging = false;
let startX = 0;
let dragDistance = 0;

let ropeDragging = false;
let ropeStartY = 0;
let ropeDistance = 0;
let ropeOpened = false;

let wheelLocked = false;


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
   ROPE DRAG INTERACTION
========================================= */

function startRopeDrag(event) {

    if (ropeOpened || ropeDragging) return;

    event.preventDefault();
    event.stopPropagation();

    ropeDragging = true;
    ropeStartY = event.clientY;
    ropeDistance = 0;

    pullRope.setPointerCapture(event.pointerId);

    pullRope.style.transition = "none";
}

function moveRopeDrag(event) {

    if (!ropeDragging || ropeOpened) return;

    event.preventDefault();

    ropeDistance = Math.max(
        0,
        Math.min(ropeDistance + (event.movementY || 0), 150)
    );

    const movement = Math.max(
        0,
        Math.min(event.clientY - ropeStartY, 150)
    );

    pullRope.style.transform =
        `translateX(-50%) translateY(${movement}px)`;

    ropeLine.style.height =
        `${82 + movement}px`;

    if (movement > 70) {
        ropeInstruction.style.opacity = "0";
    }
}

function endRopeDrag() {

    if (!ropeDragging || ropeOpened) return;

    ropeDragging = false;

    const movement = parseFloat(
        pullRope.style.transform.match(/translateY\((.*?)px\)/)?.[1] || "0"
    );

    if (movement >= 65) {

        openInvitation();

    } else {

        pullRope.style.transition = "transform .4s ease";
        pullRope.style.transform = "translateX(-50%)";

        ropeLine.style.transition = "height .4s ease";
        ropeLine.style.height = "82px";

        ropeInstruction.style.opacity = "1";
    }
}

if (pullRope) {

    pullRope.addEventListener("pointerdown", startRopeDrag);

    pullRope.addEventListener("pointermove", moveRopeDrag);

    pullRope.addEventListener("pointerup", endRopeDrag);

    pullRope.addEventListener("pointercancel", endRopeDrag);

}


/* =========================================
   OPEN INVITATION
========================================= */

function openInvitation() {

    if (ropeOpened) return;

    ropeOpened = true;

    startMusic();

    if (invitationGate) {
        invitationGate.classList.add("opened");
    }

    if (pullRope) {
        pullRope.style.transition = "transform .7s ease";
        pullRope.style.transform =
            "translateX(-50%) translateY(100px)";
    }

    if (ropeLine) {
        ropeLine.style.transition = "height .7s ease";
        ropeLine.style.height = "182px";
    }

    if (ropeInstruction) {
        ropeInstruction.style.opacity = "0";
    }

    /*
       Keep the invitation open long enough
       for Sakina & Abbas to be seen.
    */

    setTimeout(() => {
        goToPage(1);
    }, 3500);
}


/* =========================================
   MOUSE DRAG AND TOUCH SWIPE
   RIGHT = NEXT PAGE
   LEFT = PREVIOUS PAGE
========================================= */

slider.addEventListener("pointerdown", function(event) {

    if (event.target.closest("#pullRope")) {
        return;
    }

    if (event.target.closest(
        "a, button, input, textarea, select, label"
    )) {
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

        goToPage(currentPage + 1);

    } else if (dragDistance < -65) {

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

    if (
        Math.abs(event.deltaX) <
        Math.abs(event.deltaY)
    ) {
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
   YOUTUBE MUSIC
========================================= */

let youtubePlayer = null;
let youtubeReady = false;
let musicRequested = false;
let youtubeLoading = false;

function loadYouTubeAPI() {

    if (youtubeLoading || youtubeReady) return;

    youtubeLoading = true;

    const tag = document.createElement("script");

    tag.src = "https://www.youtube.com/iframe_api";

    document.head.appendChild(tag);
}

window.onYouTubeIframeAPIReady = function() {

    youtubePlayer = new YT.Player("youtube-player", {

        height: "1",
        width: "1",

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

                if (musicRequested) {
                    youtubePlayer.playVideo();
                }
            }
        }
    });
};

function startMusic() {

    musicRequested = true;

    if (youtubeReady && youtubePlayer) {

        youtubePlayer.playVideo();

    } else {

        loadYouTubeAPI();
    }
}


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
