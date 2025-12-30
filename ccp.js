let books = [];
let students = [];
let loans = [];

let bookTitles = [];
let studentNames = [];
let bookTags = [];

let loanCounter = 1;

const tabBtns = document.querySelectorAll(".tabBtn");
const tabs = document.querySelectorAll(".tab");

function showTab(id) {
  for (let i = 0; i < tabs.length; i++) tabs[i].classList.add("hidden");
  document.getElementById(id).classList.remove("hidden");
  
  // Update active tab button
  for (let i = 0; i < tabBtns.length; i++) {
    tabBtns[i].classList.remove("active");
  }
  const activeBtn = document.querySelector(`[data-tab="${id}"]`);
  if (activeBtn) activeBtn.classList.add("active");
  
  renderAll();
}

for (let i = 0; i < tabBtns.length; i++) {
  tabBtns[i].addEventListener("click", function () {
    showTab(this.dataset.tab);
  });
}
showTab("booksTab");

function existsBookId(id) {
  for (let i = 0; i < books.length; i++) if (books[i].id === id) return true;
  return false;
}

function existsStudentId(id) {
  for (let i = 0; i < students.length; i++) if (students[i].id === id) return true;
  return false;
}

function recursiveSearchById(arr, id, index) {
  if (index >= arr.length) return -1;
  if (arr[index].id === id) return index;
  return recursiveSearchById(arr, id, index + 1);
}

function addBook(id, title, author, qty, tagsString) {
  if (existsBookId(id)) {
    alert("Book ID already exists!");
    return;
  }

  books.push({ id: id, author: author, total: qty, available: qty });
  bookTitles.push([title]);

  let tagsArr = [];
  if (tagsString.trim().length > 0) {
    let rawTags = tagsString.split(",");
    for (let i = 0; i < rawTags.length; i++) {
      let t = rawTags[i].trim();
      if (t.length > 0) {
        let chars = [];
        for (let j = 0; j < t.length; j++) chars.push(t[j]);
        tagsArr.push(chars);
      }
    }
  }
  bookTags.push(tagsArr);

  renderAll();
}

function deleteBook(id) {
  let idx = -1;
  for (let i = 0; i < books.length; i++) {
    if (books[i].id === id) { idx = i; break; }
  }
  if (idx === -1) return;

  for (let i = 0; i < loans.length; i++) {
    if (loans[i].bookId === id && loans[i].returned === false) {
      alert("Cannot delete: book is currently issued!");
      return;
    }
  }

  books.splice(idx, 1);
  bookTitles.splice(idx, 1);
  bookTags.splice(idx, 1);
  renderAll();
}

function addStudent(id, name, dept) {
  if (existsStudentId(id)) {
    alert("Student ID already exists!");
    return;
  }

  students.push({ id: id, dept: dept });
  studentNames.push([name]);
  renderAll();
}

function deleteStudent(id) {
  let idx = -1;
  for (let i = 0; i < students.length; i++) {
    if (students[i].id === id) { idx = i; break; }
  }
  if (idx === -1) return;

  for (let i = 0; i < loans.length; i++) {
    if (loans[i].studentId === id && loans[i].returned === false) {
      alert("Cannot delete: student has an active issued book!");
      return;
    }
  }

  students.splice(idx, 1);
  studentNames.splice(idx, 1);
  renderAll();
}

function issueBook(bookId, studentId, dueDate) {
  let bookIndex = recursiveSearchById(books, bookId, 0);
  if (bookIndex === -1) { alert("Book not found!"); return; }
  if (!existsStudentId(studentId)) { alert("Student not found!"); return; }
  if (books[bookIndex].available <= 0) { alert("Book not available!"); return; }

  books[bookIndex].available = books[bookIndex].available - 1;

  let loanId = "L" + String(loanCounter).padStart(3, "0");
  loanCounter++;

  let today = new Date().toISOString().slice(0, 10);
  let finalDue = (dueDate && dueDate.trim().length > 0) ? dueDate.trim() : today;

  loans.push({
    id: loanId,
    bookId: bookId,
    studentId: studentId,
    issueDate: today,
    dueDate: finalDue,
    returned: false
  });

  renderAll();
}

function returnBook(loanId) {
  let loanIndex = -1;
  for (let i = 0; i < loans.length; i++) {
    if (loans[i].id === loanId) { loanIndex = i; break; }
  }
  if (loanIndex === -1) { alert("Loan not found!"); return; }
  if (loans[loanIndex].returned === true) { alert("Already returned!"); return; }

  loans[loanIndex].returned = true;

  for (let i = 0; i < books.length; i++) {
    if (books[i].id === loans[loanIndex].bookId) {
      books[i].available = books[i].available + 1;
      break;
    }
  }

  renderAll();
}

function renderBooks() {
  const tbody = document.getElementById("booksTbody");
  tbody.innerHTML = "";

  for (let i = 0; i < books.length; i++) {
    let title = bookTitles[i] ? bookTitles[i][0] : "";
    let tr = document.createElement("tr");
    tr.className = "hover:bg-slate-800/30 transition-colors duration-200";
    tr.innerHTML = `
      <td class="py-3 px-4 font-medium text-slate-200">${books[i].id}</td>
      <td class="py-3 px-4 text-slate-300">${escapeHtml(title)}</td>
      <td class="py-3 px-4 text-slate-300">${escapeHtml(books[i].author)}</td>
      <td class="py-3 px-4 text-slate-300">${books[i].total}</td>
      <td class="py-3 px-4">
        <span class="px-2 py-1 rounded-full text-xs font-semibold ${books[i].available > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}">
          ${books[i].available}
        </span>
      </td>
      <td class="py-3 px-4">
        <button class="px-4 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-xs font-semibold shadow-md hover:shadow-rose-500/50 transition-all duration-200 transform hover:scale-105" data-del-book="${books[i].id}">🗑️ Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  }

  const delBtns = document.querySelectorAll("[data-del-book]");
  for (let i = 0; i < delBtns.length; i++) {
    delBtns[i].addEventListener("click", function () {
      deleteBook(this.dataset.delBook);
    });
  }
}

function renderStudents() {
  const tbody = document.getElementById("studentsTbody");
  tbody.innerHTML = "";

  for (let i = 0; i < students.length; i++) {
    let name = studentNames[i] ? studentNames[i][0] : "";
    let tr = document.createElement("tr");
    tr.className = "hover:bg-slate-800/30 transition-colors duration-200";
    tr.innerHTML = `
      <td class="py-3 px-4 font-medium text-slate-200">${students[i].id}</td>
      <td class="py-3 px-4 text-slate-300">${escapeHtml(name)}</td>
      <td class="py-3 px-4">
        <span class="px-2 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-400">
          ${escapeHtml(students[i].dept)}
        </span>
      </td>
      <td class="py-3 px-4">
        <button class="px-4 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-rose-500 hover:from-rose-500 hover:to-rose-400 text-xs font-semibold shadow-md hover:shadow-rose-500/50 transition-all duration-200 transform hover:scale-105" data-del-student="${students[i].id}">🗑️ Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  }

  const delBtns = document.querySelectorAll("[data-del-student]");
  for (let i = 0; i < delBtns.length; i++) {
    delBtns[i].addEventListener("click", function () {
      deleteStudent(this.dataset.delStudent);
    });
  }
}

function renderLoans() {
  const tbody = document.getElementById("loansTbody");
  tbody.innerHTML = "";

  for (let i = 0; i < loans.length; i++) {
    let tr = document.createElement("tr");
    tr.className = "hover:bg-slate-800/30 transition-colors duration-200";
    const isReturned = loans[i].returned;
    const returnStatus = isReturned 
      ? '<span class="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-400">✓ Yes</span>'
      : '<span class="px-2 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-400">⏳ No</span>';
    
    tr.innerHTML = `
      <td class="py-3 px-4 font-medium text-slate-200">${loans[i].id}</td>
      <td class="py-3 px-4 text-slate-300">${loans[i].bookId}</td>
      <td class="py-3 px-4 text-slate-300">${loans[i].studentId}</td>
      <td class="py-3 px-4 text-slate-300">${loans[i].issueDate}</td>
      <td class="py-3 px-4 text-slate-300">${loans[i].dueDate}</td>
      <td class="py-3 px-4">${returnStatus}</td>
    `;
    tbody.appendChild(tr);
  }
}

function renderAll() {
  renderBooks();
  renderStudents();
  renderLoans();
}

document.getElementById("bookForm").addEventListener("submit", function (e) {
  e.preventDefault();

  let id = document.getElementById("bookId").value.trim();
  let title = document.getElementById("bookTitle").value.trim();
  let author = document.getElementById("bookAuthor").value.trim();
  let qty = Number(document.getElementById("bookQty").value);
  let tags = document.getElementById("bookTagsInput").value;

  if (id === "" || title === "" || author === "" || qty <= 0) {
    alert("Please fill all book fields correctly!");
    return;
  }

  addBook(id, title, author, qty, tags);
  this.reset();
  document.getElementById("bookQty").value = 1;
});

document.getElementById("studentForm").addEventListener("submit", function (e) {
  e.preventDefault();

  let id = document.getElementById("studentId").value.trim();
  let name = document.getElementById("studentName").value.trim();
  let dept = document.getElementById("studentDept").value.trim();

  if (id === "" || name === "" || dept === "") {
    alert("Please fill all student fields!");
    return;
  }

  addStudent(id, name, dept);
  this.reset();
});

document.getElementById("issueForm").addEventListener("submit", function (e) {
  e.preventDefault();

  let bookId = document.getElementById("issueBookId").value.trim();
  let studentId = document.getElementById("issueStudentId").value.trim();
  let due = document.getElementById("issueDueDate").value.trim();

  if (bookId === "" || studentId === "") {
    alert("Book ID and Student ID are required!");
    return;
  }

  issueBook(bookId, studentId, due);
  this.reset();
});

document.getElementById("returnBtn").addEventListener("click", function () {
  let loanId = document.getElementById("returnLoanId").value.trim();
  if (loanId === "") { alert("Enter Loan ID!"); return; }
  returnBook(loanId);
  document.getElementById("returnLoanId").value = "";
});

document.getElementById("searchBookBtn").addEventListener("click", function () {
  let id = document.getElementById("searchBookId").value.trim();
  let box = document.getElementById("searchBookResult");
  if (id === "") { 
    box.innerHTML = '<div class="text-slate-400 italic">Enter a Book ID first.</div>'; 
    return; 
  }

  let idx = recursiveSearchById(books, id, 0);
  if (idx === -1) { 
    box.innerHTML = '<div class="text-rose-400 italic">❌ Book not found.</div>'; 
    return; 
  }

  let title = bookTitles[idx] ? bookTitles[idx][0] : "";
  const availabilityClass = books[idx].available > 0 
    ? 'text-emerald-400' 
    : 'text-rose-400';
  
  box.innerHTML = `
    <div class="space-y-2">
      <div class="flex items-center gap-2">
        <span class="text-slate-400">📖 ID:</span> 
        <span class="font-semibold text-indigo-400">${books[idx].id}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-slate-400">📚 Title:</span> 
        <span class="text-slate-200">${escapeHtml(title)}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-slate-400">✍️ Author:</span> 
        <span class="text-slate-200">${escapeHtml(books[idx].author)}</span>
      </div>
      <div class="flex items-center gap-2">
        <span class="text-slate-400">📊 Available:</span> 
        <span class="font-semibold ${availabilityClass}">${books[idx].available}/${books[idx].total}</span>
      </div>
    </div>
  `;
});

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

renderAll();