// app.js runs in the browser.
//
// The browser can't talk to the database directly. Instead, it uses fetch()
// to send a message to one of our Netlify Functions (in netlify/functions/),
// and the function talks to the database.
//
// "async" and "await" are needed whenever we talk to the server.
// "await" just means: wait for the server to answer before moving on.

let allItems = [];
let editingId = null;

// READ: get all the items from the server and show them on the page
async function loadItems() {
  const response = await fetch("/api/get-items");
  const items = await response.json();
  allItems=items;

  const list = document.getElementById("item-list");
  list.innerHTML = "";

  for (const item of items) {
    let rateNew="";
    if (item.rating){
      rateNew=`<span><strong>Rate:</strong> ${item.rating}</span>`;
    }

    let opinionNew="";
    if (item.opinion){
      opinionNew=`<span><strong>Opinion:</strong> ${item.opinion}</span>`;
    }

    list.innerHTML += `
      <li>
        <span><strong>Title:</strong> ${item.title}</span>
        <span><strong>Year:</strong>${item.year_r}</span>
        <span><strong>Status:</strong> ${item.status_m}</span>
        <span>${rateNew}</span>
        <span>${opinionNew}</span>
        <div>
          <button onclick="editItem(${item.id})">Edit</button>
          <button onclick="deleteItem(${item.id})">Delete</button>
        </div>
      </li>
    `;
  }
}


// CREATE: add a new item using the text in the input box
async function addItem() {
  const input = document.getElementById("Mtitle");
  const title = input.value;

  const input2 = document.getElementById("yReleased");
  const released =input2.value;

  const select= document.getElementById("status");
  const status=select.value;

  const select2=document.getElementById("rate");
  const rate=select2.value;

  const textarea=document.getElementById("opinion");
  const opinion=textarea.value;

  if (title === "") {
    alert("Please type the title");
    return;
  } else if (released===""){
    alert("Please type the year");
    return;
  } else if (status===""){
    alert("Please chose the status!");
    return;
  }

  const payload = {
  title: title,
  year_r: released,
  status_m: status,
  rating: rate === "" ? null : Number(rate),
  opinion: opinion === "" ? null : opinion,
  };

  if (editingId === null) {
  await fetch("/api/add-item", {
    method: "POST",
    body: JSON.stringify(payload),
    });
  } else {
    await fetch("/api/update-item", {
      method: "POST",
      body: JSON.stringify({ id: editingId, ...payload }),
    });
  }

  input.value = "";
  input2.value = "";
  select.value="";
  select2.value="";
  textarea.value="";

  editingId = null;
  document.getElementById("saveBtn").textContent = "Add";
  loadItems();
}


// UPDATE: ask for a new title, then save it
async function editItem(id) {
  const item = allItems.find(movie => movie.id === id);

    document.getElementById("Mtitle").value = item.title;
    document.getElementById("yReleased").value = item.year_r;
    document.getElementById("status").value = item.status_m;
    document.getElementById("rate").value = item.rating;
    document.getElementById("opinion").value = item.opinion || "";
    editingId = id;
    document.getElementById("saveBtn").textContent = "Save changes";
    window.scrollTo({ top: 300, behavior: "smooth" });

  loadItems();
}


// DELETE: remove an item
async function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this movie/serie?")) {
    return;
  }

  await fetch("/api/delete-item", {
    method: "POST",
    body: JSON.stringify({ id: id }),
  });

  loadItems();
}


// Show the items as soon as the page opens
loadItems();
