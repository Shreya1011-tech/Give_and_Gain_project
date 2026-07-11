document.addEventListener("DOMContentLoaded", () => {
  const creditScoreEl = document.getElementById('creditScore');
  const listedCountEl = document.getElementById('listedCount');
  const exchangeCountEl = document.getElementById('exchangeCount');
  const activityListEl = document.getElementById('activityList');

 const userEmail = localStorage.getItem("userEmail");// Replace with actual logged-in email
 if(userEmail==null){
  window.location.href="login.html";
 }
  async function loadDashboard() {
    try {
      const response = await fetch(`http://127.0.0.1:5000/dashboard?email=${userEmail}`);
      if (!response.ok) throw new Error("Backend error");

      const data = await response.json();

      // Update stats
      creditScoreEl.textContent = data.creditScore || 0;
      listedCountEl.textContent = data.productsListed || 0;
      exchangeCountEl.textContent = data.exchangesMade || 0;

      // Update activities
      activityListEl.innerHTML = "";
      data.activities.slice().reverse().forEach(act => {
        const card = document.createElement("div");
        card.className = "activity-card";

        // Show timestamp if available, else "Just now"
        const timeText = act.time || "Just now";
        card.innerHTML = `<h3>${act.title}</h3><p>${timeText}</p>`;
        activityListEl.appendChild(card);
      });

    } catch (error) {
      console.error("Error loading dashboard:", error);
      activityListEl.innerHTML = "<p>Error loading dashboard data</p>";
    }
  }

  // Load dashboard on page load
  loadDashboard();
});
