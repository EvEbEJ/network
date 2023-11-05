function editForm (postId, action) {
    const post = document.querySelector(postId);
    var form = document.createElement("div");
    form.action = action;
    form.classList.add("m-3", "p-3", "border", "border-secondary-subtle", "rounded");
    form.method = "PUT"
    form.innerHTML = `
        <h4>Edit Post</h4>
        <input name="post-id" type="hidden" value="${post.querySelector("#post-id").innerHTML}">
        <textarea name="post-text" id="post-text" class="form-control mt-3 mb-3"required>${post.querySelector("p").innerText}</textarea>
        <button class="btn btn-primary">Submit</button>
    `;
    form.querySelector("button").addEventListener("click", async () => {
        await fetch(postURL, {
            method: 'PUT',
            headers: {'X-CSRFToken': csrftoken},
            body: JSON.stringify({
                'post-id': post.querySelector("#post-id").innerHTML,
                'post-text':form.querySelector("#post-text").value,
            })
        })
        .then(response => response.json())
        .then(data => {
            const newText = document.createElement("p");
            newText.innerHTML = data.text;
            form.replaceWith(newText)
        })
        .catch(error => console.log(error))
    })
    post.querySelector("p").replaceWith(form);
}

async function likePost (postId) {
    const post = document.querySelector(postId);
    const id = post.querySelector("#post-id").innerHTML;
    await fetch (likeURL, {
        method: 'PUT',
        headers: {'X-CSRFToken': csrftoken},
        body: JSON.stringify({
            'post-id': id,
        })
    })
    .then(response => response.json())
    .then(data => {
        let postLikes = parseInt(post.querySelector("#likes-count").innerHTML);
        if (data.liked) {
            post.querySelector("#likes-count").innerHTML = postLikes + 1;
            post.querySelector("#likes-heart").style.color = "#d00";
        }
        else {
            post.querySelector("#likes-count").innerHTML = postLikes - 1 >= 0 ? postLikes - 1 : 1;
            post.querySelector("#likes-heart").style.color = "inherit";
        }
    })
    .catch(error => console.log(error))
}