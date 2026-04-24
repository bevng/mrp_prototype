async function loadIncludes() {
 // Find every element that has a data-include attribute
 const targets = document.querySelectorAll("[data-include]");


 for (const el of targets) {
   // Get the file path from the data-include attribute
   const filePath = el.getAttribute("data-include");


   // Ask the browser to fetch (load) that file
   const response = await fetch(filePath);


   // Turn the response into text (HTML code)
   const html = await response.text();


   // Put the HTML inside this element
   el.innerHTML = html;
 }
}


// Run the function when the page loads
loadIncludes();

// VIDEO MODULES
const video = document.getElementById("videoPlayer");
const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");
const replayBtn = document.getElementById("replayBtn");
const label = document.getElementById("chunkLabel");
const progressBar = document.getElementById("progressBar");
const overlay = document.getElementById("playOverlay");
const transcriptBox = document.getElementById("transcript");

// DATA
const videos = [
  {
    src: "../images/aboutpancreas_v002.mp4",
    chunks: [
      {
        start: 0,
        end: 17.8,
        label: "Your Digestive Organs",
        transcript: "This is the introduction."
      },
      {
        start: 17.8,
        end: 43.5,
        label: "The Pancreas and Spleen",
        transcript: "Here we explain the basics."
      },
      {
        start: 43.5,
        end: 66.8,
        label: "Digestion",
        transcript: "Here we explain the basics."
      },
      {
        start: 66.8,
        end: 113.9,
        label: "Regulating Blood Sugar",
        transcript: "Here we explain the basics."
      },
      {
        start: 113.9,
        end: 126,
        label: "Pancreas Disease",
        transcript: "Here we explain the basics."
      }

    ]
  },
  {
    src: "video2.mp4",
    chunks: [
      {
        start: 0,
        end: 10,
        label: "Concept A",
        transcript: "Explanation of concept A."
      }
    ]
  }
];

let currentVideo = 0;
let currentChunk = 0;
let hasStarted = false;

function loadChunk(vIndex, cIndex) {
  const videoChanged = vIndex !== currentVideo;

  currentVideo = vIndex;
  currentChunk = cIndex;

  const videoData = videos[vIndex];
  const chunk = videoData.chunks[cIndex];

  if (!video.src.includes(videoData.src)) {
    video.src = videoData.src;
    video.load();
  }

  video.currentTime = chunk.start;
  label.textContent = chunk.label;

  // 👇 THIS is critical
  if (videoChanged) {
    renderSegments();
  }

  updateSegments(); // ✅ MUST always run

  updateButtons();
  updateProgress();
}

// Play when overlay clicked
overlay.addEventListener("click", () => {
  video.play();
  overlay.style.display = "none";
  hasStarted = true;
});

// Pause at chunk end + update progress
video.addEventListener("timeupdate", () => {
  const chunk = videos[currentVideo].chunks[currentChunk];

  // Update progress bar (keep this if you already have it)
  const progress =
    ((video.currentTime - chunk.start) / (chunk.end - chunk.start)) * 100;

  progressBar.style.width = Math.min(progress, 100) + "%";

  // When chunk ends
  if (video.currentTime >= chunk.end) {
    if (autoplay) {
      goToNextChunk(); // 🔥 key change
    } else {
      video.pause();
      overlay.style.display = "block";
    }
  }
});

// Replay
replayBtn.addEventListener("click", () => {
  const chunk = videos[currentVideo].chunks[currentChunk];
  video.currentTime = chunk.start;
  video.play();
  overlay.style.display = "none";
});

// Next
nextBtn.addEventListener("click", () => {
  let v = currentVideo;
  let c = currentChunk + 1;

  if (c >= videos[v].chunks.length) {
    v++;
    c = 0;
  }

  if (v < videos.length) {
    loadChunk(v, c);
  }
});

// Prev
prevBtn.addEventListener("click", () => {
  let v = currentVideo;
  let c = currentChunk - 1;

  if (c < 0) {
    v--;
    if (v >= 0) {
      c = videos[v].chunks.length - 1;
    }
  }

  if (v >= 0) {
    loadChunk(v, c);
  }
});

// Disable buttons at boundaries
function updateButtons() {
  prevBtn.disabled = currentVideo === 0 && currentChunk === 0;

  const lastVideo = videos.length - 1;
  const lastChunk = videos[lastVideo].chunks.length - 1;

  nextBtn.disabled =
    currentVideo === lastVideo && currentChunk === lastChunk;
}

// Reset progress
function updateProgress() {
  progressBar.style.width = "0%";
}

// Init (no autoplay)
window.addEventListener("load", () => {
  loadChunk(0, 0);
});


//SEGMENTED PROGRESS BAR
const segmentBar = document.getElementById("segmentBar");

function renderSegments() {
  segmentBar.innerHTML = "";

  const chunks = videos[currentVideo].chunks;

  chunks.forEach((chunk, index) => {
    const div = document.createElement("div");
    div.classList.add("segment");

    // Click to jump (optional but useful)
    div.addEventListener("click", () => {
      loadChunk(currentVideo, index);
    });

    segmentBar.appendChild(div);
  });
}

function updateSegments() {
  const segments = document.querySelectorAll(".segment");

  segments.forEach((seg, index) => {
    seg.classList.remove("active", "completed");

    if (index < currentChunk) {
      seg.classList.add("completed");
    } else if (index === currentChunk) {
      seg.classList.add("active");
    }
  });
}

// Add at end of loadChunk()
renderSegments();
updateSegments();

// After changing chunk
updateSegments();


//MODULE AUTOPLAY
const autoplayBtn = document.getElementById("autoplayBtn");
let autoplay = false;

autoplayBtn.addEventListener("click", () => {
  autoplay = !autoplay;

  autoplayBtn.textContent = autoplay
    ? "Autoplay: ON"
    : "Autoplay: OFF";

  autoplayBtn.classList.toggle("active", autoplay);
});


function goToNextChunk() {
  let v = currentVideo;
  let c = currentChunk + 1;

  if (c >= videos[v].chunks.length) {
    v++;
    c = 0;
  }

  if (v < videos.length) {
    loadChunk(v, c);

    // small delay ensures UI updates before playback
    setTimeout(() => {
      video.play();
      overlay.style.display = "none";
    }, 50);

  } else {
    video.pause();
    overlay.style.display = "block";
  }
}

autoplayBtn.textContent = autoplay ? "Autoplay: ON" : "Autoplay: OFF";

