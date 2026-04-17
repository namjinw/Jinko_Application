document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".nav-link");
  const buttons = document.querySelectorAll(".btn");
  const unavailableModal = document.getElementById("unavailableModal");
  const loginRequiredModal = document.getElementById("loginRequiredModal");

  const unavailableMenus = ["튜토리얼"];
  const loginRequiredMenus = [
    "Git 저장소 기록",
    "Git 저장소 공유",
    "GitHub 공유",
  ];

  navLinks.forEach((link) => {
    const linkText = link.textContent.trim();

    if (loginRequiredMenus.includes(linkText)) {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        if (loginRequiredModal) {
          loginRequiredModal.classList.add("active");
        }
      });
    } else if (unavailableMenus.includes(linkText)) {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        if (unavailableModal) {
          unavailableModal.classList.add("active");
        }
      });
    } else if (link.getAttribute("href")?.startsWith("#")) {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        navLinks.forEach((l) => l.classList.remove("active"));
        link.classList.add("active");
      });
    }
  });

  document.addEventListener("mousemove", (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;

    const blurs = document.querySelectorAll(".blur-circle");
    blurs.forEach((blur, index) => {
      const speed = (index + 1) * 30;
      blur.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
    });
  });

  if (unavailableModal) {
    unavailableModal.addEventListener("click", (e) => {
      if (e.target === unavailableModal) {
        unavailableModal.classList.remove("active");
      }
    });
  }

  if (loginRequiredModal) {
    loginRequiredModal.addEventListener("click", (e) => {
      if (e.target === loginRequiredModal) {
        loginRequiredModal.classList.remove("active");
      }
    });
  }

  buttons.forEach((btn) => {
    if (
      !btn.closest("form") &&
      !btn.getAttribute("onclick") &&
      !btn.getAttribute("href")
    ) {
      btn.addEventListener("click", () => {
        if (unavailableModal) {
          unavailableModal.classList.add("active");
        }
      });
    }
  });
});
