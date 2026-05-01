const steps = document.querySelectorAll(".form-step");
const stepCircles = document.querySelectorAll(".step-circle");
const stepHeaderEl = [document.querySelector("h1"), document.querySelector(".page-subtitle")];
const stepHeaderObj = [{ 
    title: "Get a project quote", 
    subtitle:"Please fill in the form below to receive a quote for your project. Click next step to continue." }, { 
    title: "Complete your quote", 
    subtitle:"Please check your details below and submit your quote." }];
const stepper = document.querySelector(".stepper");
const form = document.getElementById("quoteForm");
const submitBtn = document.getElementById("submitBtn");
const confirmCheckbox = document.getElementById("confirmed");
const getFormData = () => Object.fromEntries(new FormData(form).entries());
const capitalise = (key) => `${key[0].toUpperCase()}${key.slice(1)}`;
let state = { currentStep: 0 };

function populateSummary() {
  const formData = getFormData();
  for (const key in formData) {
    const el = document.getElementById(`confirm${capitalise(key)}`);
    if (!el) continue;
    el.value = formData[key];
  }
}

function updateHeader() { 
    stepHeaderEl[0].textContent = stepHeaderObj[state.currentStep].title;
    stepHeaderEl[1].textContent = stepHeaderObj[state.currentStep].subtitle;
}

function updateStepUI() {
    stepper.setAttribute("aria-label", `Progress: Step ${state.currentStep+1} of ${steps.length}`);
    steps.forEach((step, i) => {
      if(i === state.currentStep) {
        stepCircles[i].setAttribute("aria-current", "step");
      } else {
        stepCircles[i].removeAttribute("aria-current");
      }
      step.classList.toggle("active", i === state.currentStep);
      stepCircles[i].classList.toggle("active", i <= state.currentStep);
  });
}

function goNext() { 
  if (!form.checkValidity()) return form.reportValidity();
  if (state.currentStep < steps.length - 1) {
    state.currentStep++;
    handleStepChange();
  }
}

function goBack() {
  if (state.currentStep > 0) {
    state.currentStep--;
    handleStepChange();
  }
}

function handleStepNavigation(e) {
  if (e.target.classList.contains("back")) {
    goBack();
  } else {
    goNext();
  }
}

function handleStepChange() {
  if (state.currentStep === steps.length - 1) {
    populateSummary();
  }

  updateHeader();
  updateStepUI();
}

function handleConfirmDetails(event) {
  const checked = event.target.checked;
  submitBtn.disabled = !checked;
}

async function handleFormSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const payload = getFormData();

  try {
    const res = await fetch("/api/submit", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if(!res.ok) throw new Error("Failed")
    alert("Form submitted");
  } catch (err) {
    console.error(err)
    alert("Something went wrong. Please try again later.")
  }
}

form.addEventListener("submit", handleFormSubmit);
confirmCheckbox.addEventListener("change", handleConfirmDetails);
document.querySelector(".btn.next")?.addEventListener("click", handleStepNavigation);
document.querySelector(".btn.back")?.addEventListener("click", handleStepNavigation);