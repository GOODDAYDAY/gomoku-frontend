document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("login-form");
  const signupLink = document.getElementById("signup-link");

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
      alert("Please enter both username and password.");
      return;
    }

    // Demo: redirect to home page after login
    alert(`Welcome, ${username}!`);
    window.location.href = "home.html";
  });

  // Redirect to register page
  signupLink.addEventListener("click", (e) => {
    e.preventDefault();
    window.location.href = "register.html";
  });
});
