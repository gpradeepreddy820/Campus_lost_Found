document.addEventListener("DOMContentLoaded",async()=>{
 const list=document.getElementById("itemList");if(!list)return;
 const form=document.getElementById("searchForm");
 async function load(){
  const params=new URLSearchParams();
  ["searchInput","categoryFilter","locationFilter","typeFilter"].forEach((id,i)=>{const v=document.getElementById(id)?.value.trim();if(v)params.set(["search","category","location","type"][i],v);});
  try{const items=await api("/items?"+params.toString());list.innerHTML=items.length?items.map(item=>`<article class="item-card">${item.image?`<img src="${item.image}" alt="Item photo">`:""}<span class="tag ${item.type==="Found"?"found":""}">${escapeHTML(item.type)}</span><h3>${escapeHTML(item.name)}</h3><p><b>Category:</b> ${escapeHTML(item.category)}</p><p><b>Location:</b> ${escapeHTML(item.location)}</p><p><b>Date:</b> ${new Date(item.date).toLocaleDateString()}</p><p>${escapeHTML(item.description)}</p><p class="muted">Status: ${escapeHTML(item.status)}</p>${token()&&item.status!=="Recovered"&&item.status!=="Closed"?`<a class="btn small-btn" href="claims.html?item=${item._id}">Submit claim</a>`:""}</article>`).join(""):'<div class="empty">No matching listings found.</div>';}
  catch(e){list.innerHTML=`<div class="empty">${escapeHTML(e.message)}. Make sure the backend is running.</div>`;}
 }
 form?.addEventListener("submit",e=>{e.preventDefault();load();});
 document.getElementById("clearSearch")?.addEventListener("click",()=>{form.reset();load();});
 document.getElementById("navUser")?.replaceChildren(document.createTextNode(currentUser()?.name||"Guest"));
 await load();
});
