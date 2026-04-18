document.addEventListener("DOMContentLoaded", () => {
  // 코드 에디터에 필요한 주요 DOM 요소를 연결한다.
  const codeInput = document.getElementById("codeInput");
  const editorWrapper = document.getElementById("editorWrapper");
  const highlightLayer = document.getElementById("highlightLayer");
  const autocompleteList = document.getElementById("autocompleteList");
  const downloadBtn = document.getElementById("downloadBtn");
  const copyBtn = document.getElementById("copyBtn");
  const fileImportDock = document.getElementById("fileImportDock");
  const fileImportToggle = document.getElementById("fileImportToggle");
  const fileImportAction = document.getElementById("fileImportAction");
  const fileInput = document.getElementById("fileInput");
  const runBtn = document.getElementById("runBtn");
  const outputPanel = document.getElementById("outputPanel");
  const outputResizer = document.getElementById("outputResizer");
  const outputContent = document.getElementById("outputContent");
  const closeOutputBtn = document.getElementById("closeOutputBtn");
  const copyToast = document.getElementById("copyToast");
  const dragCounter = { value: 0 };
  let copyToastTimer = null;
  const OUTPUT_PANEL_DEFAULT_HEIGHT = 240;

  // 출력 패널의 열림 상태/높이에 맞춰 편집기 하단 여백 CSS 변수를 동기화한다.
  function syncOutputPanelOffset() {
    const currentHeight = outputPanel?.classList.contains("open")
      ? Math.max(outputPanel.offsetHeight, OUTPUT_PANEL_DEFAULT_HEIGHT)
      : 0;

    document.documentElement.style.setProperty(
      "--output-panel-offset",
      `${currentHeight}px`,
    );
  }

  // 현재 에디터 코드를 Kotlin 파일로 다운로드한다.
  function downloadKotlinFile() {
    const blob = new Blob([codeInput.value], {
      type: "text/x-kotlin;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "main.kt";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  // 파일 불러오기 도크를 연다.
  function openFileImportDock() {
    fileImportDock?.classList.add("open");
    fileImportToggle?.setAttribute("aria-expanded", "true");
  }

  // 파일 불러오기 도크를 닫는다.
  function closeFileImportDock() {
    fileImportDock?.classList.remove("open");
    fileImportToggle?.setAttribute("aria-expanded", "false");
  }

  // 파일 불러오기 도크의 열림/닫힘 상태를 토글한다.
  function toggleFileImportDock() {
    if (!fileImportDock) {
      return;
    }

    if (fileImportDock.classList.contains("open")) {
      closeFileImportDock();
    } else {
      openFileImportDock();
    }
  }

  // 파일 선택 다이얼로그를 열고 도크를 닫는다.
  function openFilePicker() {
    if (!fileInput) {
      return;
    }

    fileInput.value = "";
    fileInput.click();
    closeFileImportDock();
  }

  // 에디터 코드를 클립보드로 복사한다(Clipboard API 우선, 실패 시 폴백).
  async function copyCodeToClipboard() {
    const code = codeInput.value;

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(code);
      return;
    }

    const tempTextArea = document.createElement("textarea");
    tempTextArea.value = code;
    tempTextArea.setAttribute("readonly", "");
    tempTextArea.style.position = "fixed";
    tempTextArea.style.left = "-9999px";
    document.body.appendChild(tempTextArea);
    tempTextArea.select();
    document.execCommand("copy");
    tempTextArea.remove();
  }

  // 코드 복사 완료 토스트를 잠시 표시한다.
  function showCopyToast() {
    if (!copyToast) {
      return;
    }

    copyToast.classList.add("show");
    if (copyToastTimer) {
      window.clearTimeout(copyToastTimer);
    }
    copyToastTimer = window.setTimeout(() => {
      copyToast.classList.remove("show");
    }, 1800);
  }

  // 조건 평가식
  function isKotlinFile(file) {
    return (
      file &&
      (file.name.toLowerCase().endsWith(".kt") ||
        file.type === "text/x-kotlin" ||
        file.type === "text/plain" ||
        file.type === "application/octet-stream")
    );
  }

  // 코틀린 파일만 되게끔 하고, 읽어서 에디터에 넣어준다.
  function loadKotlinFile(file) {
    if (!isKotlinFile(file)) {
      alert(".kt 파일만 불러올 수 있습니다.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      codeInput.value = content;
      syncHighlight();
      updateAutocomplete();
      codeInput.focus();
      codeInput.setSelectionRange(
        codeInput.value.length,
        codeInput.value.length,
      );
    };
    reader.readAsText(file, "utf-8");
  }

  // 자동완성에 사용할 Kotlin 관련 단어 목록이다.
  const KOTLIN_WORDS = [
    "abstract",
    "actual",
    "annotation",
    "as",
    "as?",
    "assert",
    "break",
    "by",
    "catch",
    "class",
    "companion",
    "const",
    "constructor",
    "continue",
    "crossinline",
    "data",
    "delegate",
    "do",
    "dynamic",
    "else",
    "enum",
    "expect",
    "external",
    "false",
    "field",
    "file",
    "final",
    "finally",
    "for",
    "fun",
    "get",
    "if",
    "import",
    "in",
    "infix",
    "init",
    "inline",
    "inner",
    "interface",
    "internal",
    "is",
    "it",
    "lateinit",
    "noinline",
    "null",
    "object",
    "open",
    "operator",
    "out",
    "override",
    "package",
    "param",
    "private",
    "property",
    "protected",
    "public",
    "receiver",
    "reified",
    "return",
    "sealed",
    "set",
    "setparam",
    "super",
    "suspend",
    "tailrec",
    "this",
    "throw",
    "true",
    "try",
    "typealias",
    "typeof",
    "val",
    "var",
    "vararg",
    "when",
    "where",
    "while",
    "yield",
    "Int",
    "Long",
    "Float",
    "Double",
    "Boolean",
    "String",
    "Char",
    "Byte",
    "Short",
    "UInt",
    "ULong",
    "UByte",
    "UShort",
    "Array",
    "List",
    "MutableList",
    "Set",
    "MutableSet",
    "Map",
    "MutableMap",
    "HashMap",
    "HashSet",
    "ArrayList",
    "Pair",
    "Triple",
    "Unit",
    "Any",
    "Nothing",
    "Result",
    "println",
    "print",
    "readLine",
    "toString",
    "toInt",
    "toLong",
    "toDouble",
    "toFloat",
    "let",
    "run",
    "apply",
    "also",
    "with",
    "takeIf",
    "takeUnless",
    "repeat",
    "filter",
    "map",
    "forEach",
    "first",
    "last",
    "find",
    "count",
    "sum",
    "sortedBy",
    "groupBy",
    "mutableListOf",
    "listOf",
    "setOf",
    "mapOf",
    "emptyList",
    "emptyMap",
    "emptySet",
    "substring",
    "length",
    "indices",
    "until",
    "downTo",
    "step",
  ];

  // 문법 하이라이트용 Kotlin 키워드 목록이다.
  const KEYWORDS = [
    "abstract",
    "actual",
    "annotation",
    "as",
    "break",
    "by",
    "catch",
    "class",
    "companion",
    "const",
    "constructor",
    "continue",
    "crossinline",
    "data",
    "do",
    "else",
    "enum",
    "expect",
    "external",
    "false",
    "final",
    "finally",
    "for",
    "fun",
    "if",
    "import",
    "in",
    "infix",
    "init",
    "inline",
    "inner",
    "interface",
    "internal",
    "is",
    "lateinit",
    "noinline",
    "null",
    "object",
    "open",
    "operator",
    "out",
    "override",
    "package",
    "private",
    "protected",
    "public",
    "reified",
    "return",
    "sealed",
    "suspend",
    "tailrec",
    "this",
    "throw",
    "true",
    "try",
    "typealias",
    "val",
    "var",
    "vararg",
    "when",
    "where",
    "while",
  ];

  // 자동완성 선택 상태와 현재 보이는 추천 목록을 저장한다.
  let selectedIndex = -1;
  let visibleSuggestions = [];

  // 편집기 초기 예시 코드.
  codeInput.value = [
    "fun main() {",
    '    val name = "Jinko"',
    "    // Kotlin IDE playground",
    '    println("Hello, $name")',
    "}",
  ].join("\n");

  // HTML 특수문자를 안전하게 바꿔서 하이라이트 마크업이 깨지지 않게 한다.
  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // 입력 문자열을 span 태그가 포함된 HTML로 바꿔서 색상 하이라이트를 만든다.
  function highlightCode(rawCode) {
    let code = rawCode;
    const placeholders = [];
    const declarationPlaceholders = [];

    // 특정 패턴을 먼저 치환해 두고, 이후 다른 정규식이 HTML 태그를 망가뜨리지 않게 한다.
    function stash(regex, className) {
      code = code.replace(regex, (match) => {
        const token = `__TOKEN_${placeholders.length}__`;
        placeholders.push(
          `<span class="${className}">${escapeHtml(match)}</span>`,
        );
        return token;
      });
    }

    stash(/\/\*[\s\S]*?\*\//g, "syntax-comment");
    stash(/\/\/.*$/gm, "syntax-comment");
    stash(
      /"""[\s\S]*?"""|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
      "syntax-string",
    );

    code = escapeHtml(code);

    code = code.replace(
      /\b(val|var)(\s+)([A-Za-z_][A-Za-z0-9_]*)/g,
      (_m, decl, space, varName) => {
        const token = `__DECL_${declarationPlaceholders.length}__`;
        declarationPlaceholders.push(
          `<span class="syntax-keyword">${decl}</span>${space}<span class="syntax-variable">${varName}</span>`,
        );
        return token;
      },
    );

    const keywordRegex = new RegExp(`\\b(${KEYWORDS.join("|")})\\b`, "g");
    code = code.replace(keywordRegex, '<span class="syntax-keyword">$1</span>');

    code = code.replace(
      /\b([A-Za-z_][A-Za-z0-9_]*)(?=\s*\()/g,
      '<span class="syntax-function">$1</span>',
    );

    code = code.replace(
      /__DECL_(\d+)__/g,
      (_m, idx) => declarationPlaceholders[Number(idx)],
    );

    code = code.replace(
      /__TOKEN_(\d+)__/g,
      (_m, idx) => placeholders[Number(idx)],
    );
    return code + "\n";
  }

  // 입력이 바뀔 때마다 오른쪽 하이라이트 레이어를 다시 그린다.
  function syncHighlight() {
    highlightLayer.innerHTML = highlightCode(codeInput.value);
  }

  // 스크롤 위치를 하이라이트 레이어와 맞춘다.
  function syncScroll() {
    highlightLayer.scrollTop = codeInput.scrollTop;
    highlightLayer.scrollLeft = codeInput.scrollLeft;
  }

  // 커서 위치에 문자열을 삽입하는 공통 함수.
  function insertTextAtCursor(insertText, cursorShift = 0) {
    const start = codeInput.selectionStart;
    const end = codeInput.selectionEnd;
    const current = codeInput.value;

    codeInput.value = current.slice(0, start) + insertText + current.slice(end);
    const nextPosition = start + insertText.length + cursorShift;
    codeInput.setSelectionRange(nextPosition, nextPosition);

    syncHighlight();
    updateAutocomplete();
  }

  // 현재 커서 앞에서 자동완성 기준이 되는 단어 접두어를 읽는다.
  function getCurrentPrefix() {
    const cursor = codeInput.selectionStart;
    const beforeCursor = codeInput.value.slice(0, cursor);
    const match = beforeCursor.match(/[A-Za-z_][A-Za-z0-9_]*$/);
    return match ? match[0] : "";
  }

  // 현재 커서 위치를 기준으로 자동완성 팝업의 좌표를 계산한다.
  function getCaretCoordinates() {
    const div = document.createElement("div");
    const style = window.getComputedStyle(codeInput);
    const properties = [
      "boxSizing",
      "width",
      "height",
      "overflowX",
      "overflowY",
      "borderTopWidth",
      "borderRightWidth",
      "borderBottomWidth",
      "borderLeftWidth",
      "paddingTop",
      "paddingRight",
      "paddingBottom",
      "paddingLeft",
      "fontStyle",
      "fontVariant",
      "fontWeight",
      "fontStretch",
      "fontSize",
      "fontSizeAdjust",
      "lineHeight",
      "fontFamily",
      "textAlign",
      "textTransform",
      "textIndent",
      "textDecoration",
      "letterSpacing",
      "wordSpacing",
      "tabSize",
      "MozTabSize",
    ];

    div.style.position = "absolute";
    div.style.visibility = "hidden";
    div.style.left = "0";
    div.style.top = "0";
    div.style.width = `${codeInput.clientWidth}px`;
    div.style.whiteSpace = "pre-wrap";
    div.style.wordWrap = "break-word";

    properties.forEach((prop) => {
      div.style[prop] = style[prop];
    });

    const cursor = codeInput.selectionStart;
    div.textContent = codeInput.value.slice(0, cursor);

    const span = document.createElement("span");
    span.textContent = codeInput.value.slice(cursor) || ".";
    div.appendChild(span);
    editorWrapper.appendChild(div);

    const lineHeight =
      parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.6;
    const top = span.offsetTop - codeInput.scrollTop + lineHeight + 4;
    const left = span.offsetLeft - codeInput.scrollLeft;

    editorWrapper.removeChild(div);
    return { top, left };
  }

  // 자동완성 목록을 숨기고 상태를 초기화한다.
  function hideAutocomplete() {
    autocompleteList.hidden = true;
    autocompleteList.innerHTML = "";
    visibleSuggestions = [];
    selectedIndex = -1;
  }

  // 현재 후보 목록을 화면에 렌더링한다.
  function renderAutocomplete() {
    if (!visibleSuggestions.length) {
      hideAutocomplete();
      return;
    }

    autocompleteList.innerHTML = "";

    visibleSuggestions.forEach((word, index) => {
      const item = document.createElement("li");
      item.className = `autocomplete-item${index === selectedIndex ? " active" : ""}`;
      item.textContent = word;
      item.addEventListener("mousedown", (event) => {
        event.preventDefault();
        applySuggestion(word);
      });
      autocompleteList.appendChild(item);
    });

    const { top, left } = getCaretCoordinates();
    const maxLeft = Math.max(
      8,
      editorWrapper.clientWidth - autocompleteList.offsetWidth - 8,
    );
    const clampedLeft = Math.min(maxLeft, Math.max(8, left));
    autocompleteList.style.top = `${Math.max(8, top)}px`;
    autocompleteList.style.left = `${clampedLeft}px`;
    autocompleteList.hidden = false;
  }

  // 선택된 자동완성 단어를 현재 접두어 자리에 넣는다.
  function applySuggestion(word) {
    const prefix = getCurrentPrefix();
    if (!prefix) {
      hideAutocomplete();
      return;
    }

    const cursor = codeInput.selectionStart;
    const start = cursor - prefix.length;
    const current = codeInput.value;
    codeInput.value = current.slice(0, start) + word + current.slice(cursor);
    codeInput.setSelectionRange(start + word.length, start + word.length);

    syncHighlight();
    hideAutocomplete();
  }

  // 현재 접두어와 일치하는 Kotlin 단어만 골라 자동완성 후보를 갱신한다.
  function updateAutocomplete() {
    const prefix = getCurrentPrefix();
    if (!prefix) {
      hideAutocomplete();
      return;
    }

    const previousSelectedWord = visibleSuggestions[selectedIndex];
    visibleSuggestions = KOTLIN_WORDS.filter(
      (word) =>
        word.toLowerCase().startsWith(prefix.toLowerCase()) && word !== prefix,
    ).slice(0, 10);

    if (!visibleSuggestions.length) {
      hideAutocomplete();
      return;
    }

    if (previousSelectedWord) {
      const keepIndex = visibleSuggestions.indexOf(previousSelectedWord);
      selectedIndex = keepIndex >= 0 ? keepIndex : 0;
    } else {
      selectedIndex = 0;
    }
    renderAutocomplete();
  }

  // 실행 버튼은 준비 중인 기능입니다.
  function executeCode() {
    outputContent.textContent = "준비 중인 기능입니다.";
    outputPanel.classList.add("open");
    syncOutputPanelOffset();
  }

  // 결과창은 드래그해서 높이를 바꿀 수 있게 만든다.
  function setupOutputResizer() {
    let resizing = false;
    let activePointerId = null;

    const startResize = (event) => {
      resizing = true;
      activePointerId = event.pointerId ?? null;
      document.body.style.userSelect = "none";
      outputPanel.classList.add("open");
      syncOutputPanelOffset();
      if (event.currentTarget?.setPointerCapture && activePointerId !== null) {
        event.currentTarget.setPointerCapture(activePointerId);
      }
    };

    const updateResize = (clientY) => {
      if (!resizing) {
        return;
      }

      const minHeight = 140;
      const maxHeight = Math.floor(window.innerHeight * 0.8);
      const nextHeight = window.innerHeight - clientY;
      const clamped = Math.min(maxHeight, Math.max(minHeight, nextHeight));
      outputPanel.style.height = `${clamped}px`;
      outputPanel.classList.add("open");
      syncOutputPanelOffset();
    };

    const endResize = (event) => {
      if (!resizing) {
        return;
      }

      resizing = false;
      document.body.style.userSelect = "";
      if (
        event?.currentTarget?.releasePointerCapture &&
        activePointerId !== null
      ) {
        try {
          event.currentTarget.releasePointerCapture(activePointerId);
        } catch (error) {
          // ignore
        }
      }
      activePointerId = null;
      syncOutputPanelOffset();
    };

    outputResizer.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      startResize(event);
    });

    document.addEventListener("pointermove", (event) => {
      if (!resizing) {
        return;
      }

      updateResize(event.clientY);
    });

    document.addEventListener("pointerup", endResize);
    document.addEventListener("pointercancel", endResize);
  }

  // 에디터 입력 이벤트: 탭, 자동 괄호, 자동완성 선택 등을 처리한다.
  codeInput.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      insertTextAtCursor("    ");
      return;
    }

    if (!autocompleteList.hidden) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        selectedIndex = (selectedIndex + 1) % visibleSuggestions.length;
        renderAutocomplete();
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        selectedIndex =
          (selectedIndex - 1 + visibleSuggestions.length) %
          visibleSuggestions.length;
        renderAutocomplete();
        return;
      }

      if (event.key === "Enter") {
        event.preventDefault();
        const suggestion = visibleSuggestions[selectedIndex];
        if (suggestion) {
          applySuggestion(suggestion);
        }
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        hideAutocomplete();
        return;
      }
    }

    const pairMap = {
      "(": ")",
      "{": "}",
      "[": "]",
      '"': '"',
      "'": "'",
    };

    if (pairMap[event.key]) {
      event.preventDefault();
      const closeChar = pairMap[event.key];
      insertTextAtCursor(`${event.key}${closeChar}`, -1);
      return;
    }

    if (event.key === "Enter") {
      const start = codeInput.selectionStart;
      const text = codeInput.value;
      const lineStart = text.lastIndexOf("\n", start - 1) + 1;
      const currentLine = text.slice(lineStart, start);
      const indentMatch = currentLine.match(/^[\t ]*/);
      const baseIndent = indentMatch ? indentMatch[0] : "";
      const prevChar = text[start - 1];
      const nextChar = text[start];

      event.preventDefault();

      if (prevChar === "{" && nextChar === "}") {
        const innerIndent = `${baseIndent}    `;
        insertTextAtCursor(
          `\n${innerIndent}\n${baseIndent}`,
          -(baseIndent.length + 1),
        );
        return;
      }

      insertTextAtCursor(`\n${baseIndent}`);
      return;
    }
  });

  // 입력될 때마다 하이라이트와 자동완성을 새로 계산한다.
  codeInput.addEventListener("input", () => {
    syncHighlight();
    updateAutocomplete();
  });

  // 스크롤, 클릭, 키보드 이동 때 팝업 위치와 후보를 맞춘다.
  codeInput.addEventListener("scroll", syncScroll);
  codeInput.addEventListener("click", updateAutocomplete);
  codeInput.addEventListener("keyup", (event) => {
    if (
      !autocompleteList.hidden &&
      ["ArrowDown", "ArrowUp", "Enter", "Escape", "Tab"].includes(event.key)
    ) {
      return;
    }
    updateAutocomplete();
  });

  document.addEventListener("keydown", (event) => {
    if (
      (event.ctrlKey || event.metaKey) &&
      event.shiftKey &&
      event.key.toLowerCase() === "s"
    ) {
      event.preventDefault();
      downloadKotlinFile();
    }
  });

  // 문서 전체 기본 드래그/드롭 동작을 막아 브라우저의 파일 열림을 방지한다.
  document.addEventListener("dragover", (event) => {
    if (event.dataTransfer?.types?.includes("Files")) {
      event.preventDefault();
    }
  });

  document.addEventListener("drop", (event) => {
    if (event.dataTransfer?.types?.includes("Files")) {
      event.preventDefault();
    }
  });

  // 에디터 영역 드래그 앤 드롭으로 .kt 파일을 불러온다.
  editorWrapper.addEventListener("dragenter", (event) => {
    event.preventDefault();
    dragCounter.value += 1;
    editorWrapper.classList.add("drag-over");
  });

  editorWrapper.addEventListener("dragover", (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  });

  editorWrapper.addEventListener("dragleave", (event) => {
    event.preventDefault();
    dragCounter.value = Math.max(0, dragCounter.value - 1);
    if (dragCounter.value === 0) {
      editorWrapper.classList.remove("drag-over");
    }
  });

  editorWrapper.addEventListener("drop", (event) => {
    event.preventDefault();
    dragCounter.value = 0;
    editorWrapper.classList.remove("drag-over");

    const file = event.dataTransfer.files?.[0];
    if (file) {
      loadKotlinFile(file);
    }
  });

  // 포커스를 잃으면 잠깐 후 자동완성 목록을 닫는다.
  codeInput.addEventListener("blur", () => {
    setTimeout(hideAutocomplete, 120);
  });

  // 화면 버튼과 결과창 닫기 버튼 연결.
  downloadBtn?.addEventListener("click", downloadKotlinFile);
  copyBtn?.addEventListener("click", async () => {
    try {
      await copyCodeToClipboard();
      showCopyToast();
    } catch (error) {
      console.error("코드 복사 실패:", error);
    }
  });
  fileImportToggle?.addEventListener("click", toggleFileImportDock);
  fileImportAction?.addEventListener("click", openFilePicker);
  fileInput?.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (file) {
      loadKotlinFile(file);
    }
  });
  document.addEventListener("click", (event) => {
    if (
      fileImportDock &&
      fileImportDock.classList.contains("open") &&
      !fileImportDock.contains(event.target)
    ) {
      closeFileImportDock();
    }
  });

  // 출력 패널 관련 전역 이벤트를 연결한다.
  window.addEventListener("resize", syncOutputPanelOffset);
  runBtn.addEventListener("click", executeCode);
  closeOutputBtn.addEventListener("click", () => {
    outputPanel.classList.remove("open");
    outputPanel.style.height = "";
    syncOutputPanelOffset();
  });

  // 초기 상태 세팅.
  setupOutputResizer();
  syncHighlight();
  syncOutputPanelOffset();
});

// 코드 페이지 헤더 메뉴 동작(준비중/로그인 필요 모달) 처리
document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".header-menu .nav-link");
  const unavailableModal = document.getElementById("unavailableModal");
  const loginRequiredModal = document.getElementById("loginRequiredModal");
  const unavailableModalCloseBtn = document.getElementById(
    "unavailableModalCloseBtn",
  );
  const loginRequiredModalCloseBtn = document.getElementById(
    "loginRequiredModalCloseBtn",
  );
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
    }
  });

  // 배경 클릭 시 팝업 닫기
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

  if (unavailableModalCloseBtn) {
    unavailableModalCloseBtn.addEventListener("click", () => {
      unavailableModal?.classList.remove("active");
    });
  }

  if (loginRequiredModalCloseBtn) {
    loginRequiredModalCloseBtn.addEventListener("click", () => {
      loginRequiredModal?.classList.remove("active");
    });
  }
});
