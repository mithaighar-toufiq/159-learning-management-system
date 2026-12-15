"use strict";
var KEY="tousi159-lms-v1";
function uid(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,7);}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function inr(n){return "Rs. "+Number(n||0).toLocaleString("en-IN");}
function today(){return new Date().toISOString().slice(0,10);}
function L(t,m,ty){return{id:uid("l"),title:t,mins:m,type:ty||"Video"};}
function seed(){
  var c1={id:"c1",title:"Python Programming Basics",instructor:"Priya Nair",category:"Programming",level:"Beginner",price:1499,weeks:6,desc:"Variables, loops, functions and small projects in Python.",lessons:[L("Setup and first program",25),L("Variables and data types",40),L("Loops and conditions",45),L("Functions and modules",50)]};
  var c2={id:"c2",title:"Web Development with HTML and CSS",instructor:"Rahul Verma",category:"Programming",level:"Beginner",price:1999,weeks:8,desc:"Build responsive pages with semantic HTML and modern CSS.",lessons:[L("HTML structure",35),L("CSS layout and flexbox",55),L("Responsive design",45),L("Publish your site",30)]};
  var c3={id:"c3",title:"Data Analysis with Spreadsheets",instructor:"Sana Iqbal",category:"Data",level:"Intermediate",price:2499,weeks:5,desc:"Clean, summarise and chart data with formulas and pivot tables.",lessons:[L("Cleaning messy data",40,"Reading"),L("Formulas that matter",50),L("Pivot tables",45,"Practice"),L("Charts and dashboards",40)]};
  var c4={id:"c4",title:"Spoken English for Work",instructor:"Meera Joseph",category:"Language",level:"Beginner",price:999,weeks:4,desc:"Meetings, calls and presentations with confidence.",lessons:[L("Introductions",20,"Live class"),L("Meeting phrases",30),L("Presenting ideas",35),L("Interview practice",40,"Live class")]};
  var c5={id:"c5",title:"Digital Marketing Foundations",instructor:"Arjun Patel",category:"Business",level:"Intermediate",price:2999,weeks:6,desc:"SEO, social media and ads basics for small businesses.",lessons:[L("Marketing funnel",35),L("SEO basics",50),L("Social media planning",40),L("Measuring results",35,"Practice")]};
  var c6={id:"c6",title:"Advanced JavaScript Patterns",instructor:"Priya Nair",category:"Programming",level:"Advanced",price:3499,weeks:7,desc:"Closures, async patterns, modules and testing.",lessons:[L("Closures deep dive",45),L("Promises and async",55),L("Module design",40),L("Testing your code",45,"Practice")]};
  return{
    courses:[c1,c2,c3,c4,c5,c6],
    enrollments:[
      {id:"e1",courseId:"c1",student:"Aarav Kumar",done:[c1.lessons[0].id,c1.lessons[1].id],date:"2026-11-20"},
      {id:"e2",courseId:"c2",student:"Aarav Kumar",done:[c2.lessons[0].id],date:"2026-11-25"},
      {id:"e3",courseId:"c1",student:"Divya Reddy",done:c1.lessons.map(function(x){return x.id;}),date:"2026-11-10"},
      {id:"e4",courseId:"c4",student:"Kiran Shah",done:[],date:"2026-12-01"},
      {id:"e5",courseId:"c3",student:"Divya Reddy",done:[c3.lessons[0].id,c3.lessons[1].id,c3.lessons[2].id],date:"2026-11-15"}
    ],
    quizzes:[
      {id:"q1",courseId:"c1",title:"Python Basics Quiz",questions:[
        {q:"Which keyword defines a function in Python?",options:["func","def","function","lambda only"],answer:1},
        {q:"What does len([1,2,3]) return?",options:["2","3","6","Error"],answer:1},
        {q:"Which symbol starts a comment?",options:["//","#","--","/*"],answer:1},
        {q:"Which type stores key-value pairs?",options:["list","tuple","dict","set"],answer:2}
      ]},
      {id:"q2",courseId:"c2",title:"HTML and CSS Quiz",questions:[
        {q:"Which tag creates a link?",options:["link","a","href","url"],answer:1},
        {q:"Which CSS property sets text colour?",options:["font-color","text-style","color","foreground"],answer:2},
        {q:"Flexbox main axis default direction is?",options:["column","row","grid","none"],answer:1}
      ]},
      {id:"q3",courseId:"c3",title:"Spreadsheet Quiz",questions:[
        {q:"Which function adds a range?",options:["ADD","TOTAL","SUM","COUNT"],answer:2},
        {q:"A pivot table is used to?",options:["Summarise data","Draw images","Send email","Compile code"],answer:0}
      ]}
    ],
    attempts:[
      {id:"a1",quizId:"q1",student:"Divya Reddy",score:4,total:4,date:"2026-11-28"},
      {id:"a2",quizId:"q1",student:"Aarav Kumar",score:3,total:4,date:"2026-12-02"}
    ],
    certificates:[
      {id:"cert1",student:"Divya Reddy",courseId:"c1",date:"2026-11-30",code:"LMS-2026-0001"}
    ]
  };
}
var state;
try{var raw=localStorage.getItem(KEY);state=raw?JSON.parse(raw):seed();if(!state.courses)throw new Error("bad");}catch(e){state=seed();}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch(e){}}
function $(id){return document.getElementById(id);}
function msg(text,isErr){var m=$("msg");m.textContent=text;m.className="msg show"+(isErr?" error":"");}
function courseById(id){return state.courses.filter(function(c){return c.id===id;})[0];}
function quizById(id){return state.quizzes.filter(function(q){return q.id===id;})[0];}
function studentName(){return $("studentName").value.trim();}
function progressOf(en){var c=courseById(en.courseId);if(!c||!c.lessons.length)return 0;var valid=en.done.filter(function(id){return c.lessons.some(function(l){return l.id===id;});});return Math.round(valid.length/c.lessons.length*100);}
function enrolledCount(cid){return state.enrollments.filter(function(e){return e.courseId===cid;}).length;}

function renderStats(){
  var lessons=state.courses.reduce(function(s,c){return s+c.lessons.length;},0);
  var students={};state.enrollments.forEach(function(e){students[e.student.toLowerCase()]=1;});
  var avgProg=state.enrollments.length?Math.round(state.enrollments.reduce(function(s,e){return s+progressOf(e);},0)/state.enrollments.length):0;
  var avgScore=state.attempts.length?Math.round(state.attempts.reduce(function(s,a){return s+a.score/a.total*100;},0)/state.attempts.length):0;
  var revenue=state.enrollments.reduce(function(s,e){var c=courseById(e.courseId);return s+(c?c.price:0);},0);
  var items=[[state.courses.length,"Courses"],[lessons,"Lessons"],[Object.keys(students).length,"Students"],[state.enrollments.length,"Enrollments"],[avgProg+"%","Avg progress"],[state.attempts.length,"Quiz attempts"],[avgScore+"%","Avg quiz score"],[state.certificates.length,"Certificates"],[inr(revenue),"Enrollment value (demo)"]];
  $("stats").innerHTML=items.map(function(i){return '<div class="stat"><b>'+esc(i[0])+'</b><span>'+esc(i[1])+'</span></div>';}).join("");
  var cats={};state.courses.forEach(function(c){cats[c.category]=(cats[c.category]||0)+1;});
  var max=Math.max.apply(null,Object.keys(cats).map(function(k){return cats[k];}).concat([1]));
  $("catMix").innerHTML=Object.keys(cats).sort().map(function(k){
    return '<div class="bar-row"><span>'+esc(k)+'</span><div class="bar"><i style="width:'+Math.round(cats[k]/max*100)+'%"></i></div><span>'+cats[k]+'</span></div>';
  }).join("")||'<p class="empty">No courses yet.</p>';
  $("recentAttempts").innerHTML=state.attempts.length?'<table><tr><th>Student</th><th>Quiz</th><th>Score</th></tr>'+
    state.attempts.slice(-5).reverse().map(function(a){var q=quizById(a.quizId);return '<tr><td>'+esc(a.student)+'</td><td>'+esc(q?q.title:"(deleted)")+'</td><td>'+a.score+'/'+a.total+'</td></tr>';}).join("")+'</table>'
    :'<p class="empty">No attempts yet.</p>';
  var top=state.courses.slice().sort(function(a,b){return enrolledCount(b.id)-enrolledCount(a.id);}).slice(0,5);
  $("topCourses").innerHTML='<table><tr><th>Course</th><th>Instructor</th><th>Enrolled</th><th>Price</th></tr>'+
    top.map(function(c){return '<tr><td>'+esc(c.title)+'</td><td>'+esc(c.instructor)+'</td><td>'+enrolledCount(c.id)+'</td><td>'+inr(c.price)+'</td></tr>';}).join("")+'</table>';
}

function renderCourses(){
  var cats=[];state.courses.forEach(function(c){if(cats.indexOf(c.category)<0)cats.push(c.category);});
  var cur=$("catFilter").value;
  $("catFilter").innerHTML='<option value="">All categories</option>'+cats.sort().map(function(c){return '<option'+(c===cur?" selected":"")+'>'+esc(c)+'</option>';}).join("");
  var q=$("courseSearch").value.trim().toLowerCase(),cat=$("catFilter").value,lev=$("levelFilter").value,sort=$("courseSort").value;
  var list=state.courses.filter(function(c){
    return(!cat||c.category===cat)&&(!lev||c.level===lev)&&(!q||(c.title+" "+c.instructor+" "+c.category+" "+c.desc).toLowerCase().indexOf(q)>=0);
  });
  list.sort(function(a,b){
    if(sort==="priceAsc")return a.price-b.price;
    if(sort==="priceDesc")return b.price-a.price;
    if(sort==="lessons")return b.lessons.length-a.lessons.length;
    if(sort==="enrolled")return enrolledCount(b.id)-enrolledCount(a.id);
    return a.title.localeCompare(b.title);
  });
  var me=studentName().toLowerCase();
  $("courseGrid").innerHTML=list.length?list.map(function(c){
    var mine=state.enrollments.some(function(e){return e.courseId===c.id&&e.student.toLowerCase()===me;});
    return '<article class="course"><div><span class="tag">'+esc(c.category)+'</span><span class="tag amber">'+esc(c.level)+'</span></div>'+
      '<h3>'+esc(c.title)+'</h3><p class="meta">by '+esc(c.instructor)+'<br>'+c.lessons.length+' lessons &middot; '+c.weeks+' weeks &middot; '+enrolledCount(c.id)+' enrolled</p>'+
      '<p class="meta">'+esc(c.desc)+'</p><div class="price">'+(c.price===0?"Free":inr(c.price))+'</div>'+
      '<div class="row"><button class="primary small" data-enroll="'+c.id+'" '+(mine?"disabled":"")+'>'+(mine?"Enrolled":"Enroll")+'</button>'+
      '<button class="small" data-detail="'+c.id+'">View lessons</button></div></article>';
  }).join(""):'<p class="empty">No courses match your search.</p>';
  Array.prototype.forEach.call(document.querySelectorAll("[data-enroll]"),function(b){b.addEventListener("click",function(){enroll(b.getAttribute("data-enroll"));});});
  Array.prototype.forEach.call(document.querySelectorAll("[data-detail]"),function(b){b.addEventListener("click",function(){showDetail(b.getAttribute("data-detail"));});});
}
function showDetail(cid){
  var c=courseById(cid);if(!c)return;
  $("courseDetail").innerHTML='<h3>'+esc(c.title)+'</h3><p class="meta">'+esc(c.instructor)+' &middot; '+esc(c.category)+' &middot; '+esc(c.level)+' &middot; '+inr(c.price)+'</p>'+
    (c.lessons.length?c.lessons.map(function(l,i){return '<div class="lesson"><span>'+(i+1)+'. '+esc(l.title)+'</span><span class="meta">'+esc(l.type)+' &middot; '+l.mins+' min</span></div>';}).join(""):'<p class="empty">No lessons yet. Add lessons in Instructor Studio.</p>');
}
function enroll(cid){
  var name=studentName();
  if(name.length<2){msg("Enter your name in the sidebar first (at least 2 characters).",true);return;}
  if(state.enrollments.some(function(e){return e.courseId===cid&&e.student.toLowerCase()===name.toLowerCase();})){msg("Already enrolled in this course.",true);return;}
  state.enrollments.push({id:uid("e"),courseId:cid,student:name,done:[],date:today()});
  save();renderAll();msg("Enrolled in "+courseById(cid).title+". See My Learning to start.");
}

function renderLearning(){
  var me=studentName().toLowerCase();
  var mine=state.enrollments.filter(function(e){return e.student.toLowerCase()===me;});
  if(!mine.length){$("enrollList").innerHTML='<div class="card"><p class="empty">No enrollments for "'+esc(studentName()||"(no name)")+'". Go to Courses and enroll.</p></div>';return;}
  $("enrollList").innerHTML=mine.map(function(en){
    var c=courseById(en.courseId);if(!c)return "";
    var pct=progressOf(en);
    return '<div class="card"><h3>'+esc(c.title)+'</h3><p class="meta">Enrolled '+esc(en.date)+' &middot; '+esc(c.instructor)+'</p>'+
      '<div class="progress"><i style="width:'+pct+'%"></i></div><p class="meta" data-progress="'+en.id+'">'+pct+'% complete ('+en.done.length+'/'+c.lessons.length+' lessons)</p>'+
      c.lessons.map(function(l){var done=en.done.indexOf(l.id)>=0;
        return '<label class="lesson"><span><input type="checkbox" data-lesson="'+en.id+'|'+l.id+'" '+(done?"checked":"")+'> '+esc(l.title)+'</span><span class="meta">'+esc(l.type)+' &middot; '+l.mins+' min</span></label>';
      }).join("")+
      '<div class="row" style="margin-top:10px"><button class="small danger" data-unenroll="'+en.id+'">Unenroll</button></div></div>';
  }).join("");
  Array.prototype.forEach.call(document.querySelectorAll("[data-lesson]"),function(cb){cb.addEventListener("change",function(){
    var parts=cb.getAttribute("data-lesson").split("|"),en=state.enrollments.filter(function(x){return x.id===parts[0];})[0];
    if(!en)return;
    if(cb.checked&&en.done.indexOf(parts[1])<0)en.done.push(parts[1]);
    if(!cb.checked)en.done=en.done.filter(function(id){return id!==parts[1];});
    var issued=false;
    if(progressOf(en)===100&&!state.certificates.some(function(ct){return ct.courseId===en.courseId&&ct.student.toLowerCase()===en.student.toLowerCase();})){
      state.certificates.push({id:uid("cert"),student:en.student,courseId:en.courseId,date:today(),code:"LMS-"+new Date().getFullYear()+"-"+String(state.certificates.length+1).padStart(4,"0")});
      issued=true;
    }
    save();renderAll();
    msg(issued?"Course complete. Certificate issued - see Certificates tab.":"Progress updated: "+progressOf(en)+"%");
  });});
  Array.prototype.forEach.call(document.querySelectorAll("[data-unenroll]"),function(b){b.addEventListener("click",function(){
    state.enrollments=state.enrollments.filter(function(e){return e.id!==b.getAttribute("data-unenroll");});
    save();renderAll();msg("Unenrolled.");
  });});
}

var activeQuiz=null;
function renderQuizzes(){
  var cur=$("quizSel").value;
  $("quizSel").innerHTML=state.quizzes.map(function(q){var c=courseById(q.courseId);return '<option value="'+q.id+'"'+(q.id===cur?" selected":"")+'>'+esc(q.title)+(c?" ("+esc(c.title)+")":"")+' - '+q.questions.length+' questions</option>';}).join("");
  $("attemptList").innerHTML=state.attempts.length?'<table><tr><th>Date</th><th>Student</th><th>Quiz</th><th>Score</th><th>Result</th></tr>'+
    state.attempts.slice().reverse().map(function(a){var q=quizById(a.quizId);var pct=Math.round(a.score/a.total*100);
      return '<tr><td>'+esc(a.date)+'</td><td>'+esc(a.student)+'</td><td>'+esc(q?q.title:"(deleted)")+'</td><td>'+a.score+'/'+a.total+' ('+pct+'%)</td><td><span class="pill'+(pct>=60?"":" fail")+'">'+(pct>=60?"Pass":"Retry")+'</span></td></tr>';}).join("")+'</table>'
    :'<p class="empty">No attempts yet.</p>';
}
function startQuiz(){
  var q=quizById($("quizSel").value);
  if(!q){msg("No quiz available.",true);return;}
  if(studentName().length<2){msg("Enter your name in the sidebar first.",true);return;}
  activeQuiz=q;
  $("quizArea").innerHTML='<h3>'+esc(q.title)+'</h3><p class="meta">Answer all '+q.questions.length+' questions. Pass mark 60%.</p>'+
    q.questions.map(function(qu,i){
      return '<div class="q"><p>'+(i+1)+'. '+esc(qu.q)+'</p>'+qu.options.map(function(op,j){
        return '<label><input type="radio" name="qq'+i+'" value="'+j+'"> '+esc(op)+'</label>';
      }).join("")+'</div>';
    }).join("")+'<div class="row" style="margin-top:14px"><button class="primary" id="submitQuizBtn">Submit answers</button></div><p class="err" id="quizErr"></p><div id="quizResult"></div>';
  $("submitQuizBtn").addEventListener("click",submitQuiz);
}
function submitQuiz(){
  if(!activeQuiz)return;
  var answers=[],missing=0;
  activeQuiz.questions.forEach(function(qu,i){
    var sel=document.querySelector('input[name="qq'+i+'"]:checked');
    if(!sel)missing++;else answers[i]=Number(sel.value);
  });
  if(missing){$("quizErr").textContent="Please answer all questions ("+missing+" left).";return;}
  $("quizErr").textContent="";
  var score=0;
  activeQuiz.questions.forEach(function(qu,i){if(answers[i]===qu.answer)score++;});
  var total=activeQuiz.questions.length,pct=Math.round(score/total*100);
  state.attempts.push({id:uid("a"),quizId:activeQuiz.id,student:studentName(),score:score,total:total,date:today()});
  save();renderStats();renderQuizzes();
  $("quizResult").innerHTML='<p style="margin-top:14px"><strong>Score: '+score+'/'+total+' ('+pct+'%) - '+(pct>=60?"Pass":"Below pass mark, try again")+'</strong></p>'+
    activeQuiz.questions.map(function(qu,i){
      var ok=answers[i]===qu.answer;
      return '<div class="lesson"><span>'+(i+1)+'. '+esc(qu.q)+'</span><span class="pill'+(ok?"":" fail")+'">'+(ok?"Correct":"Correct answer: "+esc(qu.options[qu.answer]))+'</span></div>';
    }).join("");
  msg("Quiz submitted. Score "+score+"/"+total+".");
}

function renderCerts(){
  var q=$("certSearch").value.trim().toLowerCase();
  var list=state.certificates.filter(function(ct){var c=courseById(ct.courseId);return!q||(ct.student+" "+(c?c.title:"")+" "+ct.code).toLowerCase().indexOf(q)>=0;});
  $("certList").innerHTML=list.length?list.slice().reverse().map(function(ct){var c=courseById(ct.courseId);
    return '<div class="cert"><span class="tag amber">Certificate of Completion</span><p><b>'+esc(ct.student)+'</b></p><p class="meta">completed <strong>'+esc(c?c.title:"(course removed)")+'</strong> on '+esc(ct.date)+'<br>Certificate code: '+esc(ct.code)+' &middot; Demo certificate, not an accredited credential.</p></div>';
  }).join(""):'<div class="card"><p class="empty">No certificates match.</p></div>';
}

function renderInstructor(){
  $("lfCourse").innerHTML=state.courses.map(function(c){return '<option value="'+c.id+'">'+esc(c.title)+'</option>';}).join("");
  $("manageList").innerHTML=state.courses.length?'<table><tr><th>Course</th><th>Lessons</th><th>Enrolled</th><th>Price</th><th>Actions</th></tr>'+
    state.courses.map(function(c){return '<tr><td>'+esc(c.title)+'<br><span class="meta">'+esc(c.instructor)+'</span></td><td>'+c.lessons.length+'</td><td>'+enrolledCount(c.id)+'</td><td>'+inr(c.price)+'</td>'+
      '<td><div class="row"><button class="small" data-edit="'+c.id+'">Edit</button><button class="small danger" data-del="'+c.id+'">Delete</button></div></td></tr>';}).join("")+'</table>'
    :'<p class="empty">No courses.</p>';
  Array.prototype.forEach.call(document.querySelectorAll("[data-edit]"),function(b){b.addEventListener("click",function(){
    var c=courseById(b.getAttribute("data-edit"));if(!c)return;
    $("cfId").value=c.id;$("cfTitle").value=c.title;$("cfInstructor").value=c.instructor;$("cfCategory").value=c.category;
    $("cfLevel").value=c.level;$("cfPrice").value=c.price;$("cfWeeks").value=c.weeks;$("cfDesc").value=c.desc;
    $("courseFormTitle").textContent="Edit course";$("cfSubmit").textContent="Update course";msg("Editing: "+c.title);
  });});
  Array.prototype.forEach.call(document.querySelectorAll("[data-del]"),function(b){b.addEventListener("click",function(){
    var id=b.getAttribute("data-del"),c=courseById(id);
    state.courses=state.courses.filter(function(x){return x.id!==id;});
    state.enrollments=state.enrollments.filter(function(e){return e.courseId!==id;});
    save();renderAll();msg("Deleted course: "+(c?c.title:id));
  });});
  var byStudent={};
  state.enrollments.forEach(function(e){if(!byStudent[e.student])byStudent[e.student]=[];byStudent[e.student].push(e);});
  var names=Object.keys(byStudent).sort();
  $("studentList").innerHTML=names.length?'<table><tr><th>Student</th><th>Courses</th><th>Avg progress</th></tr>'+
    names.map(function(n){var es=byStudent[n];var avg=Math.round(es.reduce(function(s,e){return s+progressOf(e);},0)/es.length);
      return '<tr><td>'+esc(n)+'</td><td>'+es.length+'</td><td>'+avg+'%</td></tr>';}).join("")+'</table>'
    :'<p class="empty">No students enrolled yet.</p>';
}

function renderAll(){renderStats();renderCourses();renderLearning();renderQuizzes();renderCerts();renderInstructor();}

Array.prototype.forEach.call(document.querySelectorAll("#mainNav button"),function(b){
  b.addEventListener("click",function(){
    Array.prototype.forEach.call(document.querySelectorAll("#mainNav button"),function(x){x.classList.remove("active");});
    b.classList.add("active");
    Array.prototype.forEach.call(document.querySelectorAll(".view"),function(v){v.classList.remove("active");});
    $("view-"+b.getAttribute("data-view")).classList.add("active");
  });
});
["courseSearch","catFilter","levelFilter","courseSort"].forEach(function(id){$(id).addEventListener("input",renderCourses);$(id).addEventListener("change",renderCourses);});
$("certSearch").addEventListener("input",renderCerts);
$("studentName").addEventListener("input",function(){renderCourses();renderLearning();});
$("roleSel").addEventListener("change",function(){
  var inst=$("roleSel").value==="instructor";
  $("roleNote").textContent=inst?"Instructor view: use Instructor Studio to manage courses and lessons.":"Student view: enroll, learn, take quizzes.";
  msg(inst?"Instructor view on. Open Instructor Studio.":"Student view on.");
});
$("startQuizBtn").addEventListener("click",startQuiz);
$("resetBtn").addEventListener("click",function(){state=seed();save();$("courseDetail").innerHTML="";$("quizArea").innerHTML="";renderAll();msg("Demo data reset.");});
$("cfCancel").addEventListener("click",function(){$("courseForm").reset();$("cfId").value="";$("cfPrice").value=999;$("cfWeeks").value=4;$("courseFormTitle").textContent="Add course";$("cfSubmit").textContent="Save course";$("cfErr").textContent="";});
$("courseForm").addEventListener("submit",function(ev){
  ev.preventDefault();
  var title=$("cfTitle").value.trim(),inst=$("cfInstructor").value.trim(),cat=$("cfCategory").value.trim();
  var price=Number($("cfPrice").value),weeks=Number($("cfWeeks").value);
  if(title.length<3){$("cfErr").textContent="Title must be at least 3 characters.";return;}
  if(inst.length<2){$("cfErr").textContent="Instructor name is required.";return;}
  if(cat.length<2){$("cfErr").textContent="Category is required.";return;}
  if(isNaN(price)||price<0){$("cfErr").textContent="Price must be 0 or more (INR).";return;}
  if(isNaN(weeks)||weeks<1||weeks>52){$("cfErr").textContent="Duration must be 1 to 52 weeks.";return;}
  $("cfErr").textContent="";
  var id=$("cfId").value;
  if(id){
    var c=courseById(id);if(!c){$("cfErr").textContent="Course no longer exists.";return;}
    c.title=title;c.instructor=inst;c.category=cat;c.level=$("cfLevel").value;c.price=Math.round(price);c.weeks=weeks;c.desc=$("cfDesc").value.trim();
    msg("Course updated: "+title);
  }else{
    state.courses.push({id:uid("c"),title:title,instructor:inst,category:cat,level:$("cfLevel").value,price:Math.round(price),weeks:weeks,desc:$("cfDesc").value.trim(),lessons:[]});
    msg("Course added: "+title+". Now add lessons below.");
  }
  save();$("cfCancel").click();renderAll();
});
$("lessonForm").addEventListener("submit",function(ev){
  ev.preventDefault();
  var c=courseById($("lfCourse").value),title=$("lfTitle").value.trim(),mins=Number($("lfMins").value);
  if(!c){$("lfErr").textContent="Select a course first.";return;}
  if(title.length<3){$("lfErr").textContent="Lesson title must be at least 3 characters.";return;}
  if(isNaN(mins)||mins<1||mins>600){$("lfErr").textContent="Minutes must be 1 to 600.";return;}
  $("lfErr").textContent="";
  c.lessons.push(L(title,mins,$("lfType").value));
  save();$("lfTitle").value="";renderAll();msg("Lesson added to "+c.title+".");
});
save();renderAll();
