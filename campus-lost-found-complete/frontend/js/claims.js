document.addEventListener("DOMContentLoaded",async()=>{
 if(!requireLogin())return;
 const form=document.getElementById("claimForm"),list=document.getElementById("claimsList");
 const select=document.getElementById("claimItem");
 async function loadClaims(){
  const claims=await api("/claims/mine");
  list.innerHTML=claims.length?claims.map(c=>`<article class="item-card"><h3>${escapeHTML(c.item?.name||"Removed item")}</h3><p>${escapeHTML(c.proof)}</p><span class="tag ${c.status.toLowerCase()}">${c.status}</span><p class="muted">Submitted ${new Date(c.createdAt).toLocaleDateString()}</p></article>`).join(""):'<div class="empty">You have not submitted any claims yet.</div>';
 }
 const items=await api("/items");const available=items.filter(i=>i.status==="Open"||i.status==="Claim Pending");
 if(select){select.innerHTML='<option value="">Choose an item</option>'+available.map(i=>`<option value="${i._id}">${escapeHTML(i.name)} — ${escapeHTML(i.type)} (${escapeHTML(i.location)})</option>`).join("");const wanted=new URLSearchParams(location.search).get("item");if(wanted)select.value=wanted;}
 form?.addEventListener("submit",async e=>{e.preventDefault();const msg=document.getElementById("claimMessage");try{await api("/claims",{method:"POST",body:JSON.stringify({itemId:select.value,proof:document.getElementById("proof").value.trim()})});showMessage(msg,"Claim submitted. You can track its status below.");form.reset();await loadClaims();}catch(err){showMessage(msg,err.message,true);}});
 await loadClaims();
});
