/* =========================================
   ELEMENTS
========================================= */

const invitationGate = document.getElementById("invitationGate");

const pullRope = document.getElementById("pullRope");
const ropeLine = document.getElementById("ropeLine");
const ropeInstruction = document.getElementById("ropeInstruction");

const childhoodVideo = document.getElementById("childhoodVideo");
const videoFinished = document.getElementById("videoFinished");


/* =========================================
   ROPE DRAG VARIABLES
========================================= */

let ropeDragging = false;
let ropeStartY = 0;
let ropeMovement = 0;
let ropeOpened = false;


/* =========================================
   ROPE DRAG INTERACTION
========================================= */

function startRopeDrag(event) {

    if (ropeOpened || ropeDragging) return;

    event.preventDefault();

    ropeDragging = true;
    ropeStartY = event.clientY;
    ropeMovement = 0;

    pullRope.setPointerCapture(event.pointerId);

    pullRope.style.transition = "none";
    ropeLine.style.transition = "none";
}


function moveRopeDrag(event) {

    if (!ropeDragging || ropeOpened) return;

    event.preventDefault();

    ropeMovement = Math.max(
        0,
        Math.min(event.clientY - ropeStartY, 150)
    );

    pullRope.style.transform =
        `translateX(-50%) translateY(${ropeMovement}px)`;

    ropeLine.style.height =
        `${82 + ropeMovement}px`;

    if (ropeMovement > 45) {
        ropeInstruction.style.opacity = "0";
    }

}


function endRopeDrag() {

    if (!ropeDragging || ropeOpened) return;

    ropeDragging = false;

    if (ropeMovement >= 65) {

        openInvitation();

    } else {

        pullRope.style.transition = "transform .4s ease";

        pullRope.style.transform =
            "translateX(-50%)";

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


    /* Keyboard accessibility */

    pullRope.addEventListener("keydown", function(event) {

        if (
            event.key === "Enter" ||
            event.key === " "
        ) {

            event.preventDefault();
            openInvitation();

        }

    });

}


/* =========================================
   OPEN ENVELOPE
========================================= */

function openInvitation() {

    if (ropeOpened) return;

    ropeOpened = true;

    /* Start background music */

    startMusic();


    /* Open envelope */

    invitationGate.classList.add("opened");


    /* Move rope */

    pullRope.style.transition = "transform .7s ease";

    pullRope.style.transform =
        "translateX(-50%) translateY(100px)";

    ropeLine.style.transition = "height .7s ease";
    ropeLine.style.height = "182px";


    /* Hide instruction */

    ropeInstruction.style.opacity = "0";


    /*
       Wait for invitation card to emerge.
       Then play childhood video once.
    */

    setTimeout(function() {

        playChildhoodVideo();

    }, 1600);

}


/* =========================================
   CHILDHOOD VIDEO - PLAY ONCE
========================================= */

let videoStarted = false;

function playChildhoodVideo() {

    if (!childhoodVideo || videoStarted) return;

    videoStarted = true;

    childhoodVideo.loop = false;
    childhoodVideo.controls = false;
    childhoodVideo.currentTime = 0;

    const playPromise = childhoodVideo.play();

    if (playPromise !== undefined) {

        playPromise.catch(function(error) {

            console.log("Video playback could not start:", error);

            videoStarted = false;

        });

    }

}


/* =========================================
   VIDEO ENDED
========================================= */

if (childhoodVideo) {

    childhoodVideo.addEventListener("ended", function() {

        invitationGate.classList.add("video-ended");

        console.log("Childhood video finished.");

    });

}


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
