const productList = document.getElementById('productList');
const userEmail = "test@example.com"; // Replace with actual logged-in user

// Modal elements
const modal = document.getElementById("exchangeModal");
const exchangeOptions = document.getElementById("exchangeOptions");
const closeModal = document.getElementById("closeModal");

// Display products from backend
async function displayProducts() {
  try {
    const response = await fetch("http://127.0.0.1:5000/products");
    const products = await response.json();
    productList.innerHTML = "";

    products.forEach((product) => {
      const card = document.createElement('div');
      card.classList.add('product-card', 'fade-in');
      card.innerHTML = `
        <span class="credit-badge">${product.credit_score} pts</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <button class="exchange-btn">Request Exchange</button>
      `;
      productList.appendChild(card);
    });
  } catch (error) {
    console.error(error);
    productList.innerHTML = "<p>Error: Could not load products.</p>";
  }
}

// Handle exchange button clicks
productList.addEventListener('click', async (e) => {
  if (!e.target.classList.contains('exchange-btn')) return;

  const card = e.target.parentElement;
  const productName = card.querySelector('h3').textContent;
  const credit = parseInt(card.querySelector('.credit-badge').textContent);

  try {
    const response = await fetch(`http://127.0.0.1:5000/exchange_options?credit=${credit}`);
    const options = await response.json();

    if (options.length === 0) {
      alert("No exchange options available for this product's credit score.");
      return;
    }

    // Show modal with options
    exchangeOptions.innerHTML = "";
    options.forEach(opt => {
      const li = document.createElement("li");
      li.textContent = `${opt.name} (${opt.category})`;
      li.addEventListener("click", async () => {
        const confirmResponse = await fetch("http://127.0.0.1:5000/confirm_exchange", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_product_name: productName,
            selected_product_name: opt.name,
            user_email: userEmail
          })
        });
        const result = await confirmResponse.json();
        alert(result.message);
        modal.style.display = "none";
      });
      exchangeOptions.appendChild(li);
    });

    modal.style.display = "flex";
  } catch (error) {
    console.error(error);
    alert("Error processing exchange request.");
  }
});

// Close modal on Cancel
closeModal.addEventListener("click", () => {
  modal.style.display = "none";
});

// Load products on page load
displayProducts();
