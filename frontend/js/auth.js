const loginForm = document.getElementById("loginForm");
const signupForm = document.getElementById("signupForm");

// Login form
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
      const response = await fetch("http://127.0.0.1:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const result = await response.json();

      if (result.success) {
        alert("Login successful!");
        // Optionally save user info to localStorage/sessionStorage
        localStorage.setItem("userEmail", email);
        window.location.href = "dashboard.html";
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to backend.");
    }
  });
}

// Signup form
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("signupName").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    try {
      const response = await fetch("http://127.0.0.1:5000/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password })
      });

      const result = await response.json();

      if (result.success) {
        alert("Account created successfully!");
        window.location.href = "login.html";
      } else {
        alert(result.message);
      }
    } catch (err) {
      console.error(err);
      alert("Error connecting to backend.");
    }
  });
}
