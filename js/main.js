const API_BASE = "https://ecocart-backend-ppjp.onrender.com"; // Backend URL

const products = [
 {id:1,name:"Bamboo Toothbrush Set",category:"Bamboo",type:"Personal care",price:199,rating:"★★★★★",tag:"BESTSELLER",image:"https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=700&q=80"},
 {id:2,name:"Reusable Steel Bottle",category:"Reusable",type:"On the go",price:599,rating:"★★★★★",tag:"REUSABLE",image:"https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=700&q=80"},
 {id:3,name:"Organic Cotton Tote",category:"Reusable",type:"Everyday carry",price:349,rating:"★★★★☆",tag:"LOW WASTE",image:"https://images.unsplash.com/photo-1597484661643-2f5fef640dd1?auto=format&fit=crop&w=700&q=80"},
 {id:4,name:"Coconut Shell Bowl",category:"Home",type:"Mindful home",price:449,rating:"★★★★★",tag:"NATURAL",image:"https://images.unsplash.com/photo-1603199506016-b9a594b593c0?auto=format&fit=crop&w=700&q=80"},
 {id:5,name:"Recycled Paper Notebook",category:"Stationery",type:"Desk essentials",price:179,rating:"★★★★☆",tag:"RECYCLED",image:"https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=700&q=80"},
 {id:6,name:"Bamboo Cutlery Kit",category:"Bamboo",type:"On the go",price:299,rating:"★★★★★",tag:"TRAVEL READY",image:"https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=700&q=80"},
 {id:7,name:"Natural Soy Candle",category:"Home",type:"Mindful home",price:399,rating:"★★★★☆",tag:"SLOW LIVING",image:"https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=700&q=80"},
 {id:8,name:"Reusable Produce Bags",category:"Reusable",type:"Kitchen essentials",price:249,rating:"★★★★★",tag:"PLASTIC-LIGHT",image:"https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80"}
];
let activeCategory="All", cart=[];
const grid=document.getElementById("productGrid"), count=document.getElementById("cartCount");
const money=n=>"₹"+n.toLocaleString("en-IN");
function renderProducts(){
 let list=products.filter(p=>(activeCategory==="All"||p.category===activeCategory)&&(`${p.name} ${p.category} ${p.type}`).toLowerCase().includes(document.getElementById("searchInput").value.toLowerCase()));
 const sort=document.getElementById("sortSelect").value;
 if(sort==="low")list.sort((a,b)=>a.price-b.price); if(sort==="high")list.sort((a,b)=>b.price-a.price);
 grid.innerHTML=list.length?list.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="tag">${p.tag}</span><button class="quick-add" data-add="${p.id}" aria-label="Add ${p.name} to cart">+</button></div><div class="product-info"><span class="product-category">${p.type}</span><h3>${p.name}</h3><div class="product-bottom"><span class="price">${money(p.price)}</span><span class="rating">${p.rating}</span></div></div></article>`).join(""):`<p>No products found. Try another search.</p>`;
}
function updateCart(){
 count.textContent=cart.reduce((s,i)=>s+i.qty,0); document.getElementById("drawerCount").textContent=`(${count.textContent})`;
 document.getElementById("subtotal").textContent=money(cart.reduce((s,i)=>s+i.price*i.qty,0));
 document.getElementById("cartItems").innerHTML=cart.length?cart.map(i=>`<div class="cart-row"><img src="${i.image}" alt=""><div><b>${i.name}</b><small>${money(i.price)} × ${i.qty}</small></div><button class="remove-item" data-remove="${i.id}">Remove</button></div>`).join(""):`<p class="empty-cart">Your cart is ready for something good 🌿</p>`;
}
function toast(msg){const t=document.getElementById("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)}
function openCart(){document.getElementById("cartDrawer").classList.add("open");document.getElementById("overlay").classList.add("show")}
function closeCart(){document.getElementById("cartDrawer").classList.remove("open");document.getElementById("overlay").classList.remove("show")}
document.getElementById("categories").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;activeCategory=b.dataset.category;document.querySelectorAll(".category-chip").forEach(x=>x.classList.toggle("active",x===b));renderProducts()});
grid.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const p=products.find(x=>x.id===Number(b.dataset.add));const found=cart.find(x=>x.id===p.id);found?found.qty++:cart.push({...p,qty:1});updateCart();toast(`${p.name} added to cart`)});
document.getElementById("cartItems").addEventListener("click",e=>{const b=e.target.closest("[data-remove]");if(!b)return;cart=cart.filter(x=>x.id!==Number(b.dataset.remove));updateCart()});
document.getElementById("searchInput").addEventListener("input",renderProducts);document.getElementById("sortSelect").addEventListener("change",renderProducts);
document.getElementById("cartOpen").onclick=openCart;document.getElementById("cartClose").onclick=closeCart;document.getElementById("overlay").onclick=closeCart;
document.getElementById("checkoutBtn").onclick=()=>{if(!cart.length){toast("Your cart is empty");return}document.getElementById("checkoutDialog").showModal()};
document.getElementById("checkoutClose").onclick=()=>document.getElementById("checkoutDialog").close();
document.getElementById("checkoutForm").addEventListener("submit",async e=>{e.preventDefault();const order={name:document.getElementById("customerName").value,email:document.getElementById("customerEmail").value,address:document.getElementById("customerAddress").value,items:cart.map(({id,name,price,qty})=>({id,name,price,qty})),total:cart.reduce((s,i)=>s+i.price*i.qty,0),date:new Date().toISOString()};try{const response=await fetch(`${API_BASE}/api/orders`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(order)});const result=await response.json();if(!response.ok)throw new Error(result.message||"Could not place order");document.getElementById("checkoutMessage").textContent=`Thank you! Order ${result.order.id} placed successfully.`;cart=[];updateCart();e.target.reset();setTimeout(()=>document.getElementById("checkoutDialog").close(),1800)}catch(error){document.getElementById("checkoutMessage").textContent="Could not connect to the backend. Please start the server and try again.";console.error(error)}});
document.getElementById("accountBtn").onclick=()=>document.getElementById("accountDialog").showModal();document.getElementById("accountClose").onclick=()=>document.getElementById("accountDialog").close();
document.getElementById("accountForm").addEventListener("submit",async e=>{e.preventDefault();const fields=e.target.querySelectorAll("input");try{const response=await fetch(`${API_BASE}/api/customers`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:fields[0].value,email:fields[1].value})});const result=await response.json();if(!response.ok)throw new Error(result.message);document.getElementById("accountMessage").textContent=result.message;e.target.reset()}catch(error){document.getElementById("accountMessage").textContent="Could not connect to the backend. Please try again.";console.error(error)}});
document.getElementById("newsletterForm").addEventListener("submit",async e=>{e.preventDefault();const email=document.getElementById("emailInput").value;try{const response=await fetch(`${API_BASE}/api/newsletter`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email})});const result=await response.json();if(!response.ok)throw new Error(result.message);document.getElementById("newsletterMessage").textContent=result.message;e.target.reset()}catch(error){document.getElementById("newsletterMessage").textContent="Could not connect to the backend. Please try again.";console.error(error)}});
document.getElementById("menuBtn").onclick=()=>document.getElementById("nav").classList.toggle("show");
renderProducts();updateCart();
