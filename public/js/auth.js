// This file submits account forms and handles dashboard login details.
const accountForm = document.querySelector("#register-form, #login-form");
const formMessage = document.querySelector("#form-message");

function showMessage(message) {
  if (formMessage) {
    formMessage.textContent = message;
  }
}

function submitAccountForm(event) {
  event.preventDefault();
  showMessage("");

  const username = accountForm.elements.username.value;
  const password = accountForm.elements.password.value;
  const confirmation = accountForm.elements.confirmPassword;

  if (confirmation && password !== confirmation.value) {
    showMessage("Those passwords do not match.");
    confirmation.focus();
    return;
  }

  const submitButton = accountForm.querySelector('button[type="submit"]');
  const formDetails = {
    username: username,
    password: password
  };

  if (accountForm.id === "register-form") {
    formDetails.confirmPassword = confirmation.value;
  }

  submitButton.disabled = true;

  fetch(accountForm.dataset.endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(formDetails)
  })
    .then(function(response) {
      return response.json().then(function(result) {
        if (!response.ok) {
          showMessage(result.message || "Please check your details and try again.");
          return;
        }

        if (accountForm.id === "login-form") {
          window.location.assign("/dashboard");
          return;
        }

        showMessage(result.message + " Go to the login page to sign in.");
        accountForm.reset();
      });
    })
    .catch(function(error) {
      showMessage("We could not reach the server. Please try again.");
      console.error(error);
    })
    .finally(function() {
      submitButton.disabled = false;
    });
}

if (accountForm) {
  accountForm.addEventListener("submit", submitAccountForm);
}

const welcomeUsername = document.querySelector("#welcome-username");

function loadDashboardUsername() {
  fetch("/api/auth/me")
    .then(function(response) {
      if (!response.ok) {
        window.location.assign("/login");
        return null;
      }

      return response.json();
    })
    .then(function(user) {
      if (user) {
        welcomeUsername.textContent = user.username;
      }
    })
    .catch(function(error) {
      showMessage("We could not load your account details. Please refresh the page.");
      console.error(error);
    });
}

if (welcomeUsername) {
  loadDashboardUsername();
}

const logoutButton = document.querySelector("#logout-button");

function logOut() {
  logoutButton.disabled = true;

  fetch("/api/auth/logout", { method: "POST" })
    .then(function(response) {
      if (!response.ok) {
        showMessage("We could not log you out. Please try again.");
        logoutButton.disabled = false;
        return;
      }

      window.location.assign("/");
    })
    .catch(function(error) {
      showMessage("We could not log you out. Please try again.");
      logoutButton.disabled = false;
      console.error(error);
    });
}

if (logoutButton) {
  logoutButton.addEventListener("click", logOut);
}

const reviewForm = document.querySelector("#review-form");
const reviewMessage = document.querySelector("#review-message");
const reviewRoom = document.querySelector("#review-room");
const reviewRating = document.querySelector("#review-rating");
const reviewText = document.querySelector("#review-text");
const reviewId = document.querySelector("#review-id");
const myReviewsList = document.querySelector("#my-reviews-list");
let dashboardRooms = [];
let myReviews = [];

function showReviewMessage(message) {
  reviewMessage.textContent = message;
}

function loadReviewRooms() {
  fetch("/api/rooms")
    .then(function(response) {
      if (!response.ok) {
        throw new Error("Could not load rooms.");
      }

      return response.json();
    })
    .then(function(rooms) {
      if (!Array.isArray(rooms)) {
        throw new Error("Room data is not a list.");
      }

      dashboardRooms = rooms;

      for (let i = 0; i < dashboardRooms.length; i++) {
        const option = document.createElement("option");
        option.value = dashboardRooms[i].id;
        option.textContent = dashboardRooms[i].name;
        reviewRoom.appendChild(option);
      }

      loadMyReviews();
    })
    .catch(function(error) {
      showReviewMessage("We could not load the room list. Please refresh the page.");
      console.error(error);
    });
}

function loadMyReviews() {
  fetch("/api/my-reviews")
    .then(function(response) {
      return response.json().then(function(result) {
        if (!response.ok) {
          showReviewMessage(result.message || "We could not load your reviews.");
          return null;
        }

        return result;
      });
    })
    .then(function(reviews) {
      if (reviews) {
        myReviews = reviews;
        renderMyReviews();
      }
    })
    .catch(function(error) {
      showReviewMessage("We could not load your reviews. Please refresh the page.");
      console.error(error);
    });
}

function createMyReviewCard(review) {
  const card = document.createElement("article");
  card.className = "dashboard-review-card";

  const roomHeading = document.createElement("h3");
  let roomName = "Escape room";

  for (let i = 0; i < dashboardRooms.length; i++) {
    if (dashboardRooms[i].id === review.roomId) {
      roomName = dashboardRooms[i].name;
    }
  }

  roomHeading.textContent = roomName;
  card.appendChild(roomHeading);

  const ratingLine = document.createElement("p");
  ratingLine.className = "dashboard-review-rating";
  ratingLine.textContent = "Rating: " + review.rating + " out of 5";
  card.appendChild(ratingLine);

  const reviewLine = document.createElement("p");
  reviewLine.className = "dashboard-review-text";
  reviewLine.textContent = review.text;
  card.appendChild(reviewLine);

  const actions = document.createElement("div");
  actions.className = "review-actions";

  const editButton = document.createElement("button");
  editButton.className = "button button-small";
  editButton.type = "button";
  editButton.dataset.reviewId = review.id;
  editButton.textContent = "Edit";
  editButton.addEventListener("click", editMyReview);
  actions.appendChild(editButton);

  const deleteButton = document.createElement("button");
  deleteButton.className = "button button-small review-delete-button";
  deleteButton.type = "button";
  deleteButton.dataset.reviewId = review.id;
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", deleteMyReview);
  actions.appendChild(deleteButton);

  card.appendChild(actions);
  return card;
}

function renderMyReviews() {
  while (myReviewsList.firstChild) {
    myReviewsList.removeChild(myReviewsList.firstChild);
  }

  if (myReviews.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "You have not written any reviews yet.";
    myReviewsList.appendChild(emptyMessage);
    return;
  }

  for (let i = 0; i < myReviews.length; i++) {
    myReviewsList.appendChild(createMyReviewCard(myReviews[i]));
  }
}

function editMyReview(event) {
  const selectedId = Number(event.currentTarget.dataset.reviewId);

  for (let i = 0; i < myReviews.length; i++) {
    if (myReviews[i].id === selectedId) {
      reviewId.value = myReviews[i].id;
      reviewRoom.value = myReviews[i].roomId;
      reviewRoom.disabled = true;
      reviewRating.value = myReviews[i].rating;
      reviewText.value = myReviews[i].text;
      reviewForm.querySelector('button[type="submit"]').textContent = "Update review";
      showReviewMessage("Editing your review. Change its rating or text, then save.");
      reviewRating.focus();
    }
  }
}

function resetReviewForm() {
  reviewForm.reset();
  reviewId.value = "";
  reviewRoom.disabled = false;
  reviewForm.querySelector('button[type="submit"]').textContent = "Add review";
}

function submitReview(event) {
  event.preventDefault();
  showReviewMessage("");

  const reviewDetails = {
    rating: reviewRating.value,
    text: reviewText.value
  };
  let endpoint = "/api/reviews";

  if (reviewId.value) {
    endpoint += "/" + reviewId.value + "/update";
  } else {
    reviewDetails.roomId = reviewRoom.value;
  }

  const submitButton = reviewForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;

  fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reviewDetails)
  })
    .then(function(response) {
      return response.json().then(function(result) {
        if (!response.ok) {
          showReviewMessage(result.message || "Please check your review and try again.");
          return;
        }

        showReviewMessage(result.message);
        resetReviewForm();
        loadMyReviews();
      });
    })
    .catch(function(error) {
      showReviewMessage("We could not save your review. Please try again.");
      console.error(error);
    })
    .finally(function() {
      submitButton.disabled = false;
    });
}

function deleteMyReview(event) {
  const selectedId = event.currentTarget.dataset.reviewId;

  if (!window.confirm("Are you sure?")) {
    return;
  }

  const deleteButton = event.currentTarget;
  deleteButton.disabled = true;

  fetch("/api/reviews/" + selectedId + "/delete", { method: "POST" })
    .then(function(response) {
      return response.json().then(function(result) {
        if (!response.ok) {
          showReviewMessage(result.message || "We could not delete your review.");
          deleteButton.disabled = false;
          return;
        }

        showReviewMessage(result.message);
        loadMyReviews();
      });
    })
    .catch(function(error) {
      showReviewMessage("We could not delete your review. Please try again.");
      deleteButton.disabled = false;
      console.error(error);
    });
}

if (reviewForm) {
  reviewForm.addEventListener("submit", submitReview);
  loadReviewRooms();
}
