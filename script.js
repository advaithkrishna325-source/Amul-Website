const canvas = document.getElementById("animation-canvas");
const context = canvas.getContext("2d");
const loader = document.getElementById("loader");

const frameCount = 212;
const currentFrame = index => (
  `frames/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
);

const images = [];
const animationState = {
  frame: 0
};

// Preload images
let loadedCount = 0;
const handleImageLoad = () => {
  loadedCount++;
  if (loadedCount === frameCount) {
    hideLoader();
    render();
  }
};

for (let i = 1; i <= frameCount; i++) {
  const img = new Image();
  img.onload = handleImageLoad;
  img.onerror = () => {
    console.error(`Failed to load frame: ${i}`);
    handleImageLoad(); // Still count it to avoid getting stuck
  };
  img.src = currentFrame(i);
  images.push(img);
}

function hideLoader() {
  loader.style.opacity = "0";
  setTimeout(() => {
    loader.style.display = "none";
  }, 500);
}

const html = document.documentElement;

const overlay = document.querySelector(".content-overlay");

window.addEventListener("scroll", () => {
  const scrollTop = html.scrollTop;
  const scrollContainerHeight = document.getElementById("scroll-container").offsetHeight;
  const maxScrollTop = scrollContainerHeight - window.innerHeight;
  const scrollFraction = Math.min(1, scrollTop / maxScrollTop);
  
  const nav = document.getElementById("main-nav");
  if (scrollTop > 50) {
    nav.classList.add("scrolled");
  } else {
    nav.classList.remove("scrolled");
  }

  // Hide canvas after scrolling past the container
  if (scrollTop > scrollContainerHeight) {
    canvas.style.display = "none";
  } else {
    canvas.style.display = "block";
  }

  // Fade out overlay after 30% scroll
  if (scrollFraction > 0.3) {
    const fadeOpacity = 1 - (scrollFraction - 0.3) / 0.1; // Quick fade over 10% of scroll
    overlay.style.opacity = Math.max(0, fadeOpacity);
  } else {
    overlay.style.opacity = "1";
  }

  const frameIndex = Math.min(
    frameCount - 1,
    Math.floor(scrollFraction * (frameCount - 1))
  );

  requestAnimationFrame(() => updateFrame(frameIndex + 1));
});

function updateFrame(index) {
  animationState.frame = index;
  render();
}

function render() {
  const img = images[animationState.frame - 1] || images[0];
  if (!img) return;

  if (canvas.width !== img.width || canvas.height !== img.height) {
    canvas.width = img.width;
    canvas.height = img.height;
  }

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.drawImage(img, 0, 0);
}

// Initial render call is handled by handleImageLoad when all images are ready
