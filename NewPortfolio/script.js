document.addEventListener("DOMContentLoaded", () => {
  const contactForm = document.querySelector("#contact-form");
  
  if (!contactForm) return;

  const topicSelect = contactForm.querySelector("#topic");
  const emailInput = contactForm.querySelector("#email");
  const messageInput = contactForm.querySelector("#message");
  const submitButton = contactForm.querySelector("button[type='submit']");
  
  let feedbackDiv = contactForm.querySelector(".form-feedback");
  if (!feedbackDiv) {
    feedbackDiv = document.createElement("div");
    feedbackDiv.className = "form-feedback";
    feedbackDiv.style.marginTop = "12px";
    feedbackDiv.style.fontSize = "0.9rem";
    contactForm.appendChild(feedbackDiv);
  }

  contactForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    
    feedbackDiv.textContent = "";
    feedbackDiv.style.color = "inherit";

    // 1. Client-Side Validation
    if (!topicSelect || topicSelect.value === "" || topicSelect.value.includes("Choose")) {
      showError("Please select a valid topic for your enquiry.");
      topicSelect.focus();
      return;
    }

    const emailValue = emailInput.value.trim();
    if (!isValidEmail(emailValue)) {
      showError("Please enter a valid email address so we can reply to you.");
      emailInput.focus();
      return;
    }

    if (messageInput.value.trim().length < 10) {
      showError("Your message is a bit too short. Please provide at least 10 characters.");
      messageInput.focus();
      return;
    }

    // 2. Loading State
    const originalButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    try {
      // Send data to Formspree via Fetch API
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        // Success State
        feedbackDiv.textContent = "Thank you! Your message has been sent successfully. We'll get back to you soon.";
        feedbackDiv.style.color = "#22c55e"; // Success green
        contactForm.reset();
      } else {
        // Server-side validation or error response
        const data = await response.json();
        if (data.hasOwnProperty('errors')) {
          showError(data.errors.map(error => error.message).join(", "));
        } else {
          showError("Oops! There was a problem submitting your form. Please try again.");
        }
      }
    } catch (error) {
      showError("Network error. Please check your internet connection and try again.");
    } finally {
      // Restore Button
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
    }
  });

  function showError(message) {
    feedbackDiv.textContent = message;
    feedbackDiv.style.color = "#ef4444"; // Error red
  }

  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
});