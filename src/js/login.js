document.addEventListener("DOMContentLoaded", () => {
  // 로그인 페이지에서 사용하는 주요 DOM 요소를 연결한다.
  const loginForm = document.getElementById("loginForm");
  const loginModal = document.getElementById("loginModal");
  const loginModalClose = document.getElementById("loginModalClose");
  const loginBackBtn = document.getElementById("loginBackBtn");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const usernameError = document.getElementById("usernameError");
  const passwordError = document.getElementById("passwordError");
  // 상단 Home 버튼은 현재 페이지를 히스토리에 남기지 않고 이동한다.
  if (loginBackBtn) {
    loginBackBtn.addEventListener("click", (event) => {
      event.preventDefault();
      location.replace("index.html");
    });
  }

  // 로그인 성공(시뮬레이션) 모달을 연다.
  function openModal() {
    if (loginModal) {
      loginModal.classList.add("active");
      document.body.classList.add("modal-open");
    }
  }

  // 로그인 모달을 닫는다.
  function closeModal() {
    if (loginModal) {
      loginModal.classList.remove("active");
      document.body.classList.remove("modal-open");
    }
  }

  // 특정 입력 필드를 에러 상태로 표시하고 메시지를 출력한다.
  function setFieldError(input, errorEl, message) {
    if (input) {
      input.classList.add("input-invalid");
      input.setAttribute("aria-invalid", "true");
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  // 특정 입력 필드의 에러 상태 및 메시지를 초기화한다.
  function clearFieldError(input, errorEl) {
    if (input) {
      input.classList.remove("input-invalid");
      input.removeAttribute("aria-invalid");
    }
    if (errorEl) {
      errorEl.textContent = "";
    }
  }

  // 로그인 폼의 필수 입력값을 검사한다.
  function validateLoginForm() {
    let isValid = true;

    const username = usernameInput?.value.trim() || "";
    const password = passwordInput?.value.trim() || "";

    if (!username) {
      setFieldError(
        usernameInput,
        usernameError,
        "유저 이름또는 이메일을 입력해주세요",
      );
      isValid = false;
    } else {
      clearFieldError(usernameInput, usernameError);
    }

    if (!password) {
      setFieldError(passwordInput, passwordError, "비밀번호를 입력해주세요");
      isValid = false;
    } else {
      clearFieldError(passwordInput, passwordError);
    }

    return isValid;
  }

  // 사용자가 입력을 시작하면 해당 필드의 에러를 즉시 해제한다.
  [usernameInput, passwordInput].forEach((input) => {
    if (!input) return;

    input.addEventListener("input", () => {
      if (input.value.trim()) {
        if (input === usernameInput) {
          clearFieldError(usernameInput, usernameError);
        }
        if (input === passwordInput) {
          clearFieldError(passwordInput, passwordError);
        }
      }
    });
  });

  // 폼 제출 시 기본 동작을 막고 유효성 검사 후 모달을 연다.
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!validateLoginForm()) {
        return;
      }

      openModal();
    });
  }

  // 모달 배경 클릭 시 모달을 닫는다.
  if (loginModal) {
    loginModal.addEventListener("click", (e) => {
      if (e.target === loginModal) {
        closeModal();
      }
    });
  }

  // 닫기 버튼 클릭 시 모달을 닫는다.
  if (loginModalClose) {
    loginModalClose.addEventListener("click", closeModal);
  }
});
