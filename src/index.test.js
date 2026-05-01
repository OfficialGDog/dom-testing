require("@testing-library/jest-dom");
const { fireEvent, getByText } = require("@testing-library/dom");
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.resolve(__dirname, "./index.html"), "utf8");
const js = fs.readFileSync(path.resolve(__dirname, "./script.js"), "utf8");

let dom;
let container;

describe("index.html", () => {
  beforeEach(() => {
    // Constructing a new JSDOM with this option is the key
    // to getting the code in the script tag to execute.
    // This is indeed dangerous and should only be done with trusted content.
    // https://github.com/jsdom/jsdom#executing-scripts
    dom = new JSDOM(html, { runScripts: "dangerously" });
    container = dom.window.document.body;

    const scriptEl = dom.window.document.createElement("script");
    scriptEl.textContent = js;
    dom.window.document.body.appendChild(scriptEl);
  });

  it("renders form and next step button", () => {
    const button = getByText(container, "Next step");

    expect(button).toBeInTheDocument();
    expect(container.querySelector("#quoteForm")).not.toBeNull();
  });

  it("shows step 2 when next step is clicked", () => {
    container.querySelector('input[name="name"]').value = "John";
    container.querySelector('input[name="email"]').value = "john@test.com";

    const nextBtn = getByText(container, "Next step");
    fireEvent.click(nextBtn);

    const step2 = container.querySelector("#step2");
    expect(step2.classList.contains("active")).toBe(true);
  });

  it("shows step 1 when previous step is clicked", () => {
    container.querySelector('input[name="name"]').value = "John";
    container.querySelector('input[name="email"]').value = "john@test.com";

    const nextBtn = getByText(container, "Next step");
    fireEvent.click(nextBtn);

    const backBtn = container.querySelector(".back");
    fireEvent.click(backBtn);

    const step1 = container.querySelector("#step1");
    expect(step1.classList.contains("active")).toBe(true);
  });

  it("populates summary fields on step change", () => {
    const nameInput = container.querySelector('input[name="name"]');
    const emailInput = container.querySelector('input[name="email"]');

    nameInput.value = "John Tester";
    emailInput.value = "john@test.com";

    const nextBtn = getByText(container, "Next step");
    fireEvent.click(nextBtn);

    const summaryName = container.querySelector("#step2 #confirmName");
    const summaryEmail = container.querySelector("#step2 #confirmEmail");

    expect(summaryName.value).toBe("John Tester");
    expect(summaryEmail.value).toBe("john@test.com");
  });
});
