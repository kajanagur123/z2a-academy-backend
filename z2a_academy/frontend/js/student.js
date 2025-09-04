
const searchForm = document.getElementById('searchForm');
const resultSection = document.getElementById('resultSection');
const studentInfo = document.getElementById('studentInfo');
const marksTable = document.getElementById('marksTable');
const summary = document.getElementById('summary');
const downloadPdfBtn = document.getElementById('downloadPdfBtn');

searchForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const roll = document.getElementById('roll').value.trim();
  const dob = document.getElementById('dob').value;
  if(!roll || !dob) return alert('Enter roll and dob');
  const res = await fetch(`/api/students?roll=${encodeURIComponent(roll)}&dob=${encodeURIComponent(dob)}`);
  if(!res.ok) return alert('Student not found or server error');
  const data = await res.json();
  displayResult(data);
});

function displayResult(data){
  resultSection.classList.remove('hidden');
  studentInfo.innerHTML = `<strong>${data.name}</strong> — Roll: ${data.roll} — DOB: ${data.dob} — Grade: ${data.grade || ''}`;
  // table
  marksTable.innerHTML = "<tr><th>Subject</th><th>Marks</th></tr>";
  data.subjects.forEach(s=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${s.subject_name}</td><td>${s.marks}</td>`;
    marksTable.appendChild(tr);
  });
  summary.textContent = `Total: ${data.total} | Percentage: ${data.percentage}% | ${data.pass_fail}`;
  // wire pdf
  downloadPdfBtn.onclick = ()=> downloadPDF(data);
}

function downloadPDF(data){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text('Z2A Academy - Result', 14, 20);
  doc.setFontSize(12);
  doc.text(`Name: ${data.name}`, 14, 32);
  doc.text(`Roll: ${data.roll}`, 14, 40);
  doc.text(`DOB: ${data.dob}`, 14, 48);
  doc.text(`Grade: ${data.grade || ''}`, 14, 56);
  let y = 70;
  doc.text('Subjects:', 14, y);
  y += 6;
  data.subjects.forEach(s=>{
    doc.text(`${s.subject_name} : ${s.marks}`, 14, y);
    y+=6;
  });
  y+=6;
  doc.text(`Total: ${data.total}`, 14, y); y+=6;
  doc.text(`Percentage: ${data.percentage}%`, 14, y); y+=6;
  doc.text(`Result: ${data.pass_fail}`, 14, y);
  doc.save(`${data.roll}_result.pdf`);
}
fetch("https://your-backend.up.railway.app/api/student/...")
