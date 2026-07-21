/* ==========================================================
   StoreHub — Cart, Checkout & Order Sending Logic
   ==========================================================
   HOW TO CHANGE YOUR CONTACT DETAILS
   Just edit the two lines below. Phone must be in international
   format with NO +, spaces or dashes (country code + number).
   ---------------------------------------------------------- */
const STORE_WHATSAPP_NUMBER = "919016678466"; // +91 9016678466
const STORE_EMAIL           = "valandjaydeep89@gmail.com";
const STORE_NAME            = "StoreHub";

/* ---------------------------------------------------------
   STATE
   --------------------------------------------------------- */
let cart = [];              // [{id, name, price, img, qty}]
let lastOrderText = "";      // plain text order summary reused for WhatsApp + Email

/* ---------------------------------------------------------
   DOM SHORTCUTS
   --------------------------------------------------------- */
const $  = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const cartBtn        = $("#cartBtn");
const cartCountEl     = $("#cartCount");
const cartDrawer      = $("#cartDrawer");
const cartOverlay     = $("#cartOverlay");
const closeCartBtn    = $("#closeCartBtn");
const cartItemsEl     = $("#cartItems");
const emptyCartMsg    = $("#emptyCartMsg");
const cartTotalEl     = $("#cartTotal");
const checkoutBtn     = $("#checkoutBtn");

const checkoutOverlay = $("#checkoutOverlay");
const checkoutModal   = $("#checkoutModal");
const closeCheckoutBtn= $("#closeCheckoutBtn");
const checkoutForm    = $("#checkoutForm");

const confirmOverlay  = $("#confirmOverlay");
const confirmModal    = $("#confirmModal");
const closeConfirmBtn = $("#closeConfirmBtn");
const orderSummaryEl  = $("#orderSummary");
const sendWhatsAppBtn = $("#sendWhatsAppBtn");
const sendEmailBtn    = $("#sendEmailBtn");
const newOrderBtn     = $("#newOrderBtn");

const detailsOverlay  = $("#detailsOverlay");
const detailsModal    = $("#detailsModal");
const closeDetailsBtn = $("#closeDetailsBtn");
const detailsImg      = $("#detailsImg");
const detailsName     = $("#detailsName");
const detailsDesc     = $("#detailsDesc");
const detailsPrice    = $("#detailsPrice");
const detailsAddBtn   = $("#detailsAddBtn");

const toastEl         = $("#toast");
const searchInput     = $("#searchInput");

let detailsCurrentProduct = null;

/* ---------------------------------------------------------
   HELPERS
   --------------------------------------------------------- */
function formatRs(amount){
  return "Rs. " + Number(amount).toLocaleString("en-IN");
}

function showToast(message){
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

function getProductFromCard(card){
  return {
    id:    card.dataset.id,
    name:  card.dataset.name,
    price: Number(card.dataset.price),
    img:   card.dataset.img,
    desc:  card.dataset.desc
  };
}

/* ---------------------------------------------------------
   CART LOGIC
   --------------------------------------------------------- */
function addToCart(product, qty = 1){
  const existing = cart.find(item => item.id === product.id);
  if(existing){
    existing.qty += qty;
  } else {
    cart.push({ ...product, qty });
  }
  renderCart();
  showToast(`${product.name} added to cart`);
}

function changeQty(id, delta){
  const item = cart.find(i => i.id === id);
  if(!item) return;
  item.qty += delta;
  if(item.qty <= 0){
    cart = cart.filter(i => i.id !== id);
  }
  renderCart();
}

function removeItem(id){
  cart = cart.filter(i => i.id !== id);
  renderCart();
}

function cartTotal(){
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function cartCount(){
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function renderCart(){
  cartCountEl.textContent = cartCount();
  cartTotalEl.textContent = formatRs(cartTotal());
  checkoutBtn.disabled = cart.length === 0;

  if(cart.length === 0){
    emptyCartMsg.style.display = "block";
    cartItemsEl.innerHTML = "";
    return;
  }

  emptyCartMsg.style.display = "none";
  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-img"><img src="${item.img}" alt="${item.name}"></div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatRs(item.price)}</div>
        <div class="cart-item-controls">
          <button class="qty-btn" data-action="dec">&minus;</button>
          <span class="qty-value">${item.qty}</span>
          <button class="qty-btn" data-action="inc">+</button>
          <button class="remove-item-btn" data-action="remove">Remove</button>
        </div>
      </div>
    </div>
  `).join("");
}

cartItemsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if(!btn) return;
  const row = e.target.closest(".cart-item");
  const id = row.dataset.id;
  const action = btn.dataset.action;
  if(action === "inc") changeQty(id, 1);
  if(action === "dec") changeQty(id, -1);
  if(action === "remove") removeItem(id);
});

/* ---------------------------------------------------------
   ADD TO CART / VIEW DETAILS BUTTONS ON PRODUCT CARDS
   --------------------------------------------------------- */
$$(".product-card").forEach(card => {
  const addBtn = card.querySelector(".add-to-cart-btn");
  const viewBtn = card.querySelector(".view-details-btn");

  addBtn.addEventListener("click", () => {
    addToCart(getProductFromCard(card));
  });

  viewBtn.addEventListener("click", () => {
    detailsCurrentProduct = getProductFromCard(card);
    detailsImg.src = detailsCurrentProduct.img;
    detailsImg.alt = detailsCurrentProduct.name;
    detailsName.textContent = detailsCurrentProduct.name;
    detailsDesc.textContent = detailsCurrentProduct.desc;
    detailsPrice.textContent = formatRs(detailsCurrentProduct.price);
    openModal(detailsModal, detailsOverlay);
  });
});

detailsAddBtn.addEventListener("click", () => {
  if(detailsCurrentProduct){
    addToCart(detailsCurrentProduct);
    closeModal(detailsModal, detailsOverlay);
  }
});

/* ---------------------------------------------------------
   CART DRAWER OPEN / CLOSE
   --------------------------------------------------------- */
function openCart(){
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("active");
}
function closeCart(){
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("active");
}
cartBtn.addEventListener("click", openCart);
closeCartBtn.addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

/* ---------------------------------------------------------
   GENERIC MODAL OPEN / CLOSE (checkout / confirm / details)
   --------------------------------------------------------- */
function openModal(modal, overlay){
  modal.classList.add("open");
  overlay.classList.add("active");
}
function closeModal(modal, overlay){
  modal.classList.remove("open");
  overlay.classList.remove("active");
}

/* ---------------------------------------------------------
   CHECKOUT FLOW
   --------------------------------------------------------- */
checkoutBtn.addEventListener("click", () => {
  if(cart.length === 0) return;
  closeCart();
  openModal(checkoutModal, checkoutOverlay);
});
closeCheckoutBtn.addEventListener("click", () => closeModal(checkoutModal, checkoutOverlay));
checkoutOverlay.addEventListener("click", () => closeModal(checkoutModal, checkoutOverlay));

checkoutForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const customer = {
    name:     $("#custName").value.trim(),
    phone:    $("#custPhone").value.trim(),
    email:    $("#custEmail").value.trim(),
    address:  $("#custAddress").value.trim(),
    city:     $("#custCity").value.trim(),
    pincode:  $("#custPincode").value.trim(),
    note:     $("#custNote").value.trim()
  };

  buildOrderSummary(customer);
  closeModal(checkoutModal, checkoutOverlay);
  openModal(confirmModal, confirmOverlay);
});

/* ---------------------------------------------------------
   BUILD ORDER SUMMARY (used for on-screen preview AND
   the WhatsApp / Email messages so both stay identical)
   --------------------------------------------------------- */
function buildOrderSummary(customer){
  const orderId = "SH" + Date.now().toString().slice(-6);
  const lines = [];

  lines.push(`New order from ${STORE_NAME}`);
  lines.push(`Order ID: ${orderId}`);
  lines.push("");
  lines.push("Items:");
  cart.forEach(item => {
    lines.push(`- ${item.name} x${item.qty} = ${formatRs(item.price * item.qty)}`);
  });
  lines.push("");
  lines.push(`Total: ${formatRs(cartTotal())}`);
  lines.push("");
  lines.push("Customer Details:");
  lines.push(`Name: ${customer.name}`);
  lines.push(`Phone: ${customer.phone}`);
  if(customer.email) lines.push(`Email: ${customer.email}`);
  lines.push(`Address: ${customer.address}, ${customer.city} - ${customer.pincode}`);
  if(customer.note) lines.push(`Note: ${customer.note}`);

  lastOrderText = lines.join("\n");

  // On-screen HTML preview
  const itemsHtml = cart.map(item => `
    <div class="summary-line">
      <span>${item.name} &times; ${item.qty}</span>
      <span>${formatRs(item.price * item.qty)}</span>
    </div>
  `).join("");

  orderSummaryEl.innerHTML = `
    <h4>Order ${orderId}</h4>
    ${itemsHtml}
    <hr>
    <div class="summary-total"><span>Total</span><span>${formatRs(cartTotal())}</span></div>
    <hr>
    <p><strong>${customer.name}</strong></p>
    <p>${customer.phone}${customer.email ? " · " + customer.email : ""}</p>
    <p>${customer.address}, ${customer.city} - ${customer.pincode}</p>
    ${customer.note ? `<p>Note: ${customer.note}</p>` : ""}
  `;

  // Build the actual send links
  const encoded = encodeURIComponent(lastOrderText);
  sendWhatsAppBtn.href = `https://wa.me/${STORE_WHATSAPP_NUMBER}?text=${encoded}`;
  sendEmailBtn.href = `mailto:${STORE_EMAIL}?subject=${encodeURIComponent("New Order - " + orderId)}&body=${encoded}`;
}

closeConfirmBtn.addEventListener("click", () => closeModal(confirmModal, confirmOverlay));
confirmOverlay.addEventListener("click", () => closeModal(confirmModal, confirmOverlay));

newOrderBtn.addEventListener("click", () => {
  cart = [];
  renderCart();
  checkoutForm.reset();
  closeModal(confirmModal, confirmOverlay);
  showToast("Cart cleared. Start shopping again!");
});

/* Close the confirmation + clear cart once an order is actually sent */
sendWhatsAppBtn.addEventListener("click", () => {
  cart = [];
  renderCart();
  checkoutForm.reset();
  showToast("Opening WhatsApp with your order...");
});
sendEmailBtn.addEventListener("click", () => {
  cart = [];
  renderCart();
  checkoutForm.reset();
  showToast("Opening your email app with the order...");
});

/* ---------------------------------------------------------
   PRODUCT DETAILS MODAL CLOSE
   --------------------------------------------------------- */
closeDetailsBtn.addEventListener("click", () => closeModal(detailsModal, detailsOverlay));
detailsOverlay.addEventListener("click", () => closeModal(detailsModal, detailsOverlay));

/* ---------------------------------------------------------
   ESCAPE KEY CLOSES ANY OPEN PANEL
   --------------------------------------------------------- */
document.addEventListener("keydown", (e) => {
  if(e.key !== "Escape") return;
  closeCart();
  closeModal(checkoutModal, checkoutOverlay);
  closeModal(confirmModal, confirmOverlay);
  closeModal(detailsModal, detailsOverlay);
});

/* ---------------------------------------------------------
   LIVE SEARCH FILTER
   --------------------------------------------------------- */
searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  $$(".product-card").forEach(card => {
    const name = card.dataset.name.toLowerCase();
    const desc = (card.dataset.desc || "").toLowerCase();
    const matches = name.includes(query) || desc.includes(query);
    card.classList.toggle("hidden", !matches);
  });
});

/* ---------------------------------------------------------
   INITIAL RENDER
   --------------------------------------------------------- */
renderCart();