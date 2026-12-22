const searchForm = document.getElementById("searchform");
const searchInput = document.getElementById("searchinput");
const searchBtn = document.getElementById("searchbtn");
const wordHeading = document.getElementById("wordheading");
const definitionEl = document.getElementById("definition");
const loader = document.getElementById("loader");

const TRANSITION_MS = 180;

const escapeHtml = (text = "") =>
  String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatDefinition = (rawDefinition = "") => {
  const safeText = escapeHtml(rawDefinition).trim();
  if (!safeText) return "No definition available for this word.";

  // Insert line breaks before numbered senses (1., 2., ..., 9.) without leaving a leading <br>
  return safeText.replace(/(^|\s+)([1-9]\.)\s*/g, (match, space, num, offset) =>
    offset === 0 ? `${num} ` : `<br>${num} `
  );
};

const setUpdatingState = (isUpdating) => {
  wordHeading.classList.toggle("is-updating", isUpdating);
  definitionEl.classList.toggle("is-updating", isUpdating);
};

const setLoadingState = (isLoading) => {
  loader.classList.toggle("d-none", !isLoading);
  searchBtn.disabled = isLoading;
  searchInput.disabled = isLoading;
};

const renderResult = (word, definitionHtml, isError = false) => {
  setUpdatingState(true);

  window.setTimeout(() => {
    wordHeading.textContent = word;
    definitionEl.classList.toggle("definition-text", !isError);
    definitionEl.classList.toggle("text-danger", isError);
    definitionEl.classList.toggle("text-secondary", !isError);
    definitionEl.innerHTML = definitionHtml;

    setUpdatingState(false);
  }, TRANSITION_MS);
};

const dictionary = async (rawWord) => {
  const word = rawWord.trim();
  if (!word) return;

  const options = {
    method: "GET",
    headers: {
      "X-RapidAPI-Key": "8f3c1543f6mshcbe7ce0cf96253cp15cab3jsn8cb130cbcfdf",
      "X-RapidAPI-Host": "dictionary-by-api-ninjas.p.rapidapi.com",
    },
  };

  setLoadingState(true);

  try {
    const response = await fetch(
      `https://dictionary-by-api-ninjas.p.rapidapi.com/v1/dictionary?word=${encodeURIComponent(word)}`,
      options
    );

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();

    if (!data || !data.definition) {
      renderResult(
        word,
        `No definition found for "<strong>${escapeHtml(word)}</strong>". Try another spelling.`,
        true
      );
      return;
    }

    renderResult(data.word || word, formatDefinition(data.definition), false);
  } catch (err) {
    console.error(err);
    renderResult(
      word,
      "Unable to fetch the definition right now. Please check your connection or API quota and try again.",
      true
    );
  } finally {
    setLoadingState(false);
    searchInput.focus();
  }
};

// Handle both button click and Enter-key form submission
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  dictionary(searchInput.value);
});

searchBtn.addEventListener("click", (e) => {
  if (!searchForm.checkValidity()) return;
  e.preventDefault();
  dictionary(searchInput.value);
});
