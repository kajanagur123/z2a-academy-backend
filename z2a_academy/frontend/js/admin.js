
// Admin simple client - uses token
const loginForm = document.getElementById('loginForm');
const loginCard = document.getElementById('loginCard');
const adminPanel = document.getElementById('adminPanel');
const addStudentForm = document.getElementById('addStudentForm');
const subjectsWrap = document.getElementById('subjectsWrap');
const addSubBtn = document.getElementById('addSubBtn');
const adminSearchForm = document.getElementById('adminSearchForm');
const adminSearchResult = document.getElementById('adminSearchResult');

let token = localStorage.getItem('z2a_token') || null;
if(token) showAdminPanel();

loginForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const username = document.getElementById('adminUser').value;
  const password = document.getElementById('adminPass').value;
  const res = await fetch('/api/admin/login', {
    method:'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify({username,password})
  });
  if(!res.ok) return alert('Login failed');
  const data = await res.json();
  token = data.token;
  localStorage.setItem('z2a_token', token);
  showAdminPanel();
});

function showAdminPanel(){
  loginCard.classList.add('hidden');
  adminPanel.classList.remove('hidden');
}

function createSubjectRow(){
  const div = document.createElement('div');
  div.className = 'subjectRow';
  div.innerHTML = `<input class="subName" placeholder="Subject name" required />
                   <input class="subMarks" type="number" placeholder="Marks" required min="0" max="100" />
                   <button class="removeSub" type="button">Remove</button>`;
  subjectsWrap.appendChild(div);
  div.querySelector('.removeSub').onclick = ()=> {
    div.remove();
  };
}

addSubBtn.onclick = ()=>{
  const count = subjectsWrap.querySelectorAll('.subjectRow').length;
  if(count >= 10) return alert('Max 10 subjects');
  createSubjectRow();
};

addStudentForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const roll = document.getElementById('roll').value.trim();
  const dob = document.getElementById('dob').value;
  const grade = document.getElementById('grade').value.trim();
  const rows = subjectsWrap.querySelectorAll('.subjectRow');
  if(rows.length < 1) return alert('Add at least 1 subject');
  const subjects = Array.from(rows).map(r=>{
    return {
      subject_name: r.querySelector('.subName').value.trim(),
      marks: Number(r.querySelector('.subMarks').value)
    };
  });
  const payload = {name,roll,dob,grade,subjects};
  const res = await fetch('/api/admin/students', {
    method:'POST',
    headers: {'Content-Type':'application/json','Authorization':'Bearer '+token},
    body: JSON.stringify(payload)
  });
  if(!res.ok) {
    const txt = await res.text();
    return alert('Save failed: '+txt);
  }
  alert('Student saved');
  addStudentForm.reset();
});

adminSearchForm.addEventListener('submit', async (e)=>{
  e.preventDefault();
  const r = document.getElementById('adminSearchRoll').value.trim();
  if(!r) return alert('Enter roll');
  const res = await fetch(`/api/admin/students/${encodeURIComponent(r)}`, {
    headers: {'Authorization':'Bearer '+token}
  });
  if(!res.ok) return adminSearchResult.textContent = 'Not found or unauthorized';
  const data = await res.json();
  adminSearchResult.innerHTML = `<pre>${JSON.stringify(data, null, 2)}</pre>`;
});
fetch("https://your-backend.up.railway.app/api/admin/...")
