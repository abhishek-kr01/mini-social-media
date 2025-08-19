class SocialMediaApp {
  constructor() {
    this.API_BASE = "http://localhost:3000/api";
    this.currentUserId = null;
    this.currentPostId = null;

    this.initializeElements();
    this.initializeEventListeners();
    this.loadUsers();
    this.loadPosts();
  }

  initializeElements() {
    // Navigation
    this.homeBtn = document.getElementById("homeBtn");
    this.profileBtn = document.getElementById("profileBtn");
    this.usersBtn = document.getElementById("usersBtn");

    // Sections
    this.homeSection = document.getElementById("homeSection");
    this.profileSection = document.getElementById("profileSection");
    this.usersSection = document.getElementById("usersSection");

    // User selection
    this.currentUserSelect = document.getElementById("currentUser");
    this.createUserBtn = document.getElementById("createUserBtn");

    // Create user modal
    this.createUserModal = document.getElementById("createUserModal");
    this.createUserForm = document.getElementById("createUserForm");

    // Create post
    this.createPostDiv = document.getElementById("createPost");
    this.postContentTextarea = document.getElementById("postContent");
    this.charCountSpan = document.getElementById("charCount");
    this.submitPostBtn = document.getElementById("submitPost");

    // Posts and comments
    this.postsContainer = document.getElementById("postsContainer");
    this.commentModal = document.getElementById("commentModal");
    this.commentsContainer = document.getElementById("commentsContainer");
    this.addCommentDiv = document.getElementById("addComment");
    this.commentContentTextarea = document.getElementById("commentContent");
    this.submitCommentBtn = document.getElementById("submitComment");

    // Users
    this.usersContainer = document.getElementById("usersContainer");
    this.profileContent = document.getElementById("profileContent");
  }

  initializeEventListeners() {
    // Navigation
    this.homeBtn.addEventListener("click", () => this.showSection("home"));
    this.profileBtn.addEventListener("click", () =>
      this.showSection("profile")
    );
    this.usersBtn.addEventListener("click", () => this.showSection("users"));

    // User selection
    this.currentUserSelect.addEventListener("change", (e) => {
      this.currentUserId = e.target.value ? parseInt(e.target.value) : null;
      this.toggleCreatePost();
      this.updateProfile();
    });

    // Create user
    this.createUserBtn.addEventListener("click", () => {
      this.createUserModal.style.display = "block";
    });

    this.createUserForm.addEventListener("submit", (e) => {
      e.preventDefault();
      this.createUser();
    });

    // Modal close buttons
    document.querySelectorAll(".close").forEach((closeBtn) => {
      closeBtn.addEventListener("click", (e) => {
        e.target.closest(".modal").style.display = "none";
      });
    });

    // Post creation
    this.postContentTextarea.addEventListener("input", () => {
      this.updateCharCount();
    });

    this.submitPostBtn.addEventListener("click", () => {
      this.createPost();
    });

    // Comment submission
    this.submitCommentBtn.addEventListener("click", () => {
      this.addComment();
    });

    // Click outside modal to close
    window.addEventListener("click", (e) => {
      if (e.target.classList.contains("modal")) {
        e.target.style.display = "none";
      }
    });
  }

  async makeRequest(endpoint, method = "GET", data = null) {
    try {
      const config = {
        method,
        headers: {
          "Content-Type": "application/json",
        },
      };

      if (data) {
        config.body = JSON.stringify(data);
      }

      const response = await fetch(`${this.API_BASE}${endpoint}`, config);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("API request failed:", error);
      this.showError("Network error. Please try again.");
      throw error;
    }
  }

  showError(message) {
    const errorDiv = document.createElement("div");
    errorDiv.className = "error";
    errorDiv.textContent = message;

    const container = document.querySelector(".container");
    container.insertBefore(errorDiv, container.firstChild);

    setTimeout(() => {
      if (errorDiv.parentNode) {
        errorDiv.parentNode.removeChild(errorDiv);
      }
    }, 5000);
  }

  showSuccess(message) {
    const successDiv = document.createElement("div");
    successDiv.className = "success";
    successDiv.textContent = message;

    const container = document.querySelector(".container");
    container.insertBefore(successDiv, container.firstChild);

    setTimeout(() => {
      if (successDiv.parentNode) {
        successDiv.parentNode.removeChild(successDiv);
      }
    }, 3000);
  }

  showSection(section) {
    // Hide all sections
    this.homeSection.style.display = "none";
    this.profileSection.style.display = "none";
    this.usersSection.style.display = "none";

    // Remove active class from all nav buttons
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.remove("active");
    });

    // Show selected section and activate button
    switch (section) {
      case "home":
        this.homeSection.style.display = "block";
        this.homeBtn.classList.add("active");
        break;
      case "profile":
        this.profileSection.style.display = "block";
        this.profileBtn.classList.add("active");
        this.updateProfile();
        break;
      case "users":
        this.usersSection.style.display = "block";
        this.usersBtn.classList.add("active");
        this.loadUsers();
        break;
    }
  }

  async loadUsers() {
    try {
      const users = await this.makeRequest("/users");
      this.populateUserSelect(users);
      this.displayUsers(users);
    } catch (error) {
      console.error("Failed to load users:", error);
    }
  }

  populateUserSelect(users) {
    this.currentUserSelect.innerHTML =
      '<option value="">Select a user...</option>';
    users.forEach((user) => {
      const option = document.createElement("option");
      option.value = user.id;
      option.textContent = user.username;
      this.currentUserSelect.appendChild(option);
    });
  }

  displayUsers(users) {
    this.usersContainer.innerHTML = "";

    if (users.length === 0) {
      this.usersContainer.innerHTML = '<p class="loading">No users found.</p>';
      return;
    }

    users.forEach((user) => {
      const userCard = this.createUserCard(user);
      this.usersContainer.appendChild(userCard);
    });
  }

  createUserCard(user) {
    const card = document.createElement("div");
    card.className = "user-card";

    const isCurrentUser = this.currentUserId === user.id;

    card.innerHTML = `
            <div class="user-info">
                <div class="user-avatar">
                    ${user.username.charAt(0).toUpperCase()}
                </div>
                <div class="user-details">
                    <h4>${user.username}</h4>
                    <p class="user-bio">${user.bio || "No bio available"}</p>
                    <p class="user-stats">
                        ${user.followersCount} followers • ${
      user.followingCount
    } following
                    </p>
                </div>
            </div>
            <div class="user-actions">
                ${
                  !isCurrentUser && this.currentUserId
                    ? `<button class="btn btn-small follow-btn" data-user-id="${user.id}">
                        Follow
                    </button>`
                    : ""
                }
            </div>
        `;

    // Add follow functionality
    const followBtn = card.querySelector(".follow-btn");
    if (followBtn) {
      followBtn.addEventListener("click", () => {
        this.toggleFollow(user.id, followBtn);
      });
    }

    return card;
  }

  async createUser() {
    const username = document.getElementById("newUsername").value.trim();
    const email = document.getElementById("newEmail").value.trim();
    const bio = document.getElementById("newBio").value.trim();

    if (!username || !email) {
      this.showError("Username and email are required.");
      return;
    }

    try {
      const newUser = await this.makeRequest("/users", "POST", {
        username,
        email,
        bio,
      });

      this.showSuccess("User created successfully!");
      this.createUserModal.style.display = "none";
      this.createUserForm.reset();

      // Add new user to select
      const option = document.createElement("option");
      option.value = newUser.id;
      option.textContent = newUser.username;
      this.currentUserSelect.appendChild(option);

      // Select the new user
      this.currentUserSelect.value = newUser.id;
      this.currentUserId = newUser.id;
      this.toggleCreatePost();

      // Reload users list
      this.loadUsers();
    } catch (error) {
      console.error("Failed to create user:", error);
    }
  }

  toggleCreatePost() {
    if (this.currentUserId) {
      this.createPostDiv.style.display = "block";
    } else {
      this.createPostDiv.style.display = "none";
    }
  }

  updateCharCount() {
    const content = this.postContentTextarea.value;
    const count = content.length;
    this.charCountSpan.textContent = count;

    const charCountDiv = this.charCountSpan.parentElement;
    charCountDiv.className = "char-count";

    if (count > 250) {
      charCountDiv.classList.add("warning");
    }
    if (count > 280) {
      charCountDiv.classList.add("danger");
    }

    this.submitPostBtn.disabled = count === 0 || count > 280;
  }

  async createPost() {
    const content = this.postContentTextarea.value.trim();

    if (!content) {
      this.showError("Post content cannot be empty.");
      return;
    }

    if (content.length > 280) {
      this.showError("Post content must be 280 characters or less.");
      return;
    }

    try {
      const newPost = await this.makeRequest("/posts", "POST", {
        userId: this.currentUserId,
        content,
      });

      this.showSuccess("Post created successfully!");
      this.postContentTextarea.value = "";
      this.updateCharCount();

      // Reload posts to show the new one
      this.loadPosts();
    } catch (error) {
      console.error("Failed to create post:", error);
    }
  }

  async loadPosts() {
    try {
      const posts = await this.makeRequest("/posts");
      this.displayPosts(posts);
    } catch (error) {
      console.error("Failed to load posts:", error);
    }
  }

  displayPosts(posts) {
    this.postsContainer.innerHTML = "";

    if (posts.length === 0) {
      this.postsContainer.innerHTML =
        '<p class="loading">No posts found. Create the first post!</p>';
      return;
    }

    posts.forEach((post) => {
      const postElement = this.createPostElement(post);
      this.postsContainer.appendChild(postElement);
    });
  }

  createPostElement(post) {
    const postDiv = document.createElement("div");
    postDiv.className = "post";

    const isLiked =
      this.currentUserId && post.likes.includes(this.currentUserId);

    postDiv.innerHTML = `
            <div class="post-header">
                <div class="post-avatar">
                    ${post.user.username.charAt(0).toUpperCase()}
                </div>
                <span class="post-user">${post.user.username}</span>
                <span class="post-time">${this.formatTime(
                  post.timestamp
                )}</span>
            </div>
            <div class="post-content">${post.content}</div>
            <div class="post-actions">
                <button class="btn btn-like btn-small ${
                  isLiked ? "liked" : ""
                }" 
                        data-post-id="${post.id}" 
                        ${!this.currentUserId ? "disabled" : ""}>
                    ${isLiked ? "❤️" : "🤍"} Like
                </button>
                <span class="action-count">${post.likesCount}</span>
                
                <button class="btn btn-small comment-btn" data-post-id="${
                  post.id
                }">
                    💬 Comment
                </button>
                <span class="action-count">${post.commentsCount}</span>
            </div>
        `;

    // Add event listeners
    const likeBtn = postDiv.querySelector(".btn-like");
    if (likeBtn && !likeBtn.disabled) {
      likeBtn.addEventListener("click", () => {
        this.toggleLike(post.id, likeBtn);
      });
    }

    const commentBtn = postDiv.querySelector(".comment-btn");
    commentBtn.addEventListener("click", () => {
      this.showComments(post.id);
    });

    return postDiv;
  }

  async toggleLike(postId, likeBtn) {
    if (!this.currentUserId) return;

    try {
      const result = await this.makeRequest(`/posts/${postId}/like`, "POST", {
        userId: this.currentUserId,
      });

      const isLiked = result.likes.includes(this.currentUserId);

      likeBtn.textContent = `${isLiked ? "❤️" : "🤍"} Like`;
      likeBtn.classList.toggle("liked", isLiked);

      // Update like count
      const countSpan = likeBtn.nextElementSibling;
      countSpan.textContent = result.likesCount;
    } catch (error) {
      console.error("Failed to toggle like:", error);
    }
  }

  async showComments(postId) {
    this.currentPostId = postId;

    try {
      const comments = await this.makeRequest(`/posts/${postId}/comments`);
      this.displayComments(comments);

      // Show/hide add comment section based on user selection
      if (this.currentUserId) {
        this.addCommentDiv.style.display = "block";
        this.commentContentTextarea.value = "";
      } else {
        this.addCommentDiv.style.display = "none";
      }

      this.commentModal.style.display = "block";
    } catch (error) {
      console.error("Failed to load comments:", error);
    }
  }

  displayComments(comments) {
    this.commentsContainer.innerHTML = "";

    if (comments.length === 0) {
      this.commentsContainer.innerHTML =
        '<p class="loading">No comments yet. Be the first to comment!</p>';
      return;
    }

    comments.forEach((comment) => {
      const commentDiv = this.createCommentElement(comment);
      this.commentsContainer.appendChild(commentDiv);
    });
  }

  createCommentElement(comment) {
    const commentDiv = document.createElement("div");
    commentDiv.className = "comment";

    commentDiv.innerHTML = `
            <div class="comment-header">
                <span class="comment-user">${comment.user.username}</span>
                <span class="comment-time">${this.formatTime(
                  comment.timestamp
                )}</span>
            </div>
            <div class="comment-content">${comment.content}</div>
        `;

    return commentDiv;
  }

  async addComment() {
    const content = this.commentContentTextarea.value.trim();

    if (!content) {
      this.showError("Comment cannot be empty.");
      return;
    }

    try {
      const newComment = await this.makeRequest(
        `/posts/${this.currentPostId}/comments`,
        "POST",
        {
          userId: this.currentUserId,
          content,
        }
      );

      // Add new comment to the display
      const commentElement = this.createCommentElement(newComment);
      this.commentsContainer.appendChild(commentElement);

      this.commentContentTextarea.value = "";
      this.showSuccess("Comment added successfully!");

      // Update comment count in the main feed
      this.loadPosts();
    } catch (error) {
      console.error("Failed to add comment:", error);
    }
  }

  async toggleFollow(userId, followBtn) {
    if (!this.currentUserId) return;

    try {
      const result = await this.makeRequest(`/users/${userId}/follow`, "POST", {
        userId: this.currentUserId,
      });

      followBtn.textContent = result.isFollowing ? "Unfollow" : "Follow";
      followBtn.classList.toggle("btn-danger", result.isFollowing);

      // Update the user stats in the card
      const userCard = followBtn.closest(".user-card");
      const statsElement = userCard.querySelector(".user-stats");
      statsElement.textContent = `${result.followersCount} followers • ${result.followingCount} following`;
    } catch (error) {
      console.error("Failed to toggle follow:", error);
    }
  }

  async updateProfile() {
    if (!this.currentUserId) {
      this.profileContent.innerHTML =
        '<p class="loading">Please select a user to view profile.</p>';
      return;
    }

    try {
      const user = await this.makeRequest(`/users/${this.currentUserId}`);

      this.profileContent.innerHTML = `
                <div class="profile-header">
                    <div class="profile-avatar">
                        ${user.username.charAt(0).toUpperCase()}
                    </div>
                    <h2>${user.username}</h2>
                    <p class="user-bio">${user.bio || "No bio available"}</p>
                    <div class="profile-stats">
                        <div class="stat">
                            <div class="stat-number">${
                              user.followersCount
                            }</div>
                            <div class="stat-label">Followers</div>
                        </div>
                        <div class="stat">
                            <div class="stat-number">${
                              user.followingCount
                            }</div>
                            <div class="stat-label">Following</div>
                        </div>
                    </div>
                </div>
            `;
    } catch (error) {
      console.error("Failed to load profile:", error);
      this.profileContent.innerHTML =
        '<p class="error">Failed to load profile.</p>';
    }
  }

  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return "Today";
    } else if (diffDays <= 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  }
}

// Initialize the app when the DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new SocialMediaApp();
});
