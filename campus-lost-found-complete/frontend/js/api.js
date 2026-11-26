const API = "";
function token(){ return localStorage.getItem("campusToken"); }
function currentUser(){ try{return JSON.parse(localStorage.getItem("campusUser")||"null");}catch{return null;} }
async function api(path, options={}) {
  const headers = options.body instanceof FormData ? {} : {"Content-Type":"application/json"};
  if(token()) headers.Authorization = "Bearer " + token();
  const response = await fetch(API + "/api" + path, {...options, headers:{...headers,...options.headers}});
  const data = await response.json().catch(()=>({message:"Unexpected server response."}));
  if(!response.ok) throw new Error(data.message || "Request failed.");
  return data;
}
function requireLogin(){if(!token()){location.href="login.html";return false;}return true;}
function logout(){localStorage.removeItem("campusToken");localStorage.removeItem("campusUser");location.href="index.html";}
function showMessage(el, message, error=false){if(el){el.textContent=message;el.style.color=error?"#b91c1c":"#15803d";}}
function escapeHTML(value=""){return String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
