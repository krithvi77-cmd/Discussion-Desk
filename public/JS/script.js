let questions = {};

const STORAGE_KEY = "questionsData";

let count = Object.keys(questions).length;
let a;
let k;
let b;
let commentId;
let replyId;
let getTitle, getCategory, getDetail;
let getComments = 0;
let getVotedCount = 1;
let ansContainer = document.getElementById('answer-container');
let replyObj = {};

async function loadSaved() {
  try {
    const res = await fetch('/api/data');
    const data = await res.json();
    if (data && typeof data === "object") {
      questions = data;
    }
  } catch (e) {
    console.log("Could not fetch questions from server:", e);
  }
  ensureReplyObjects();
  count = Object.keys(questions).length ? Math.max(...Object.keys(questions).map(k => parseInt(k))) + 1 : 0;
}

function ensureReplyObjects() {
  Object.keys(questions).forEach(k => {
    if (!questions[k].replyObject) questions[k].replyObject = {};
    if (!Array.isArray(questions[k].comments)) questions[k].comments = [];
    if (typeof questions[k].vote === "undefined") questions[k].vote = 0;
  });
}

async function saveData() {
  try {
    await fetch('/api/data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(questions)
    });
  } catch (e) {
    console.error("Failed to save questions to server:", e);
  }
}

async function sumbit_feedback(){
 getTitle   = document.getElementById('title').value;
 getCategory = document.getElementById('category').value; 
 getDetail   = document.getElementById('detail').value; 
 
 if(getTitle.trim() && getCategory.trim() && getDetail.trim()){
   questions[count] = {
     title: String(getTitle),
     category: String(getCategory),
     detail: String(getDetail),
     comments: [],
     replyObject: {},
     vote: 0
   };
   count++;
   await saveData();
   toDashboard();
   document.getElementById('container').style.display = "flex";
   document.getElementById('container1').style.display = "none";
   document.getElementById('title').value = '';
   document.getElementById('detail').value   = '';
 } else {
   alert("Please fill all fields.");
 }
}

async function post(){
 let postMessage = document.getElementById('postMessage').value;
 if (!postMessage || postMessage.trim() == "") return;
 if (!Array.isArray(questions[a].comments)) questions[a].comments = [];
 questions[a].comments.unshift(postMessage);
 document.getElementById('postMessage').value = '';
 const selector = `[data-comments="${a}"]`;
 const selectorElem = document.querySelector(selector);
 if (selectorElem) selectorElem.innerText = questions[a].comments.length;
 await saveData();
 const currentCard = document.querySelector(`[data-id="${a}"]`);
 if (currentCard) view(currentCard);
}

async function addReply(){
   let replyMessage = document.getElementById('replayMessage').value;
   if(!replyMessage || replyMessage.trim() == "") return;
   if (!questions[a].replyObject) questions[a].replyObject = {};
   if (!Array.isArray(questions[a].replyObject[commentId])) questions[a].replyObject[commentId] = [];
   questions[a].replyObject[commentId].unshift(replyMessage);
   document.getElementById('replayMessage').value = '';
   const selector = `[reply-id="${commentId}"]`;
   const parent = document.querySelector(selector);
   if (parent) {
     const replyDiv =  document.createElement('div');
     replyDiv.classList.add('comment2');
     replyDiv.innerHTML = ` 
      <div class="avatar"><img src="https://i.pravatar.cc/40?img=1"/></div>
          <div class="comment-body">
            <div class="comment-header">
              <div>
                <strong>Krithvi shai</strong><br>
                <span>@Shai</span>
              </div>
              <a href="#" class="reply1">Reply</a>
            </div>
            <p class="comment-text">
              ${replyMessage}
            </p>
          </div>
     `;
     parent.appendChild(replyDiv);
   }
   await saveData();
}

document.addEventListener("DOMContentLoaded", async () => {
  await loadSaved();
  ensureReplyObjects();
  toDashboard();
});


function addFeedback(){
 document.getElementById('container').style.display = "none";
 document.getElementById('container1').style.display = "block"; 
 document.getElementById('container2').style.display = "none";   
}

function goback(){
 document.getElementById('container').style.display = "flex";
 document.getElementById('container1').style.display = "none";  
 document.getElementById('container2').style.display = "none";  
 document.getElementById("add-reply").style.display = "none";
 document.getElementById('comments').innerHTML = "";
 document.getElementById('answer-container').innerHTML = "";
 toDashboard();
}

function view(num){
   k = num;
   a = num.getAttribute("data-id");
   document.getElementById("add-comment").style.display = "block";

   // build main card content in #cardContainer (use same ids as your original)
   const cardContainer = document.getElementById("cardContainer");
   if (!cardContainer) return;

   cardContainer.innerHTML = `
    <div class="vote-box" onclick="invote()">
            <button class="vote-btn">▲</button>
            <span class="vote-count" data-vote=${a}>${questions[a].vote}</span>
        </div>

        <div class="card-content">
            <h3 id="detail-title">${questions[a].title}</h3>
            <p class="body-2" id="detail-det">
            ${questions[a].detail}
            </p>
            <span class="tag" id="detail-cat">${questions[a].category}</span>
        </div>
        
         <div class="reply">
        <span class="reply-icon">💬</span>
        <span class="reply-count" data-comments=${a}>${questions[a].comments.length}</span>
   `;

   document.getElementById('container').style.display = "none";
   document.getElementById('container2').style.display = "block";  

 
   const commentsContainer = document.getElementById('comments');
   commentsContainer.innerHTML = '';

   if (!Array.isArray(questions[a].comments)) questions[a].comments = [];

 
   for (let i = 0; i < questions[a].comments.length; i++) {
      const repliesDiv =  document.createElement('div');
      const commentDiv =  document.createElement('div');

      commentDiv.classList.add('comment');
      repliesDiv.setAttribute('reply-id', `${i}`);           
      repliesDiv.setAttribute("onclick", "reply(this)");
      repliesDiv.classList.add('comment1');
      commentDiv.innerHTML = ` 
        <div class="avatar"><img src="https://i.pravatar.cc/40?img=1"/></div>
        <div class="comment-body">
          <div class="comment-header">
            <div>
              <strong>krithvi shai</strong><br>
              <span>@shai</span>
            </div>
            <a href="#" class="reply1" id="replyLink">Reply</a>
          </div>
          <p class="comment-text">
            ${questions[a].comments[i]}
          </p>
        </div>
      `;
      repliesDiv.appendChild(commentDiv);
      commentsContainer.appendChild(repliesDiv);


      const repliesForThis = (questions[a].replyObject && questions[a].replyObject[i]) ? questions[a].replyObject[i] : [];
      if (Array.isArray(repliesForThis) && repliesForThis.length) {
     
        for (let r = 0; r < repliesForThis.length; r++) {
          const replyDiv = document.createElement('div');
          replyDiv.classList.add('comment2');
          replyDiv.innerHTML = `
            <div class="avatar"><img src="https://i.pravatar.cc/40?img=1"/></div>
            <div class="comment-body">
              <div class="comment-header">
                <div>
                  <strong>Krithvi shai</strong><br>
                  <span>@shai</span>
                </div>
                <a href="#" class="reply1">Reply</a>
              </div>
              <p class="comment-text">
                ${repliesForThis[r]}
              </p>
            </div>
          `;
          repliesDiv.appendChild(replyDiv);
        }
      }
   }
}

function toDashboard(){

  ansContainer = document.getElementById('answer-container');
  if (!ansContainer) return;
  ansContainer.innerHTML = '';


  const keys = Object.keys(questions)
    .map(k => parseInt(k, 10))
    .filter(n => !isNaN(n))
    .sort((a,b)=>a-b);

  for (let idx = keys.length - 1; idx >= 0; idx--) {
    const i = keys[idx];
    const q = questions[i];

    const newDiv = document.createElement('div');
    newDiv.classList.add('card');
    newDiv.setAttribute("onclick", `view(this)`);
    newDiv.setAttribute("data-id", `${i}`);
    newDiv.innerHTML = `<div class="vote-box">
                            <button class="vote-btn">▲</button>
                            <span class="vote-count">${q.vote}</span>
                        </div>

                        <div class="card-content">
                            <h3 id="detail-title">${q.title}</h3>
                            <p class="body-2" id="detail-det">
                            ${q.detail}
                            </p>
                            <span class="tag" id="detail-cat">${q.category}</span>
                        </div>

                    <div class="reply">
                        <span class="reply-icon">💬</span>
                        <span class="reply-count">${q.comments.length}</span>
                    </div>`;
    ansContainer.appendChild(newDiv);
  }
}

function tagSort(num){
 b = num.innerText;
 if(!(b == 'All')){
   toSort(b);
 }
 else{
   toDashboard();
 }
}

function toSort(num){
  const container = document.getElementById('answer-container');
  if (!container) return;
  container.innerHTML = '';

  // iterate keys and show only category matches (newest-first)
  const keys = Object.keys(questions).map(k => parseInt(k,10)).filter(n => !isNaN(n)).sort((a,b)=>a-b);
  for (let idx = keys.length - 1; idx >= 0; idx--) {
    const x = keys[idx];
    if (num === questions[x].category) {
      const newDiv = document.createElement('div');
      newDiv.classList.add('card');
      newDiv.setAttribute("onclick", `view(this)`);
      newDiv.setAttribute("data-id", `${x}`);
      newDiv.innerHTML = `<div class="vote-box">
                          <button class="vote-btn">▲</button>
                          <span class="vote-count">${questions[x].vote}</span>
                      </div>
                      <div class="card-content">
                          <h3 id="detail-title">${questions[x].title}</h3>
                          <p class="body-2" id="detail-det">
                          ${questions[x].detail}
                          </p>
                          <span class="tag" id="detail-cat">${questions[x].category}</span>
                      </div>
                      <div class="reply">
                          <span class="reply-icon">💬</span>
                          <span class="reply-count">${questions[x].comments.length}</span>
                      </div>`;
      container.appendChild(newDiv);
    }
  }
}

function invote(){
  
   if (typeof questions[a] !== "undefined") {
     questions[a].vote = (questions[a].vote || 0) + 1;
     saveData();
     const selector = `[data-vote="${a}"]`;
     const el = document.querySelector(selector);
     if (el) el.innerText = questions[a].vote;
     
     toDashboard();
   }
}

(function attachCharCount() {
  const wordCount = document.getElementById('postMessage');
  if (wordCount) {
    wordCount.addEventListener("input", (event) => {
      let count = wordCount.value.length;
      if (count >= 250) {
        wordCount.value = wordCount.value.substring(0, 250);
        count = 250;
      }
      const el = document.getElementById('char-count');
      if (el) el.innerHTML = `${250 - count} Characters left`;
    });
  }

  const replyWordCount = document.getElementById('replayMessage');
  if (replyWordCount) {
    replyWordCount.addEventListener("input", (event) => {
      let count = replyWordCount.value.length;
      if (count >= 250) {
        replyWordCount.value = replyWordCount.value.substring(0, 250);
        count = 250;
      }
      const el = document.getElementById('reply-count');
      if (el) el.innerHTML = `${250 - count} Characters left`;
    });
  }
})();


function reply(num){
 document.getElementById("add-comment").style.display = "none";
 document.getElementById("add-reply").style.display = "block";

 commentId = num.getAttribute('reply-id'); 


 const selector = `[reply-id="${commentId}"]`;
 const container = document.querySelector(selector);
 if (!container) return;

 const existingReplies = container.querySelectorAll('.comment2');
 existingReplies.forEach(n => n.remove());


 const repliesFor = (questions[a].replyObject && questions[a].replyObject[commentId]) ? questions[a].replyObject[commentId] : [];
 if (Array.isArray(repliesFor) && repliesFor.length) {
   for (let i = 0; i < repliesFor.length; i++) {
     const replyDiv = document.createElement('div');
     replyDiv.classList.add('comment2');
     replyDiv.innerHTML = ` 
      <div class="avatar"><img src="https://i.pravatar.cc/40?img=1"/></div>
          <div class="comment-body">
            <div class="comment-header">
              <div>
                <strong>Krithvi shai</strong><br>
                <span>@shai</span>
              </div>
              <a href="#" class="reply1">Reply</a>
            </div>
            <p class="comment-text">
              ${repliesFor[i]}
            </p>
          </div>
     `;
     container.appendChild(replyDiv);
   }
 }
}



const container = document.getElementById("tag-container");
    const boxes = container.querySelectorAll(".tag");


    boxes.forEach(box => {
      box.addEventListener("click", () => {
       
        boxes.forEach(b => b.classList.remove("active"));
     
      box.classList.add("active");
      });
    });

function backToComment(){

   document.getElementById("add-comment").style.display = "block";
   document.getElementById("add-reply").style.display = "none";
}