document.addEventListener("DOMContentLoaded",async()=>{
 if(!requireLogin())return;
 if(currentUser()?.role!=="admin"){location.href="dashboard.html";return;}
 document.getElementById("logoutBtn").addEventListener("click",logout);
 try{
  const [s,items,claims]=await Promise.all([api("/admin/stats"),api("/items"),api("/claims")]);
  document.getElementById("stats").innerHTML=Object.entries({"Users":s.users,"All listings":s.items,"Lost":s.lost,"Found":s.found,"Claims":s.claims,"Pending claims":s.pendingClaims,"Recovered":s.recovered}).map(([k,v])=>`<div class="stat-card"><strong>${v}</strong><span>${k}</span></div>`).join("");
  document.getElementById("adminItems").innerHTML=items.length?items.map(i=>`<tr><td>${escapeHTML(i.name)}</td><td>${i.type}</td><td>${escapeHTML(i.location)}</td><td>${i.status}</td><td><button class="small-btn danger" data-remove="${i._id}">Delete</button></td></tr>`).join(""):'<tr><td colspan="5">No listings.</td></tr>';
  document.getElementById("adminClaims").innerHTML=claims.length?claims.map(c=>`<tr><td>${escapeHTML(c.item?.name||"Item")}</td><td>${escapeHTML(c.claimant?.name||"Student")}<br>${escapeHTML(c.claimant?.email||"")}</td><td>${escapeHTML(c.proof)}</td><td>${c.status}</td><td>${c.status==="Pending"?`<div class="inline-actions"><button class="small-btn success" data-review="${c._id}" data-status="Approved">Approve</button><button class="small-btn danger" data-review="${c._id}" data-status="Rejected">Reject</button></div>`:"—"}</td></tr>`).join(""):'<tr><td colspan="5">No claims.</td></tr>';
  document.querySelectorAll("[data-review]").forEach(b=>b.addEventListener("click",async()=>{try{await api("/claims/"+b.dataset.review,{method:"PATCH",body:JSON.stringify({status:b.dataset.status})});location.reload();}catch(e){alert(e.message);}}));
  document.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",async()=>{if(confirm("Delete this listing?")){try{await api("/items/"+b.dataset.remove,{method:"DELETE"});location.reload();}catch(e){alert(e.message);}}}));
 }catch(e){alert(e.message);}
});
