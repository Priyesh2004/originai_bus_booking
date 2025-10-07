
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    document.querySelectorAll('.animated-card').forEach(card => {
        card.classList.add('hidden');
        observer.observe(card);
    });



    const sliders = document.querySelectorAll('.slide-right');

  const slideObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1 });

  sliders.forEach(slide => {
    slideObserver.observe(slide);
  });

  // Function to animate counter
  function animateCounter(el, target) {
    let current = 0;
    const increment = Math.ceil(target / 100);
    const speed = 20; // ms per update

    const timer = setInterval(() => {
      current += increment;
      if (current >= target) {
        current = target;
        clearInterval(timer);
      }
      el.textContent = current.toLocaleString();
    }, speed);
  }

  // Trigger animation when in view
  function triggerCounters() {
    const counters = document.querySelectorAll(".count");
    const section = document.querySelector(".about-highlight");
    const sectionTop = section.getBoundingClientRect().top;
    const triggerPoint = window.innerHeight - 100;

    if (sectionTop < triggerPoint) {
      counters.forEach(counter => {
        const target = parseInt(counter.getAttribute("data-count"), 10);
        if (!counter.classList.contains("counted")) {
          animateCounter(counter, target);
          counter.classList.add("counted");
        }
      });
      window.removeEventListener("scroll", triggerCounters);
    }
  }

  window.addEventListener("scroll", triggerCounters);
  const aboutSection = document.querySelector('.about-highlight');
  function revealAbout() {
    if (aboutSection.getBoundingClientRect().top < window.innerHeight - 100) {
      aboutSection.classList.add('visible');
      window.removeEventListener('scroll', revealAbout);
    }
  }
  window.addEventListener('scroll', revealAbout);

 
  var swiper = new Swiper(".mySwiper", {
    slidesPerView: 3,
    spaceBetween: 30,
    loop: true,
    autoplay: {
      delay: 3000,
      disableOnInteraction: false,
    },
    breakpoints: {
      768: {
        slidesPerView: 1
      },
      1024: {
        slidesPerView: 2
      },
      1280: {
        slidesPerView: 3
      }
    }
  });


 