document.addEventListener("DOMContentLoaded",async()=>{
 if(!requireLogin())return;
 const user=currentUser();document.getElementById("welcome").textContent="Welcome, "+(user?.name||"Student");
 document.getElementById("logoutBtn").addEventListener("click",logout);
 try{
  const [items,claims]=await Promise.all([api("/items/mine"),api("/claims/mine")]);
  document.getElementById("myItems").innerHTML=items.length?items.map(i=>`<div class="item-card"><span class="tag">${i.type}</span><h3>${escapeHTML(i.name)}</h3><p>${escapeHTML(i.category)} · ${escapeHTML(i.location)}</p><p>Status: ${escapeHTML(i.status)}</p><button class="small-btn danger" data-delete="${i._id}">Delete listing</button></div>`).join(""):'<div class="empty">You have not reported any items.</div>';
  document.getElementById("myClaims").innerHTML=claims.length?claims.map(c=>`<div class="item-card"><h3>${escapeHTML(c.item?.name||"Item")}</h3><span class="tag ${c.status.toLowerCase()}">${c.status}</span></div>`).join(""):'<div class="empty">No claims submitted yet.</div>';
  document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",async()=>{if(confirm("Delete this listing and its claims?")){try{await api("/items/"+b.dataset.delete,{method:"DELETE"});location.reload();}catch(e){alert(e.message);}}}));
 }catch(e){alert(e.message);}
});
