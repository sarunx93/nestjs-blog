const getPost = () =>
  fetch('http://localhost:3000/posts/')
    .then((res) => {
      return res.json();
    })
    .then((data) => console.log(data))
    .catch((error) => console.log(error));

getPost();
