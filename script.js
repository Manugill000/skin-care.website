// GlowCare interactive features: quiz, filters, search, theme, cart and mobile menu.
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const menuToggle = $("#menuToggle");
const mainNav = $("#mainNav");
menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
$$('#mainNav a').forEach(link => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

// Theme preference is saved in local storage.
const themeToggle = $("#themeToggle");
if (localStorage.getItem("glowcare-theme") === "dark") document.body.classList.add("dark");
function updateThemeIcon(){ themeToggle.textContent = document.body.classList.contains("dark") ? "☀" : "☾"; }
updateThemeIcon();
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("glowcare-theme", document.body.classList.contains("dark") ? "dark" : "light");
  updateThemeIcon();
});

// Routine finder: general, beginner-friendly suggestions.
$("#skinQuiz").addEventListener("submit", (event) => {
  event.preventDefault();
  const type = $("#skinType").value, goal = $("#skinGoal").value, experience = $("#skinExperience").value;
  if (!type || !goal || !experience) return;
  const notes = {
    oily: "Choose a gentle, non-stripping cleanser and a lightweight moisturizer.",
    dry: "Try a gentle cleanser and a comfortable, richer moisturizer.",
    combination: "Use a gentle cleanser and adjust moisturizer amount where needed.",
    normal: "Keep a gentle cleanser and moisturizer as your everyday basics.",
    sensitive: "Choose fragrance-free, gentle basics and introduce one product at a time."
  };
  const goals = {
    hydration: "Focus on comfortable hydration and a moisturizer that suits your skin.",
    texture: "Keep the basics consistent; avoid adding multiple strong exfoliating products.",
    glow: "A simple routine and regular daytime sun protection are good foundations.",
    simple: "Start with just cleanser, moisturizer and daytime sunscreen."
  };
  const experienceText = experience === "beginner" ? "Start with these basics and add no more than one new product at a time." : "Keep products that suit you; change only one part of your routine at a time.";
  $("#routineResult").innerHTML = `
    <div class="result-icon">✿</div><p class="eyebrow">YOUR ROUTINE STARTER</p>
    <h3>A gentle plan for you.</h3>
    <p>${notes[type]} ${goals[goal]}</p>
    <ul><li><strong>Morning:</strong> Gentle cleanse (or rinse), moisturize, then broad-spectrum sunscreen.</li>
    <li><strong>Evening:</strong> Gentle cleanse, then moisturize.</li></ul>
    <p>${experienceText}</p>
    <small>Patch test new products. Stop using a product if it causes irritation. For ongoing skin concerns, ask a qualified healthcare professional.</small>`;
  $("#routineResult").scrollIntoView({behavior:"smooth", block:"nearest"});
});

// Product filters and live search work together.
let activeFilter = "all";
function filterProducts(){
  const query = $("#productSearch").value.trim().toLowerCase();
  let visible = 0;
  $$(".product-card").forEach(card => {
    const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
    const matchesSearch = card.dataset.name.includes(query);
    card.hidden = !(matchesCategory && matchesSearch);
    if (!card.hidden) visible++;
  });
  $("#emptyState").hidden = visible !== 0;
}
$$(".filter-btn").forEach(button => button.addEventListener("click", () => {
  $$(".filter-btn").forEach(btn => btn.classList.remove("active"));
  button.classList.add("active");
  activeFilter = button.dataset.filter;
  filterProducts();
}));
$("#productSearch").addEventListener("input", filterProducts);

// Cart data persists in local storage. This is a front-end demo only.
let cart = JSON.parse(localStorage.getItem("glowcare-cart") || "[]");
const money = value => "₹" + value.toLocaleString("en-IN");
function saveCart(){ localStorage.setItem("glowcare-cart", JSON.stringify(cart)); renderCart(); }
function renderCart(){
  const count = cart.reduce((sum,item)=>sum+item.qty,0);
  const total = cart.reduce((sum,item)=>sum+item.price*item.qty,0);
  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = money(total);
  if(!cart.length){ $("#cartItems").innerHTML='<p class="cart-empty">Your bag is waiting for a little glow ✿</p>'; return; }
  $("#cartItems").innerHTML = cart.map((item,index)=>`
    <div class="cart-row"><div><strong>${item.name}</strong><small>${money(item.price)} each</small></div>
    <div class="qty-controls"><button data-action="minus" data-index="${index}" aria-label="Remove one">−</button><span>${item.qty}</span><button data-action="plus" data-index="${index}" aria-label="Add one">+</button></div></div>`).join("");
}
$$(".add-btn").forEach(button => button.addEventListener("click", () => {
  const name=button.dataset.product, price=Number(button.dataset.price);
  const found=cart.find(item=>item.name===name);
  if(found) found.qty++; else cart.push({name,price,qty:1});
  saveCart(); showToast(name+" added to your bag");
}));
$("#cartItems").addEventListener("click", event => {
  const button=event.target.closest("button[data-action]");
  if(!button) return;
  const item=cart[Number(button.dataset.index)];
  if(button.dataset.action==="plus") item.qty++;
  else item.qty--;
  cart=cart.filter(product=>product.qty>0);
  saveCart();
});
const drawer=$("#cartDrawer"), overlay=$("#cartOverlay");
function openCart(){drawer.classList.add("open");overlay.classList.add("show");drawer.setAttribute("aria-hidden","false");}
function closeCart(){drawer.classList.remove("open");overlay.classList.remove("show");drawer.setAttribute("aria-hidden","true");}
$("#cartOpen").addEventListener("click",openCart);
$("#cartClose").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeCart();});
$("#checkoutBtn").addEventListener("click",()=>{
  if(!cart.length){showToast("Your bag is empty");return;}
  showToast("Demo checkout only — no payment was taken.");
});
let toastTimer;
function showToast(message){
  const toast=$("#toast");toast.textContent=message;toast.classList.add("show");
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2400);
}
renderCart();
