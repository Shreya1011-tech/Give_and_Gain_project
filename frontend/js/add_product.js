document.addEventListener("DOMContentLoaded", () => {
  const productForm = document.getElementById("productForm");
  if (!productForm) return;


  const owner_email = localStorage.getItem("userEmail");
  if(owner_email == null) window.location.href = "login.html";

  productForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("productName").value.trim();
    const desc = document.getElementById("productDesc").value.trim();
    const category = document.getElementById("productCategory").value.trim();

    // calculate credit score
    const q1 = parseInt(document.getElementById("q1").value) || 0;
    const q2 = parseInt(document.getElementById("q2").value) || 0;
    const q3 = parseInt(document.getElementById("q3").value) || 0;
    const q4 = parseInt(document.getElementById("q4").value) || 0;
    const q5 = parseInt(document.getElementById("q5").value) || 0;

    const credit = q1 + q2 + q3 + q4 + q5;

    // Product object must match Flask keys
    const product = {
      name: name,
      desc: desc,
      category: category,
      credit: credit,
      owner_email: owner_email // change if you have logged-in user
    };

    try {
      const response = await fetch("http://127.0.0.1:5000/add_product", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(product)
      });

      if (!response.ok) throw new Error("Backend returned error");

      const result = await response.json();
      console.log(result); // check in console
      alert(result.message || "✅ Product added successfully!");
      productForm.reset();

    } catch (err) {
      console.error("Error:", err);
      alert("❌ Could not add product. Check Flask server and MongoDB.");
    }
  });
});
