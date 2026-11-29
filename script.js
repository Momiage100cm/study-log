
"use strict";

// HTMLの要素を取得する
const form = document.getElementById("study-form");
const subjectSelect = document.getElementById("subject");
const newSubjectInput = document.getElementById("new-subject");
const addSubjectButton = document.getElementById("add-subject");
const subjectList = document.getElementById("subject-list");

const durationInput = document.getElementById("duration");
const contentInput = document.getElementById("content");

const todayElement = document.getElementById("today");
const totalTimeElement = document.getElementById("total-time");
const recordCountElement = document.getElementById("record-count");
const recordList = document.getElementById("record-list");

// 今日の日付を取得する
const now = new Date();

const today = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, "0"),
  String(now.getDate()).padStart(2, "0")
].join("-");

todayElement.textContent = today;

// 保存済みの学習記録を読み込む
let records = JSON.parse(
  localStorage.getItem("studyRecords") || "[]"
);

// 保存済みの科目を読み込む
const savedSubjects = localStorage.getItem("studySubjects");

let subjects = savedSubjects === null
  ? [...new Set(records.map(record => record.subject).filter(Boolean))]
  : JSON.parse(savedSubjects);

// 学習記録を保存する
function saveRecords() {
  localStorage.setItem(
    "studyRecords",
    JSON.stringify(records)
  );
}

// 科目を保存する
function saveSubjects() {
  localStorage.setItem(
    "studySubjects",
    JSON.stringify(subjects)
  );
}

// 科目一覧を表示する
function displaySubjects() {
  // 選択欄を初期化
  subjectSelect.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = subjects.length > 0
    ? "科目を選択してください"
    : "先に科目を追加してください";

  subjectSelect.appendChild(defaultOption);

  // 選択肢を追加
  subjects.forEach(subject => {
    const option = document.createElement("option");
    option.value = subject;
    option.textContent = subject;
    subjectSelect.appendChild(option);
  });

  subjectSelect.disabled = subjects.length === 0;

  // 科目管理一覧を初期化
  subjectList.innerHTML = "";

  if (subjects.length === 0) {
    const message = document.createElement("p");
    message.textContent = "登録済みの科目はありません。";
    subjectList.appendChild(message);
    return;
  }

  // 科目一覧と削除ボタンを表示
  subjects.forEach((subject, index) => {
    const item = document.createElement("div");
    item.className = "subject-item";

    const name = document.createElement("span");
    name.textContent = subject;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "削除";
    deleteButton.className = "delete-button";

    deleteButton.addEventListener("click", () => {
      const confirmed = confirm(
        `「${subject}」を科目一覧から削除しますか？\n過去の学習記録は残ります。`
      );

      if (!confirmed) return;

      subjects.splice(index, 1);

      saveSubjects();
      displaySubjects();
    });

    item.appendChild(name);
    item.appendChild(deleteButton);

    subjectList.appendChild(item);
  });
}

// 新しい科目を追加する
addSubjectButton.addEventListener("click", () => {
  const newSubject = newSubjectInput.value.trim();

  if (!newSubject) {
    alert("科目名を入力してください。");
    return;
  }

  if (subjects.includes(newSubject)) {
    alert("この科目はすでに登録されています。");
    return;
  }

  subjects.push(newSubject);

  saveSubjects();
  displaySubjects();

  // 追加した科目を選択する
  subjectSelect.value = newSubject;

  newSubjectInput.value = "";
});

// 学習履歴を表示する
function displayRecords() {
  recordList.innerHTML = "";

  // 合計時間を計算
  const totalTime = records.reduce(
    (sum, record) => sum + record.duration,
    0
  );

  totalTimeElement.textContent = totalTime;
  recordCountElement.textContent = records.length;

  // 記録がない場合
  if (records.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent = "まだ記録がありません。";
    recordList.appendChild(message);
    return;
  }

  // 記録を一件ずつ表示
  records.forEach((record, index) => {
    const item = document.createElement("div");
    item.className = "record-item";

    const info = document.createElement("div");
    info.className = "record-info";

    const subject = document.createElement("strong");
    subject.textContent = record.subject;

    const content = document.createElement("p");
    content.textContent = record.content;

    const meta = document.createElement("p");
    meta.className = "record-meta";
    meta.textContent = `${record.date} / ${record.duration}分`;

    info.appendChild(subject);
    info.appendChild(content);
    info.appendChild(meta);

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.textContent = "削除";

    deleteButton.addEventListener("click", () => {
      records.splice(index, 1);
      saveRecords();
      displayRecords();
    });

    item.appendChild(info);
    item.appendChild(deleteButton);

    recordList.appendChild(item);
  });
}

// 学習記録を追加する
form.addEventListener("submit", (event) => {
  event.preventDefault();

  const subject = subjectSelect.value;
  const duration = Number(durationInput.value);
  const content = contentInput.value.trim();

  // 入力内容を確認
  if (
    !subject ||
    !content ||
    !Number.isInteger(duration) ||
    duration < 1 ||
    duration > 1440
  ) {
    alert("入力内容を確認してください。");
    return;
  }

  // 新しい記録を作成
  const newRecord = {
    subject: subject,
    duration: duration,
    content: content,
    date: today
  };

  records.push(newRecord);

  saveRecords();
  displayRecords();

  // 入力欄をリセット
  form.reset();
  subjectSelect.value = "";
});

// 最初の画面を表示
saveSubjects();
displaySubjects();
displayRecords();
