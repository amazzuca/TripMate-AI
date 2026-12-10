const form = document.querySelector("#trip-form");
const submitButton = document.querySelector("#submit-button");
const buttonLabel = submitButton.querySelector(".button-label");
const formError = document.querySelector("#form-error");
const emptyState = document.querySelector("#empty-state");
const loadingState = document.querySelector("#loading-state");
const resultContent = document.querySelector("#result-content");
const answerBody = document.querySelector("#answer-body");
const answerTitle = document.querySelector("#answer-title");
const resultMeta = document.querySelector("#result-meta");
const sourceDetails = document.querySelector("#source-details");
const copyButton = document.querySelector("#copy-button");
const newTripButton = document.querySelector("#new-trip-button");
const resultsCard = document.querySelector("#results-card");

let threadId = null;
let currentAnswer = "";

function setLoading(isLoading) {
  submitButton.disabled = isLoading;
  submitButton.classList.toggle("is-loading", isLoading);
  buttonLabel.textContent = isLoading ? "Planning your trip..." : "Create my trip";
  emptyState.hidden = isLoading;
  resultContent.hidden = true;
  loadingState.hidden = !isLoading;
  formError.hidden = true;
}

function showError(message) {
  formError.textContent = message;
  formError.hidden = false;
  loadingState.hidden = true;
  emptyState.hidden = false;
  resultContent.hidden = true;
}

function addSourceDetail(title, value) {
  if (!value) return;

  const details = document.createElement("details");
  const summary = document.createElement("summary");
  const content = document.createElement("p");
  summary.textContent = title;
  content.textContent = String(value);
  details.append(summary, content);
  sourceDetails.append(details);
}

function buildTripRequest() {
  const origin = document.querySelector("#origin").value.trim();
  const destination = document.querySelector("#destination").value.trim();
  const duration = document.querySelector("#duration").value;
  const travelDates = document.querySelector("#travel-dates").value.trim();
  const travelers = document.querySelector("#travelers").value;
  const preferences = document.querySelector("#preferences").value.trim();

  const details = [
    `Plan a ${duration}-day trip from ${origin} to ${destination} for ${travelers} ${travelers === "1" ? "traveler" : "travelers"}.`,
  ];

  if (travelDates) details.push(`Travel dates: ${travelDates}.`);
  if (preferences) details.push(`Interests and preferences: ${preferences}.`);

  return details.join(" ");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const userInput = buildTripRequest();
  setLoading(true);
  sourceDetails.replaceChildren();

  try {
    const response = await fetch("/api/travel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_input: userInput,
        thread_id: threadId,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      const message = typeof data.detail === "string"
        ? data.detail
        : "We couldn't create your trip right now. Please try again.";
      throw new Error(message);
    }

    if (typeof data.answer !== "string" || !data.answer.trim()) {
      throw new Error("The travel advisor returned an empty plan. Please try again.");
    }

    threadId = data.thread_id || null;
    currentAnswer = data.answer;
    answerBody.textContent = data.answer;
    answerTitle.textContent = `${document.querySelector("#destination").value.trim()} trip plan`;
    resultMeta.textContent = `${data.llm_calls ?? 0} planning steps · Your plan is ready`;
    addSourceDetail("Flight information", data.flight_results);
    addSourceDetail("Hotel research", data.hotel_results);

    emptyState.hidden = true;
    loadingState.hidden = true;
    resultContent.hidden = false;
    formError.hidden = true;
    if (window.matchMedia("(max-width: 900px)").matches) {
      resultsCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  } catch (error) {
    showError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
  } finally {
    submitButton.disabled = false;
    submitButton.classList.remove("is-loading");
    buttonLabel.textContent = "Create my trip";
  }
});

document.querySelectorAll(".suggestion-chip").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#origin").value = button.dataset.origin;
    document.querySelector("#destination").value = button.dataset.destination;
    document.querySelector("#preferences").value = button.dataset.preferences;
    document.querySelector("#planner").scrollIntoView({ behavior: "smooth" });
    document.querySelector("#destination").focus({ preventScroll: true });
  });
});

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(currentAnswer);
    resultMeta.textContent = "Plan copied to clipboard";
  } catch {
    resultMeta.textContent = "Could not copy the plan. Select the text to copy it.";
  }
});

newTripButton.addEventListener("click", () => {
  threadId = null;
  currentAnswer = "";
  form.reset();
  document.querySelector("#duration").value = "5";
  document.querySelector("#travelers").value = "2";
  sourceDetails.replaceChildren();
  resultContent.hidden = true;
  loadingState.hidden = true;
  emptyState.hidden = false;
  formError.hidden = true;
  document.querySelector("#planner").scrollIntoView({ behavior: "smooth" });
});