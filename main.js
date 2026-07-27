document.addEventListener("DOMContentLoaded", () => {
  // 1. SELECT ALL DOM ELEMENTS
  const introText = document.querySelector(".intro-text");
  const dot = document.querySelector(".cursor-dot");
  const box = document.querySelector(".cursor-box");
  const bgImage = document.querySelector(".bg-image");
  const vignette = document.querySelector(".vignette");

  // Center cursor transforms on load
  gsap.set([dot, box], { xPercent: -50, yPercent: -50 });

  // 2. TIMELINE ANIMATIONS (Text Fill, Language Cycler, Curtain Reveal)
  const languages = [
    "Bem-vindo", "Welkom", "Добро пожаловать", 
    "أهلاً وسهلاً", "환영합니다", "Välkommen", "Hoş geldiniz", "Καλώς ήρθατε", "Welcome"
  ];

  const tl = gsap.timeline({ delay: 0.5 });
  const dummy = { index: 0 };

  // Language cycler
  tl.to(dummy, {
    index: languages.length - 1, 
    duration: 2.5,               
    ease: "linear",              
    onUpdate: () => {
      introText.innerText = languages[Math.round(dummy.index)];
    }
  }, 0); 

  // Text Fill
  tl.to(".text-fill", {
    "--clip": "0%",
    duration: 2.5,
    ease: "power2.inOut"
  }, 0); 

  // Fade out text wrapper
  // Fade out text wrapper
  tl.to(".animation-wrapper", {
    opacity: 0,
    duration: 0.8,
    ease: "power2.inOut"
  }, "+=0.5") 

  // Reveal background via stagger curtain
  .to(".box", {
    yPercent: -100,
    duration: 1.2,
    ease: "power4.inOut",
    stagger: {
      amount: 0.6,
      from: "center"
    }
  }, "-=0.4")
  
  // NEW: Fade in the menu button ONLY AFTER the curtain opens
  .to(".menu-toggle", {
    opacity: 1,
    pointerEvents: "auto",
    duration: 0.8,
    ease: "power2.out"
  }, "-=0.5");
  // 3. CONSOLIDATED GSAP MOUSE-TRACKING PIPELINES
  // Cursor Dot (Instant)
  const setDotX = gsap.quickSetter(dot, "x", "px");
  const setDotY = gsap.quickSetter(dot, "y", "px");

  // Cursor Box (Elastic)
  const setBoxX = gsap.quickTo(box, "x", { duration: 0.5, ease: "power3.out" });
  const setBoxY = gsap.quickTo(box, "y", { duration: 0.5, ease: "power3.out" });

  // Background Image Parallax & Stretch
  const bgX = gsap.quickTo(bgImage, "x", { duration: 1, ease: "power2.out" });
  const bgY = gsap.quickTo(bgImage, "y", { duration: 1, ease: "power2.out" });
  const stretchX = gsap.quickTo(bgImage, "scaleX", { duration: 0.8, ease: "power2.out" });
  const stretchY = gsap.quickTo(bgImage, "scaleY", { duration: 0.8, ease: "power2.out" });

  // Vignette Spotlight Tracking
  const vigX = gsap.quickTo(vignette, "--mouse-x", { duration: 0.4, ease: "power2.out" });
  const vigY = gsap.quickTo(vignette, "--mouse-y", { duration: 0.4, ease: "power2.out" });

  // 4. SINGLE MOUSEMOVE EVENT LISTENER
  window.addEventListener("mousemove", (e) => {
    const clientX = e.clientX;
    const clientY = e.clientY;
    const winWidth = window.innerWidth;
    const winHeight = window.innerHeight;

    // A. Update Custom Cursor
    setDotX(clientX);
    setDotY(clientY);
    setBoxX(clientX);
    setBoxY(clientY);

    // B. Update Background Parallax & Stretch
    const relX = (clientX / winWidth) - 0.5;
    const relY = (clientY / winHeight) - 0.5;
    bgX(relX * -50);
    bgY(relY * -50);
    stretchX(1 + Math.abs(relX) * 0.12);
    stretchY(1 + Math.abs(relY) * 0.12);

    // C. Update Vignette Spotlight
    vigX((clientX / winWidth) * 100);
    vigY((clientY / winHeight) * 100);
  });

  /* ==========================================
     1. CURSOR CLICK FOCUS ANIMATION
     ========================================== */
  // When mouse is pressed, the bracket box scales down (focuses)
  window.addEventListener("mousedown", () => {
    gsap.to(box, { scale: 0.65, duration: 0.2, ease: "power2.out" });
  });

  // When mouse is released, it snaps elastically back to normal
  window.addEventListener("mouseup", () => {
    gsap.to(box, { scale: 1, duration: 0.6, ease: "elastic.out(1.2, 0.3)" });
  });


  /* ==========================================
     2. MENU OPEN/CLOSE TIMELINE
     ========================================== */
  /* ==========================================
     2. MENU OPEN/CLOSE TIMELINE
     ========================================== */
  /* ==========================================
     2. MENU OPEN/CLOSE TIMELINE
     ========================================== */
  const menuToggle = document.querySelector(".menu-toggle");
  const navOverlay = document.querySelector(".nav-overlay");
  let isMenuOpen = false;

  // Build the timeline but keep it paused
  const menuTl = gsap.timeline({ paused: true });
  
  menuTl.to(navOverlay, {
    clipPath: "circle(150% at calc(100% - 60px) 40px)",
    opacity: 1,
    pointerEvents: "auto",
    duration: 0.8,
    ease: "power4.inOut" // Ultra-smooth modern easing
  })
  // Using fromTo forces the visibility to work properly
  .fromTo(".nav-link", 
    { 
      y: 30, 
      opacity: 0 
    },
    { 
      y: 0, 
      opacity: 1, 
      stagger: 0.08, 
      duration: 0.5, 
      ease: "power3.out" 
    }, 
    "-=0.4"
  ); 

  menuToggle.addEventListener("click", () => {
    if (!isMenuOpen) {
      menuTl.play();
      menuToggle.innerText = "CLOSE";
    } else {
      menuTl.reverse();
      menuToggle.innerText = "MENU";
    }
    isMenuOpen = !isMenuOpen;
  });
  /* ==========================================
     3. TEXT SCRAMBLE HOVER EFFECT
     ========================================== */
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach(link => {
    link.addEventListener("mouseenter", (e) => {
      let iterations = 0;
      // Get the correct word from the data-text attribute in HTML
      const originalText = e.target.dataset.text; 
      
      // Clear any existing interval if the user hovers back-to-back fast
      clearInterval(link.interval);
      
      link.interval = setInterval(() => {
        e.target.innerText = originalText.split("")
          .map((letter, index) => {
            // Keep spaces as spaces
            if (letter === " ") return " ";
            
            // If the iteration has passed this letter's index, show the real letter
            if (index < iterations) {
              return originalText[index];
            }
            // Otherwise, show a random spinning alphabet character
            return letters[Math.floor(Math.random() * 26)];
          })
          .join("");
        
        // Stop the interval once the whole word is resolved
        if (iterations >= originalText.length) {
          clearInterval(link.interval);
        }
        
        // The smaller this number, the longer the scramble takes to resolve from L to R
        iterations += 1 / 3; 
      }, 30); // Runs every 30 milliseconds
    });
  });
});
// Creates a seamless infinite vertical scroll
// 1. Grab the first group to measure its true height
const singleGroup = document.querySelector('.marquee-content');

// 2. Animate using the exact pixel height
gsap.to(".marquee-track", {
  // Moves up by the exact height of one group (including its padding)
  y: () => -(singleGroup.offsetHeight), 
  ease: "none",
  duration: 15,
  repeat: -1,
  
  // This tells GSAP to recalculate the height if the user resizes their window
  modifiers: {
    y: gsap.utils.unitize(x => parseFloat(x)) 
  }
});