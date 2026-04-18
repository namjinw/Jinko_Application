document.addEventListener("DOMContentLoaded", () => {
  // 홈 화면에서 사용하는 주요 DOM 요소를 가져온다.
  const navLinks = document.querySelectorAll(".nav-link");
  const buttons = document.querySelectorAll(".btn");
  const startNowBtn = document.getElementById("startNowBtn");
  const goCodeBtn = document.getElementById("goCodeBtn");
  const unavailableModal = document.getElementById("unavailableModal");
  const loginRequiredModal = document.getElementById("loginRequiredModal");
  const unavailableModalCloseBtn = document.getElementById(
    "unavailableModalCloseBtn",
  );
  const loginRequiredModalCloseBtn = document.getElementById(
    "loginRequiredModalCloseBtn",
  );
  const handledButtons = new WeakSet();
  // 홈 CTA 버튼 이동 동작을 연결한다.
  if (startNowBtn) {
    startNowBtn.addEventListener("click", () => {
      location.href = "login.html";
    });
    handledButtons.add(startNowBtn);
  }

  if (goCodeBtn) {
    goCodeBtn.addEventListener("click", () => {
      location.href = "code.html";
    });
    handledButtons.add(goCodeBtn);
  }

  // 모달 내부 버튼으로 모달을 닫는다.
  if (unavailableModalCloseBtn) {
    unavailableModalCloseBtn.addEventListener("click", () => {
      unavailableModal?.classList.remove("active");
    });
    handledButtons.add(unavailableModalCloseBtn);
  }

  if (loginRequiredModalCloseBtn) {
    loginRequiredModalCloseBtn.addEventListener("click", () => {
      loginRequiredModal?.classList.remove("active");
    });
    handledButtons.add(loginRequiredModalCloseBtn);
  }

  // 메뉴별 동작 정책(준비중 / 로그인 필요)을 정의한다.
  const unavailableMenus = ["튜토리얼"];
  const loginRequiredMenus = [
    "Git 저장소 기록",
    "Git 저장소 공유",
    "GitHub 공유",
  ];

  // 헤더 메뉴 클릭 시 메뉴 타입에 따라 모달을 열거나 활성 상태를 변경한다.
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

  // 마우스 움직임에 맞춰 배경 블러 원형 요소를 패럴랙스처럼 이동시킨다.
  document.addEventListener("mousemove", (e) => {
    const x = e.clientX / window.innerWidth - 0.5;
    const y = e.clientY / window.innerHeight - 0.5;

    const blurs = document.querySelectorAll(".blur-circle");
    blurs.forEach((blur, index) => {
      const speed = (index + 1) * 30;
      blur.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
    });
  });

  // 모달 바깥 영역 클릭 시 준비중 모달을 닫는다.
  if (unavailableModal) {
    unavailableModal.addEventListener("click", (e) => {
      if (e.target === unavailableModal) {
        unavailableModal.classList.remove("active");
      }
    });
  }

  // 모달 바깥 영역 클릭 시 로그인 필요 모달을 닫는다.
  if (loginRequiredModal) {
    loginRequiredModal.addEventListener("click", (e) => {
      if (e.target === loginRequiredModal) {
        loginRequiredModal.classList.remove("active");
      }
    });
  }

  // 기본 버튼(폼/링크/인라인 핸들러 제외)은 준비중 모달을 띄운다.
  buttons.forEach((btn) => {
    if (!btn.closest("form") && !handledButtons.has(btn)) {
      btn.addEventListener("click", () => {
        if (unavailableModal) {
          unavailableModal.classList.add("active");
        }
      });
    }
  });
});
