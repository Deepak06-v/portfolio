document.addEventListener("DOMContentLoaded", () => {
  
  const languages = [
    "Bem-vindo", "Welkom", "Добро пожаловать", 
    "أهلاً وسهلاً", "환영합니다", "Välkommen", "Hoş geldiniz","Καλώς ήρθατε","Welcome"
  ];

  const introText = document.querySelector(".intro-text");
  const tl = gsap.timeline({ delay: 0.5 });
  const dummy = { index: 0 };
  
  // 1. Language cycler
  tl.to(dummy, {
    index: languages.length - 1, 
    duration: 2.5,               
    ease: "linear",              
    onUpdate: () => {
      introText.innerText = languages[Math.round(dummy.index)];
    }
  }, 0); 

  // 2. Text Fill
  tl.to(".text-fill", {
    "--clip": "0%",
    duration: 2.5,
    ease: "power2.inOut"
  }, 0); 

  /* --- NEW ANIMATIONS ADDED HERE --- */

  // 3. Fade out the text wrapper smoothly
  tl.to(".animation-wrapper", {
    opacity: 0,
    duration: 0.8,
    ease: "power2.inOut"
  }, "+=0.5") // "+=0.5" tells the timeline to wait half a second after the fill finishes

  // 4. Reveal the background using the center-out stagger
  .to(".box", {
    yPercent: -100, // Moves each box 100% of its own height upwards (off-screen)
    duration: 1.2,
    ease: "power4.inOut",
    stagger: {
      amount: 0.6,    // Spreads the start times out over 0.6 seconds
      from: "center"  // GSAP MAGIC: Starts middle box first, then ripples outward!
    }
  }, "-=0.4"); // "-=0.4" overlaps this slightly with the text fading out for a fluid transition

});

document.addEventListener("DOMContentLoaded", () => {
  const dot = document.querySelector(".cursor-dot");
  const box = document.querySelector(".cursor-box");

  // Center both transforms over the exact pointer location
  gsap.set([dot, box], { xPercent: -50, yPercent: -50 });

  /* --- 1. THE DOT (Instant Tracking) --- */
  // quickSetter updates coordinates with zero latency and high performance
  const setDotX = gsap.quickSetter(dot, "x", "px");
  const setDotY = gsap.quickSetter(dot, "y", "px");

  /* --- 2. THE BOX (Elastic Rubber-Band Follow) --- */
  // power3.out smoothly pulls the box toward the dot without oscillating or bouncing
  const setBoxX = gsap.quickTo(box, "x", { duration: 0.5, ease: "power3.out" });
  const setBoxY = gsap.quickTo(box, "y", { duration: 0.5, ease: "power3.out" });

  window.addEventListener("mousemove", (e) => {
    // 1. Move dot instantly with zero lag
    setDotX(e.clientX);
    setDotY(e.clientY);

    // 2. Box lags behind smoothly like it's pulled by rubber band
    setBoxX(e.clientX);
    setBoxY(e.clientY);
  });
});