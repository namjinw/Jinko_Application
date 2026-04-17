document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const loginModal = document.getElementById("loginModal");
  const loginModalClose = document.getElementById("loginModalClose");
  const usernameInput = document.getElementById("username");
  const passwordInput = document.getElementById("password");
  const usernameError = document.getElementById("usernameError");
  const passwordError = document.getElementById("passwordError");

  function openModal() {
    if (loginModal) {
      loginModal.classList.add("active");
    }
  }

  function closeModal() {
    if (loginModal) {
      loginModal.classList.remove("active");
    }
  }

  function setFieldError(input, errorEl, message) {
    if (input) {
      input.classList.add("input-invalid");
      input.setAttribute("aria-invalid", "true");
    }
    if (errorEl) {
      errorEl.textContent = message;
    }
  }

  function clearFieldError(input, errorEl) {
    if (input) {
      input.classList.remove("input-invalid");
      input.removeAttribute("aria-invalid");
    }
    if (errorEl) {
      errorEl.textContent = "";
    }
  }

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

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!validateLoginForm()) {
        return;
      }

      openModal();
    });
  }

  if (loginModal) {
    loginModal.addEventListener("click", (e) => {
      if (e.target === loginModal) {
        closeModal();
      }
    });
  }

  if (loginModalClose) {
    loginModalClose.addEventListener("click", closeModal);
  }
});
