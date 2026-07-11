// Elements
const userName = document.getElementById("userName");
const userEmail = document.getElementById("userEmail");
const userLocation = document.getElementById("userLocation");
const reputationScore = document.getElementById("reputationScore");
const editBtn = document.getElementById("editBtn");
const editForm = document.getElementById("editForm");
const cancelEdit = document.getElementById("cancelEdit");

// Form fields
const editName = document.getElementById("editName");
const editEmail = document.getElementById("editEmail");
const editLocation = document.getElementById("editLocation");

// Fetch and display user profile from backend
async function loadProfile() {
  try {
    const userEmail=localStorage.getItem("userEmail");
    const response = await fetch(`http://127.0.0.1:5000/profile?email=${userEmail}`);
    const data = await response.json();

    userName.textContent = data.name;
    userEmail.textContent = data.email;
    userLocation.textContent = data.location;
    reputationScore.textContent = data.reputation;
  } catch (error) {
    console.error(error);
    alert("Error loading profile data.");
  }
}

// Edit profile
editBtn.addEventListener("click", () => {
  editForm.classList.remove("hidden");
  editName.value = userName.textContent;
  editEmail.value = userEmail.textContent;
  editLocation.value = userLocation.textContent;
  editBtn.style.display = "none";
});

// Cancel edit
cancelEdit.addEventListener("click", () => {
  editForm.classList.add("hidden");
  editBtn.style.display = "inline-block";
});

// Save changes to backend
editForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const updatedProfile = {
    name: editName.value,
    email: editEmail.value,
    location: editLocation.value
  };

  try {
    const response = await fetch("http://127.0.0.1:5000/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedProfile)
    });

    const result = await response.json();
    if (result.success) {
      alert("Profile updated successfully!");
      editForm.classList.add("hidden");
      editBtn.style.display = "inline-block";
      loadProfile(); // refresh displayed data
    } else {
      alert(result.message);
    }
  } catch (error) {
    console.error(error);
    alert("Error updating profile.");
  }
});

// Initial load
loadProfile();
