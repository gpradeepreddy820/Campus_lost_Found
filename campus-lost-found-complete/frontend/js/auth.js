document.addEventListener("DOMContentLoaded",()=>{
 const register=document.getElementById("registerForm");
 if(register) register.addEventListener("submit",async e=>{
  e.preventDefault();const msg=document.getElementById("registerMessage");
  const name=document.getElementById("fullName").value.trim(),studentId=document.getElementById("studentId").value.trim();
  const email=document.getElementById("registerEmail").value.trim(),password=document.getElementById("registerPassword").value;
  if(password!==document.getElementById("confirmPassword").value)return showMessage(msg,"Passwords do not match.",true);
  try{const d=await api("/auth/register",{method:"POST",body:JSON.stringify({name,studentId,email,password})});localStorage.setItem("campusToken",d.token);localStorage.setItem("campusUser",JSON.stringify(d.user));location.href="dashboard.html";}
  catch(err){showMessage(msg,err.message,true);}
 });
 const login=document.getElementById("loginForm");
 if(login) login.addEventListener("submit",async e=>{
  e.preventDefault();const msg=document.getElementById("loginMessage");
  try{const d=await api("/auth/login",{method:"POST",body:JSON.stringify({email:document.getElementById("loginEmail").value.trim(),password:document.getElementById("loginPassword").value})});localStorage.setItem("campusToken",d.token);localStorage.setItem("campusUser",JSON.stringify(d.user));location.href=d.user.role==="admin"?"admin.html":"dashboard.html";}
  catch(err){showMessage(msg,err.message,true);}
 });
});
