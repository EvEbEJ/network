const followBtn = document.querySelector("#follow");
const followerNumber = document.querySelector("#followers");

followBtn.addEventListener("click", () => {
    fetch("../follow", {
        method: 'PUT',
        headers: {'X-CSRFToken': csrftoken},
        body: JSON.stringify({
            username: document.querySelector("#username").innerHTML
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.followed) {
            followBtn.classList.remove("btn-primary");
            followBtn.classList.add("btn-danger");
            followBtn.innerHTML = "Unfollow";
            followerNumber.innerHTML = parseInt(followerNumber.innerHTML) + 1;
        }
        else {
            followBtn.classList.remove("btn-danger");
            followBtn.classList.add("btn-primary");
            followBtn.innerHTML = "+ Follow";
            followerNumber.innerHTML = parseInt(followerNumber.innerHTML) - 1 >= 0 ? parseInt(followerNumber.innerHTML) - 1 : 0;
        }
    })
    .catch(error => console.log(error))
})