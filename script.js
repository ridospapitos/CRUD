const buttons = document.querySelectorAll(".action-button");
const postsList = document.getElementById("postsList")
let POSTS = [];
let lastViewedPost = {};
let defaultId = 2;

class Post {
  constructor(id, title = "") {
    (this.id = id), (this.title = title), (this.views = 0);
  }
}

buttons.forEach((button) => {
  button.addEventListener("click", async (event) => {
    const clickedBtn = event.target;
    const clickedType = clickedBtn.id;

    const parentDiv = clickedBtn.closest(".action-buttons");

    let IdInputValue = parentDiv.querySelector(".inputId").value;
    let textInputValue = parentDiv.querySelector(".inputText").value;

    if (clickedType === "send") {
      if (IdInputValue === "") IdInputValue = String(defaultId + 1);
      sendPost(IdInputValue, textInputValue);
      defaultId += 1;
    }

    if (clickedType === "load") {
      if (textInputValue === "") {
        finalId = IdInputValue || defaultId;
        await getPost(finalId);
        viewedPost(lastViewedPost.id, lastViewedPost.views);
      } else {
        getPostByTitle(textInputValue);
        viewedPost(lastViewedPost.id, lastViewedPost.views);
      }
    }

    if (clickedType === "delete") {
      if (textInputValue === "") {
        finalId = IdInputValue || defaultId;
        deletePost(finalId);
        defaultId -= 1;
      } else {
        await getAllPosts();
        POSTS.forEach((object) => {
          if (object.title === textInputValue) {
            deletePost(object.id);
          }
        });
      }
    }
  });
});

async function getPost(id) {
  try {
    const resp = await fetch(`http://localhost:3000/posts/${id}`);
    const data = await resp.json();
    lastViewedPost = data;
    POSTS = []
    POSTS.push(lastViewedPost)
    render(POSTS)
    viewedPost(lastViewedPost.id, lastViewedPost.views)
  } catch (err) {
    console.log(err);
  }
}

async function getPostByTitle(title) {
  try {
    const resp = await fetch(`http://localhost:3000/posts?title=${title}`);
    const data = await resp.json();
    POSTS = []
    data.forEach((object) => {
      POSTS.push(object)
      viewedPost(object.id, object.views);
    });
    render(POSTS)
  } catch (err) {
    console.log(err);
  }
}

async function sendPost(id, title) {
  const newPost = new Post(id, title);
  try {
    await fetch("http://localhost:3000/posts", {
      method: "POST",
      body: JSON.stringify(newPost),
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    console.log(err);
  }
}

async function deletePost(postId) {
  try {
    await fetch(`http://localhost:3000/posts/${postId}`, { method: "DELETE" });
  } catch (err) {
    console.log(err);
  }
}

async function getAllPosts() {
  try {
    const resp = await fetch(`http://localhost:3000/posts`);
    const data = await resp.json();
    POSTS = data;
    render(POSTS)
  } catch (err) {
    console.log(err);
  }
}

async function viewedPost(postId, viewsCount) {
  const newViews = viewsCount + 1;
  try {
    await fetch(`http://localhost:3000/posts/${postId}`, {
      method: "PATCH",
      body: JSON.stringify({
        views: newViews,
      }),
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (err) {
    console.log(err);
  }
}

function render(array) {
    const mappedPosts = array.map(inHtml).join('')
    postsList.innerHTML = mappedPosts
}

function inHtml(object) {
    return `
        <li>id: ${object.id}, title: ${object.title}, views: ${object.views}}'</li>
    `
}