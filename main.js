document.addEventListener("DOMContentLoaded", () => { 
  // 0. Register GSAP Plugins First
  gsap.registerPlugin(ScrollTrigger);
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
  }, 0)
  
  // Text Fill
  .to(".text-fill", {
    "--clip": "0%",
    duration: 2.5,
    ease: "power2.inOut"
  }, 0) 
  
  // Fade out text wrapper AND disable pointer events so it doesn't block the screen
  .to(".animation-wrapper", {
    opacity: 0,
    pointerEvents: "none", // <--- THIS WAS THE MAIN FIX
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
  
  // Disable the curtain container entirely so it doesn't block clicks
  .set(".curtain", { pointerEvents: "none" })
  
  // Fade in the menu button ONLY AFTER the curtain opens
  .to(".menu-toggle", {
    opacity: 1,
    pointerEvents: "auto",
    duration: 0.8,
    ease: "power2.out"
  }, "-=0.5");

  // 3. CONSOLIDATED GSAP MOUSE-TRACKING PIPELINES
  const setDotX = gsap.quickSetter(dot, "x", "px");
  const setDotY = gsap.quickSetter(dot, "y", "px");

  const setBoxX = gsap.quickTo(box, "x", { duration: 0.5, ease: "power3.out" });
  const setBoxY = gsap.quickTo(box, "y", { duration: 0.5, ease: "power3.out" });

  const bgX = gsap.quickTo(bgImage, "x", { duration: 1, ease: "power2.out" });
  const bgY = gsap.quickTo(bgImage, "y", { duration: 1, ease: "power2.out" });
  const stretchX = gsap.quickTo(bgImage, "scaleX", { duration: 0.8, ease: "power2.out" });
  const stretchY = gsap.quickTo(bgImage, "scaleY", { duration: 0.8, ease: "power2.out" });

  const vigX = gsap.quickTo(vignette, "--mouse-x", { duration: 0.4, ease: "power2.out" });
  const vigY = gsap.quickTo(vignette, "--mouse-y", { duration: 0.4, ease: "power2.out" });

  // 4. SINGLE MOUSEMOVE EVENT LISTENER
  window.addEventListener("mousemove", (e) => {
    const clientX = e.clientX;
    const clientY = e.clientY;
    const winWidth = window.innerWidth;
    const winHeight = window.innerHeight;

    setDotX(clientX);
    setDotY(clientY);
    setBoxX(clientX);
    setBoxY(clientY);

    const relX = (clientX / winWidth) - 0.5;
    const relY = (clientY / winHeight) - 0.5;
    bgX(relX * -50);
    bgY(relY * -50);
    stretchX(1 + Math.abs(relX) * 0.12);
    stretchY(1 + Math.abs(relY) * 0.12);

    vigX((clientX / winWidth) * 100);
    vigY((clientY / winHeight) * 100);
  });

  // CURSOR CLICK FOCUS ANIMATION
  window.addEventListener("mousedown", () => {
    gsap.to(box, { scale: 0.65, duration: 0.2, ease: "power2.out" });
  });

  window.addEventListener("mouseup", () => {
    gsap.to(box, { scale: 1, duration: 0.6, ease: "elastic.out(1.2, 0.3)" });
  });

  // 5. MENU OPEN/CLOSE TIMELINE
  const menuToggle = document.querySelector(".menu-toggle");
  const navOverlay = document.querySelector(".nav-overlay");
  let isMenuOpen = false;

  const menuTl = gsap.timeline({ paused: true });
  
  menuTl.to(navOverlay, {
    clipPath: "circle(150% at calc(100% - 60px) 40px)",
    opacity: 1,
    pointerEvents: "auto",
    duration: 0.8,
    ease: "power4.inOut"
  })
  .fromTo(".nav-link", 
    { y: 30, opacity: 0 },
    { y: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: "power3.out" }, 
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

  // 6. TEXT SCRAMBLE HOVER EFFECT
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach(link => {
    link.addEventListener("mouseenter", (e) => {
      let iterations = 0;
      const originalText = e.target.dataset.text; 
      
      clearInterval(link.interval);
      
      link.interval = setInterval(() => {
        e.target.innerText = originalText.split("")
          .map((letter, index) => {
            if (letter === " ") return " ";
            if (index < iterations) return originalText[index];
            return letters[Math.floor(Math.random() * 26)];
          })
          .join("");
        
        if (iterations >= originalText.length) {
          clearInterval(link.interval);
        }
        iterations += 1 / 3; 
      }, 30);
    });
  });

  // 7. SEAMLESS INFINITE VERTICAL SCROLL
  const singleGroup = document.querySelector('.marquee-content');
  if (singleGroup) {
    gsap.to(".marquee-track", {
      y: () => -(singleGroup.offsetHeight), 
      ease: "none",
      duration: 15,
      repeat: -1,
      modifiers: {
        y: gsap.utils.unitize(x => parseFloat(x)) 
      }
    });
  }

  // 8. NEXT PAGE SCROLLTRIGGER ANIMATIONS
  gsap.utils.toArray('.reveal-text').forEach((text, i) => {
    gsap.to(text, {
      scrollTrigger: {
        trigger: text,
        start: "top 85%",
        toggleActions: "play none none reverse"
      },
      y: 0,
      opacity: 1,
      duration: 1,
      ease: "power3.out",
      delay: i * 0.1 
    });
  });

  gsap.to(".reveal-card", {
    scrollTrigger: {
      trigger: ".skills-grid",
      start: "top 85%",
      toggleActions: "play none none reverse"
    },
    y: 0,
    opacity: 1,
    duration: 0.8,
    stagger: 0.15,
    ease: "back.out(1.5)" 
  });
  gsap.to(".timeline-line-progress", {
    height: "100%",
    ease: "none",
    scrollTrigger: {
      trigger: ".timeline-container",
      start: "top 60%",   // Starts filling when top of container reaches 60% of viewport
      end: "bottom 70%",  // Reaches 100% when bottom reaches 70% of viewport
      scrub: true         // Smoothly binds line height to scroll position
    }
  });

  // 2. Illuminate each node, card, and number as the line reaches it
  const timelineItems = document.querySelectorAll(".timeline-item");

  timelineItems.forEach((item) => {
    ScrollTrigger.create({
      trigger: item,
      start: "top 60%",     // Triggers active state when item hits middle-screen focus
      end: "bottom 30%",
      onEnter: () => item.classList.add("active"),
      onLeaveBack: () => item.classList.remove("active")
    });
  });

  const projectCards = gsap.utils.toArray(".project-card");

  projectCards.forEach((card, i) => {
    // We don't need to scale down the last card
    if (i === projectCards.length - 1) return;

    const cardInner = card.querySelector(".project-content");

    // As the NEXT card scrolls over this one, scale and dim the current card
    gsap.to(cardInner, {
      scale: 0.93,
      opacity: 0.5,
      ease: "none",
      scrollTrigger: {
        trigger: projectCards[i + 1],
        start: "top bottom",
        end: "top top",
        scrub: true
      }
    });
  });

  // ==========================================
  // CLOSE MENU ON LINK CLICK
  // ==========================================

  // Select all links inside your opened menu overlay
  // ==========================================
  // CLOSE MENU ON LINK CLICK
  // ==========================================
  
  // Target all links inside the nav overlay
  const menuLinks = document.querySelectorAll(".nav-overlay a, .nav-link");
  
  menuLinks.forEach((link) => {
    link.addEventListener("click", () => {
      // If the menu is open, play GSAP reverse animation & reset state
      if (isMenuOpen) {
        menuTl.reverse();
        menuToggle.innerText = "MENU";
        isMenuOpen = false;
      }
    });
  });
  // ==========================================
  // ARCHIVE STRIP - DRAG TO SCROLL & AUTO-MOVE
  // ==========================================
  const slider = document.querySelector('.archive-drag-container');
  let isDown = false;
  let startX;
  let scrollLeft;
  let isHovering = false;
  let autoScrollAnimation;

  // 1. Mouse Events for Draggable effect
  slider.addEventListener('mousedown', (e) => {
    isDown = true;
    slider.classList.add('active');
    startX = e.pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
  });

  slider.addEventListener('mouseleave', () => {
    isDown = false;
    slider.classList.remove('active');
    isHovering = false; // Resume auto-scroll if mouse leaves completely
  });

  slider.addEventListener('mouseup', () => {
    isDown = false;
    slider.classList.remove('active');
  });

  slider.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - slider.offsetLeft;
    const walk = (x - startX) * 2; // Scroll speed multiplier
    slider.scrollLeft = scrollLeft - walk;
  });

  // 2. Hover events to pause auto-scroll
  slider.addEventListener('mouseenter', () => {
    isHovering = true;
  });

  // 3. Auto-scroll function
  function autoScrollSlider() {
    // Only scroll if the user isn't hovering or dragging
    if (!isHovering && !isDown) {
      slider.scrollLeft += 1; // Speed of the auto-scroll
      
      // If we scroll to the end, jump back to start for an infinite loop feel
      // (Requires duplicate cards in the HTML to look seamless)
      if (slider.scrollLeft >= (slider.scrollWidth - slider.clientWidth - 5)) {
        slider.scrollLeft = 0; 
      }
    }
    autoScrollAnimation = requestAnimationFrame(autoScrollSlider);
  }

  // Start the auto-scroll loop
  autoScrollSlider();
  // ==========================================
  // TERMINAL MATRIX ANIMATION
  // ==========================================
  
  // Create a timeline that triggers when the terminal scrolls into view
  const termTl = gsap.timeline({
    scrollTrigger: {
      trigger: ".skills-terminal-section",
      start: "top 75%", // Starts when the top of the terminal hits 75% down the screen
      toggleActions: "play none none none" // Plays once and stays open
    }
  });

  termTl
    // 1. Type out the command (animates width from 0 to 100%)
    .fromTo(".init-text", 
      { width: 0 }, 
      { width: "100%", duration: 1.2, ease: "steps(22)" } // "steps" makes it look like choppy typing
    )
    
    // 2. Pause briefly, then show the loading & success line
    .to(".loading-line", { opacity: 1, duration: 0.1 }, "+=0.3")
    
    // 3. Make the tree container active
    .to(".tree-container", { opacity: 1, duration: 0.01 }, "+=0.2")
    
    // 4. Stagger reveal the ASCII tree lines super fast (like a real console)
    .to(".tree-line", {
      opacity: 1,
      duration: 0.01,
      stagger: 0.04, 
      ease: "none"
    })
    
    // 5. Show the final prompt line with the blinking cursor
    .to(".final-prompt", { opacity: 1, duration: 0.1 }, "+=0.2");
});
// ==========================================
  // TIMELINE SIDE NAVIGATION LOGIC
  // ==========================================
  
  const sideNavItems = document.querySelectorAll(".side-nav-item");
  const trackSections = document.querySelectorAll(".track-section");

  // 1. Hide Main Menu & Show Side Nav when scrolling past Home
  ScrollTrigger.create({
    trigger: "#about", // The second page
    start: "top 75%",  // Triggers when About section comes up 25% of the screen
    onEnter: () => {
      // Fade out main menu button
      gsap.to(".menu-toggle", { opacity: 0, pointerEvents: "none", duration: 0.3 });
      // Fade in side timeline
      document.querySelector(".side-nav").classList.add("visible");
    },
    onLeaveBack: () => {
      // Bring back main menu when scrolling back to top
      gsap.to(".menu-toggle", { opacity: 1, pointerEvents: "auto", duration: 0.3 });
      // Hide side timeline
      document.querySelector(".side-nav").classList.remove("visible");
    }
  });

  // 2. Animate the line fills and active states for each section
  trackSections.forEach((section, i) => {
    const navItem = sideNavItems[i];
    if (!navItem) return;
    
    const progressLine = navItem.querySelector(".line-progress");

    // Because your Main Page (index 0) is "Fixed", we calculate its scroll space differently 
    // than standard sections to ensure perfect tracking.
    let triggerEl = i === 0 ? document.body : section;
    let startBound = i === 0 ? "top top" : "top 50%";
    let endBound = i === 0 ? () => "+=" + window.innerHeight : "bottom 50%";

    ScrollTrigger.create({
      trigger: triggerEl,
      start: startBound,
      end: endBound,
      onToggle: self => {
        if (self.isActive) {
          // Remove active class from all items
          sideNavItems.forEach(item => item.classList.remove("active"));
          // Add active class to current item
          navItem.classList.add("active");
        }
      },
      onUpdate: self => {
        // self.progress is a GSAP value from 0 to 1 representing how far through the section you are.
        // We multiply it by 100 to get the percentage width of the colored line!
        gsap.set(progressLine, { width: `${self.progress * 100}%` });
      }
    });
  });