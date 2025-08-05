(() => {
  const intro = document.querySelector('.intro-screen');
  const team = document.querySelector('.team-section');
  const mainTitle = document.querySelector('.main-title');
  const scrollIndicator = document.querySelector('.scroll-indicator');

  let startY = null;
  let currentY = 0;
  const maxTranslate = -window.innerHeight;

  const resistanceFactor = 0.3;
  let isDragging = false;
  let isUnlocked = false;

  const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

  function addDragFeedback() {
    const progress = Math.abs(currentY) / Math.abs(maxTranslate);
    
    const scale = 1 - progress * 0.1;
    const rotation = progress * 5;
    mainTitle.style.transform = `scale(${scale}) rotate(${rotation}deg)`;
    
    const indicatorOpacity = 0.6 - progress * 0.4;
    const indicatorY = progress * 20;
    scrollIndicator.style.opacity = indicatorOpacity;
    scrollIndicator.style.transform = `translateY(${indicatorY}px)`;
    
    const blur = progress * 15;
    intro.style.filter = `blur(${blur}px)`;
  }

  function resetDragFeedback() {
    mainTitle.style.transform = '';
    scrollIndicator.style.opacity = '';
    scrollIndicator.style.transform = '';
    intro.style.filter = '';
  }

  function showTeamSection() {
    team.style.opacity = 1;
    team.style.pointerEvents = "auto";
    team.scrollTop = 0;
    intro.style.pointerEvents = "none";
    animateTeamCards();
  }

  function updateUI() {
    intro.style.transform = `translateY(${currentY}px)`;
    intro.style.opacity = Math.max(0, 1 + currentY / window.innerHeight);

    if (isDragging) {
      addDragFeedback();
    }

    if (currentY <= maxTranslate + 5) {
      showTeamSection();
    } else {
      team.style.opacity = 0;
      team.style.pointerEvents = "none";
      intro.style.pointerEvents = "auto";
    }
  }

  function animateTeamCards() {
    const cards = document.querySelectorAll('.member-card');
    cards.forEach((card, index) => {
      card.style.setProperty('--card-index', index);
      card.style.animationDelay = `${index * 0.1}s`;
      card.classList.add('fade-enter-active');
    });
  }

  function unlockSequence() {
    currentY = maxTranslate;
    isUnlocked = true;
    intro.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.6s ease, filter 0.5s ease';
    updateUI();
    
    document.body.style.filter = 'brightness(1.2)';
    setTimeout(() => {
      document.body.style.filter = '';
    }, 150);
    
    resetDragFeedback();
    
    setTimeout(() => {
      intro.style.transition = '';
    }, 800);
  }

  function lockSequence() {
    isUnlocked = false;
    intro.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.6s ease, filter 0.5s ease';
    currentY = 0;
    updateUI();
    
    resetDragFeedback();
    
    mainTitle.style.animation = 'none';
    setTimeout(() => {
      mainTitle.style.animation = '';
    }, 50);
    
    setTimeout(() => {
      intro.style.transition = '';
    }, 800);
  }

  function onDragStart(e) {
    if (isUnlocked) return;
    isDragging = true;
    intro.classList.add('dragging');
    startY = e.touches ? e.touches[0].clientY : e.clientY;
    
    intro.style.transform += ' scale(0.98)';
  }

  function onDragMove(e) {
    if (!isDragging || isUnlocked) return;
    e.preventDefault();
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    const delta = y - startY;
    startY = y;

    let nextY = currentY + delta * resistanceFactor;
    if (nextY > 0) nextY *= 0.3;
    if (nextY < maxTranslate) nextY = maxTranslate + (nextY - maxTranslate) * 0.3;

    currentY = clamp(nextY, maxTranslate - 100, 100);
    updateUI();
  }

  function onDragEnd() {
    if (isUnlocked) return;
    isDragging = false;
    intro.classList.remove('dragging');
    
    intro.style.transform = intro.style.transform.replace(' scale(0.98)', '');

    if (currentY < maxTranslate / 2) {
      unlockSequence();
    } else {
      currentY = 0;
      intro.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease, filter 0.4s ease';
      updateUI();
      resetDragFeedback();
      setTimeout(() => {
        intro.style.transition = '';
      }, 600);
    }
  }

  // Touch & Mouse Events for intro screen
  intro.addEventListener('touchstart', onDragStart, { passive: false });
  intro.addEventListener('touchmove', onDragMove, { passive: false });
  intro.addEventListener('touchend', onDragEnd);

  intro.addEventListener('mousedown', (e) => {
    e.preventDefault();
    onDragStart(e);
  });
  
  document.addEventListener('mousemove', (e) => {
    if (!isUnlocked) onDragMove(e);
  });
  document.addEventListener('mouseup', (e) => {
    if (!isUnlocked) onDragEnd(e);
  });

  // SIMPLIFIED WHEEL HANDLING
  let wheelTimeout;
  let wheelVelocity = 0;
  
  // Handle wheel events on intro screen
  intro.addEventListener('wheel', (e) => {
    if (isUnlocked) return;
    e.preventDefault();
    e.stopPropagation();
    
    const delta = e.deltaY;
    wheelVelocity += delta * 0.5;
    wheelVelocity = clamp(wheelVelocity, -50, 50);
    
    let nextY = currentY - wheelVelocity;
    currentY = clamp(nextY, maxTranslate - 100, 100);
    updateUI();

    clearTimeout(wheelTimeout);
    wheelTimeout = setTimeout(() => {
      wheelVelocity *= 0.8;
      
      if (Math.abs(wheelVelocity) < 1) {
        wheelVelocity = 0;
        if (currentY < maxTranslate / 2) {
          unlockSequence();
        } else {
          currentY = 0;
          intro.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease, filter 0.4s ease';
          updateUI();
          resetDragFeedback();
          setTimeout(() => {
            intro.style.transition = '';
          }, 600);
        }
      }
    }, 50);
  }, { passive: false });

  // Handle wheel events on team section for going back
  team.addEventListener('wheel', (e) => {
    if (!isUnlocked) return;
    
    // Check if we're at the top and scrolling up
    const isAtTop = team.scrollTop <= 10; // Increased threshold
    const isScrollingUp = e.deltaY < 0;
    
    if (isAtTop && isScrollingUp) {
      e.preventDefault();
      e.stopPropagation();
      
      team.style.transform = 'scale(1.02)';
      team.style.filter = 'brightness(1.1)';
      
      setTimeout(() => {
        team.style.transform = '';
        team.style.filter = '';
        lockSequence();
      }, 100);
    }
    // For all other cases, let the browser handle normal scrolling
  }, { passive: false });

  // Additional backup - global wheel listener when team is unlocked
  document.addEventListener('wheel', (e) => {
    if (!isUnlocked) return;
    
    // Check if we're scrolling up and team is at the top
    const isAtTop = team.scrollTop <= 10;
    const isScrollingUp = e.deltaY < 0;
    
    if (isAtTop && isScrollingUp && team.style.pointerEvents === "auto") {
      e.preventDefault();
      e.stopPropagation();
      
      team.style.transform = 'scale(1.02)';
      team.style.filter = 'brightness(1.1)';
      
      setTimeout(() => {
        team.style.transform = '';
        team.style.filter = '';
        lockSequence();
      }, 100);
    }
  }, { passive: false });

  // Enhanced touch handling for team section - KEEP AS IS
  let teamTouchStartY = null;
  let teamTouchStartTime = null;
  
  team.addEventListener('touchstart', (e) => {
    if (!isUnlocked) return;
    teamTouchStartY = e.touches[0].clientY;
    teamTouchStartTime = Date.now();
  }, { passive: true });

  team.addEventListener('touchmove', (e) => {
    if (!isUnlocked || team.scrollTop > 5) return;
    
    const currentTouchY = e.touches[0].clientY;
    const deltaY = currentTouchY - teamTouchStartY;
    const deltaTime = Date.now() - teamTouchStartTime;
    
    if (deltaY > 30) {
      team.style.transform = `translateY(${Math.min(deltaY * 0.2, 20)}px)`;
      team.style.filter = `brightness(${1 + deltaY * 0.002})`;
    }
    
    if (deltaY > 100 && deltaTime < 800) {
      e.preventDefault();
      team.style.transform = '';
      team.style.filter = '';
      lockSequence();
    }
  }, { passive: false });

  team.addEventListener('touchend', () => {
    team.style.transition = 'transform 0.3s ease, filter 0.3s ease';
    team.style.transform = '';
    team.style.filter = '';
    setTimeout(() => {
      team.style.transition = '';
    }, 300);
  });

  // Intersection Observer for card animations
  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'cardSlideUp 0.6s ease-out both';
      }
    });
  }, { threshold: 0.1 });

  // Observe all member cards
  document.querySelectorAll('.member-card').forEach(card => {
    cardObserver.observe(card);
  });

  // Initialize
  updateUI();
  
  // Add intro animation on page load
  setTimeout(() => {
    mainTitle.style.animation = 'titlePulse 2s ease-in-out infinite';
  }, 500);

  // Unlock team section if hash is #team, after DOM is ready
  if (window.location.hash === "#team") {
    setTimeout(() => {
      unlockSequence();
    }, 100);
  }
})();

// Enhanced cursor and particle system
document.addEventListener('DOMContentLoaded', function () {
  // Particle canvas
  const particleCanvas = document.createElement('canvas');
  particleCanvas.style.position = 'fixed';
  particleCanvas.style.pointerEvents = 'none';
  particleCanvas.style.left = 0;
  particleCanvas.style.top = 0;
  particleCanvas.style.width = '100vw';
  particleCanvas.style.height = '100vh';
  particleCanvas.style.zIndex = 9999;
  particleCanvas.width = window.innerWidth;
  particleCanvas.height = window.innerHeight;
  document.body.appendChild(particleCanvas);

  const ctx = particleCanvas.getContext('2d');
  let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let particles = [];

  function resizeCanvas() {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);

  function randomBetween(a, b) {
    return a + (b - a) * Math.random();
  }

  function Particle(x, y) {
    this.x = x;
    this.y = y;
    this.radius = randomBetween(2, 5);
    this.alpha = 1;
    this.dx = randomBetween(-1, 1);
    this.dy = randomBetween(-1, 1);
    const colors = [
      'rgba(74,144,226,0.9)', // Blue
      'rgba(46,204,113,0.85)' // Green
    ];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }

  Particle.prototype.draw = function () {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  };

  Particle.prototype.update = function () {
    this.x += this.dx;
    this.y += this.dy;
    this.radius *= 0.96;
    this.alpha -= 0.025;
  };

  function animate() {
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    particles = particles.filter(p => p.alpha > 0 && p.radius > 0.5);
    for (const p of particles) {
      p.update();
      p.draw();
    }
    requestAnimationFrame(animate);
  }
  animate();

  document.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    for (let i = 0; i < 3; i++) {
      particles.push(new Particle(mouse.x, mouse.y));
    }
  });

  // Custom cursor dot
  const dot = document.createElement('div');
  dot.style.width = dot.style.height = '16px';
  dot.style.borderRadius = '50%';
  dot.style.position = 'fixed';
  dot.style.pointerEvents = 'none';
  dot.style.background = 'linear-gradient(135deg,#2ECC71 60%,#4A90E2 100%)';
  dot.style.boxShadow = '0 2px 10px 2px rgba(74,144,226,0.22)';
  dot.style.transform = 'translate(-50%,-50%)';
  dot.style.zIndex = 10000;
  document.body.appendChild(dot);

  document.addEventListener('mousemove', function(e) {
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
  });

  // Pulsating effect for interactable elements
  let pulseActive = false;
  function isInteractable(el) {
    while (el) {
      if (el.tagName === 'A' || el.tagName === 'BUTTON' ||
         (el.classList && (
            el.classList.contains('member-card') ||
            el.classList.contains('scroll-indicator')
         ))
      ) return true;
      el = el.parentElement;
    }
    return false;
  }
  
  document.addEventListener('mousemove', function(e) {
    if (isInteractable(e.target)) {
      if (!pulseActive) {
        pulseActive = true;
        dot.style.animation = 'cursor-pulse 0.38s ease-in-out';
        setTimeout(() => {
          dot.style.animation = '';
          pulseActive = false;
        }, 380);
      }
    }(() => {
  const intro = document.querySelector('.intro-screen');
  const team = document.querySelector('.team-section');
  const mainTitle = document.querySelector('.main-title');
  const scrollIndicator = document.querySelector('.scroll-indicator');

  let startY = null;
  let currentY = 0;
  const maxTranslate = -window.innerHeight;

  const resistanceFactor = 0.3;
  let isDragging = false;
  let isUnlocked = false;

  const clamp = (num, min, max) => Math.min(Math.max(num, min), max);

  function addDragFeedback() {
    const progress = Math.abs(currentY) / Math.abs(maxTranslate);
    
    const scale = 1 - progress * 0.1;
    const rotation = progress * 5;
    mainTitle.style.transform = `scale(${scale}) rotate(${rotation}deg)`;
    
    const indicatorOpacity = 0.6 - progress * 0.4;
    const indicatorY = progress * 20;
    scrollIndicator.style.opacity = indicatorOpacity;
    scrollIndicator.style.transform = `translateY(${indicatorY}px)`;
    
    const blur = progress * 15;
    intro.style.filter = `blur(${blur}px)`;
  }

  function resetDragFeedback() {
    mainTitle.style.transform = '';
    scrollIndicator.style.opacity = '';
    scrollIndicator.style.transform = '';
    intro.style.filter = '';
  }

  function showTeamSection() {
    team.style.opacity = 1;
    team.style.pointerEvents = "auto";
    team.scrollTop = 0;
    intro.style.pointerEvents = "none";
    
    // Force focus without user interaction by making it focusable first
    team.setAttribute('tabindex', '-1');
    team.focus();
    
    // Remove tabindex after focusing to prevent tab navigation issues
    setTimeout(() => {
      team.removeAttribute('tabindex');
    }, 100);
    
    animateTeamCards();
  }

  function updateUI() {
    intro.style.transform = `translateY(${currentY}px)`;
    intro.style.opacity = Math.max(0, 1 + currentY / window.innerHeight);

    if (isDragging) {
      addDragFeedback();
    }

    if (currentY <= maxTranslate + 5) {
      showTeamSection();
    } else {
      team.style.opacity = 0;
      team.style.pointerEvents = "none";
      intro.style.pointerEvents = "auto";
    }
  }

  function animateTeamCards() {
    const cards = document.querySelectorAll('.member-card');
    cards.forEach((card, index) => {
      card.style.setProperty('--card-index', index);
      card.style.animationDelay = `${index * 0.1}s`;
      card.classList.add('fade-enter-active');
    });
  }

  function unlockSequence() {
    currentY = maxTranslate;
    isUnlocked = true;
    intro.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.6s ease, filter 0.5s ease';
    updateUI();
    
    document.body.style.filter = 'brightness(1.2)';
    setTimeout(() => {
      document.body.style.filter = '';
    }, 150);
    
    resetDragFeedback();
    
    setTimeout(() => {
      intro.style.transition = '';
    }, 800);
  }

  function lockSequence() {
    isUnlocked = false;
    intro.style.transition = 'transform 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94), opacity 0.6s ease, filter 0.5s ease';
    currentY = 0;
    updateUI();
    
    resetDragFeedback();
    
    mainTitle.style.animation = 'none';
    setTimeout(() => {
      mainTitle.style.animation = '';
    }, 50);
    
    setTimeout(() => {
      intro.style.transition = '';
    }, 800);
  }

  function onDragStart(e) {
    if (isUnlocked) return;
    isDragging = true;
    intro.classList.add('dragging');
    startY = e.touches ? e.touches[0].clientY : e.clientY;
    
    intro.style.transform += ' scale(0.98)';
  }

  function onDragMove(e) {
    if (!isDragging || isUnlocked) return;
    e.preventDefault();
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    const delta = y - startY;
    startY = y;

    let nextY = currentY + delta * resistanceFactor;
    if (nextY > 0) nextY *= 0.3;
    if (nextY < maxTranslate) nextY = maxTranslate + (nextY - maxTranslate) * 0.3;

    currentY = clamp(nextY, maxTranslate - 100, 100);
    updateUI();
  }

  function onDragEnd() {
    if (isUnlocked) return;
    isDragging = false;
    intro.classList.remove('dragging');
    
    intro.style.transform = intro.style.transform.replace(' scale(0.98)', '');

    if (currentY < maxTranslate / 2) {
      unlockSequence();
    } else {
      currentY = 0;
      intro.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease, filter 0.4s ease';
      updateUI();
      resetDragFeedback();
      setTimeout(() => {
        intro.style.transition = '';
      }, 600);
    }
  }

  // Touch & Mouse Events for intro screen
  intro.addEventListener('touchstart', onDragStart, { passive: false });
  intro.addEventListener('touchmove', onDragMove, { passive: false });
  intro.addEventListener('touchend', onDragEnd);

  intro.addEventListener('mousedown', (e) => {
    e.preventDefault();
    onDragStart(e);
  });
  
  document.addEventListener('mousemove', (e) => {
    if (!isUnlocked) onDragMove(e);
  });
  document.addEventListener('mouseup', (e) => {
    if (!isUnlocked) onDragEnd(e);
  });

  // SIMPLIFIED WHEEL HANDLING
  let wheelTimeout;
  let wheelVelocity = 0;
  
  // Handle wheel events on intro screen
  intro.addEventListener('wheel', (e) => {
    if (isUnlocked) return;
    e.preventDefault();
    e.stopPropagation();
    
    const delta = e.deltaY;
    wheelVelocity += delta * 0.5;
    wheelVelocity = clamp(wheelVelocity, -50, 50);
    
    let nextY = currentY - wheelVelocity;
    currentY = clamp(nextY, maxTranslate - 100, 100);
    updateUI();

    clearTimeout(wheelTimeout);
    wheelTimeout = setTimeout(() => {
      wheelVelocity *= 0.8;
      
      if (Math.abs(wheelVelocity) < 1) {
        wheelVelocity = 0;
        if (currentY < maxTranslate / 2) {
          unlockSequence();
        } else {
          currentY = 0;
          intro.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease, filter 0.4s ease';
          updateUI();
          resetDragFeedback();
          setTimeout(() => {
            intro.style.transition = '';
          }, 600);
        }
      }
    }, 50);
  }, { passive: false });

  // Alternative approach - make team container always receive wheel events
  let teamWheelHandler = (e) => {
    if (!isUnlocked) return;
    
    // Check if we're at the top and scrolling up
    const isAtTop = team.scrollTop <= 10;
    const isScrollingUp = e.deltaY < 0;
    
    if (isAtTop && isScrollingUp) {
      e.preventDefault();
      e.stopPropagation();
      
      team.style.transform = 'scale(1.02)';
      team.style.filter = 'brightness(1.1)';
      
      setTimeout(() => {
        team.style.transform = '';
        team.style.filter = '';
        lockSequence();
      }, 100);
    }
  };

  // Attach wheel event to multiple elements to ensure it's caught
  team.addEventListener('wheel', teamWheelHandler, { passive: false });
  
  // Also attach to the team container
  const teamContainer = document.querySelector('.team-container');
  if (teamContainer) {
    teamContainer.addEventListener('wheel', teamWheelHandler, { passive: false });
  }

  // Enhanced global backup - listen on document body
  document.body.addEventListener('wheel', (e) => {
    if (!isUnlocked) return;
    
    // Only handle if the mouse is over the team section
    const elementUnderMouse = document.elementFromPoint(e.clientX || window.innerWidth/2, e.clientY || window.innerHeight/2);
    const isOverTeam = elementUnderMouse && (elementUnderMouse === team || team.contains(elementUnderMouse));
    
    if (isOverTeam) {
      const isAtTop = team.scrollTop <= 10;
      const isScrollingUp = e.deltaY < 0;
      
      if (isAtTop && isScrollingUp) {
        e.preventDefault();
        e.stopPropagation();
        
        team.style.transform = 'scale(1.02)';
        team.style.filter = 'brightness(1.1)';
        
        setTimeout(() => {
          team.style.transform = '';
          team.style.filter = '';
          lockSequence();
        }, 100);
      }
    }
  }, { passive: false });

  // Enhanced touch handling for team section - KEEP AS IS
  let teamTouchStartY = null;
  let teamTouchStartTime = null;
  
  team.addEventListener('touchstart', (e) => {
    if (!isUnlocked) return;
    teamTouchStartY = e.touches[0].clientY;
    teamTouchStartTime = Date.now();
  }, { passive: true });

  team.addEventListener('touchmove', (e) => {
    if (!isUnlocked || team.scrollTop > 5) return;
    
    const currentTouchY = e.touches[0].clientY;
    const deltaY = currentTouchY - teamTouchStartY;
    const deltaTime = Date.now() - teamTouchStartTime;
    
    if (deltaY > 30) {
      team.style.transform = `translateY(${Math.min(deltaY * 0.2, 20)}px)`;
      team.style.filter = `brightness(${1 + deltaY * 0.002})`;
    }
    
    if (deltaY > 100 && deltaTime < 800) {
      e.preventDefault();
      team.style.transform = '';
      team.style.filter = '';
      lockSequence();
    }
  }, { passive: false });

  team.addEventListener('touchend', () => {
    team.style.transition = 'transform 0.3s ease, filter 0.3s ease';
    team.style.transform = '';
    team.style.filter = '';
    setTimeout(() => {
      team.style.transition = '';
    }, 300);
  });

  // Intersection Observer for card animations
  const cardObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'cardSlideUp 0.6s ease-out both';
      }
    });
  }, { threshold: 0.1 });

  // Observe all member cards
  document.querySelectorAll('.member-card').forEach(card => {
    cardObserver.observe(card);
  });

  // Initialize
  updateUI();
  
  // Add intro animation on page load
  setTimeout(() => {
    mainTitle.style.animation = 'titlePulse 2s ease-in-out infinite';
  }, 500);

  // Unlock team section if hash is #team, after DOM is ready
  if (window.location.hash === "#team") {
    setTimeout(() => {
      unlockSequence();
    }, 100);
  }
})();

// Enhanced cursor and particle system
document.addEventListener('DOMContentLoaded', function () {
  // Particle canvas
  const particleCanvas = document.createElement('canvas');
  particleCanvas.style.position = 'fixed';
  particleCanvas.style.pointerEvents = 'none';
  particleCanvas.style.left = 0;
  particleCanvas.style.top = 0;
  particleCanvas.style.width = '100vw';
  particleCanvas.style.height = '100vh';
  particleCanvas.style.zIndex = 9999;
  particleCanvas.width = window.innerWidth;
  particleCanvas.height = window.innerHeight;
  document.body.appendChild(particleCanvas);

  const ctx = particleCanvas.getContext('2d');
  let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let particles = [];

  function resizeCanvas() {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);

  function randomBetween(a, b) {
    return a + (b - a) * Math.random();
  }

  function Particle(x, y) {
    this.x = x;
    this.y = y;
    this.radius = randomBetween(2, 5);
    this.alpha = 1;
    this.dx = randomBetween(-1, 1);
    this.dy = randomBetween(-1, 1);
    const colors = [
      'rgba(74,144,226,0.9)', // Blue
      'rgba(46,204,113,0.85)' // Green
    ];
    this.color = colors[Math.floor(Math.random() * colors.length)];
  }

  Particle.prototype.draw = function () {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.restore();
  };

  Particle.prototype.update = function () {
    this.x += this.dx;
    this.y += this.dy;
    this.radius *= 0.96;
    this.alpha -= 0.025;
  };

  function animate() {
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    particles = particles.filter(p => p.alpha > 0 && p.radius > 0.5);
    for (const p of particles) {
      p.update();
      p.draw();
    }
    requestAnimationFrame(animate);
  }
  animate();

  document.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    for (let i = 0; i < 3; i++) {
      particles.push(new Particle(mouse.x, mouse.y));
    }
  });

  // Custom cursor dot
  const dot = document.createElement('div');
  dot.style.width = dot.style.height = '16px';
  dot.style.borderRadius = '50%';
  dot.style.position = 'fixed';
  dot.style.pointerEvents = 'none';
  dot.style.background = 'linear-gradient(135deg,#2ECC71 60%,#4A90E2 100%)';
  dot.style.boxShadow = '0 2px 10px 2px rgba(74,144,226,0.22)';
  dot.style.transform = 'translate(-50%,-50%)';
  dot.style.zIndex = 10000;
  document.body.appendChild(dot);

  document.addEventListener('mousemove', function(e) {
    dot.style.left = e.clientX + 'px';
    dot.style.top = e.clientY + 'px';
  });

  // Pulsating effect for interactable elements
  let pulseActive = false;
  function isInteractable(el) {
    while (el) {
      if (el.tagName === 'A' || el.tagName === 'BUTTON' ||
         (el.classList && (
            el.classList.contains('member-card') ||
            el.classList.contains('scroll-indicator')
         ))
      ) return true;
      el = el.parentElement;
    }
    return false;
  }
  
  document.addEventListener('mousemove', function(e) {
    if (isInteractable(e.target)) {
      if (!pulseActive) {
        pulseActive = true;
        dot.style.animation = 'cursor-pulse 0.38s ease-in-out';
        setTimeout(() => {
          dot.style.animation = '';
          pulseActive = false;
        }, 380);
      }
    }
  });
});
  });
});