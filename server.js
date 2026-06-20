const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 3000;

// Middleware
// app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// In-memory database (replace with real database in production)
let users = [
  {
    id: 1,
    username: "Nisha Singh",
    email: "nishan@example.com",
    bio: "Web developer",
    followers: [],
    following: [],
  },
  {
    id: 2,
    username: "neha",
    email: "nh@example.com",
    bio: "Designer",
    followers: [],
    following: [],
  },
];

let posts = [
  {
    id: 1,
    userId: 1,
    content: "Hello world! This is my first post.",
    likes: [],
    comments: [],
    timestamp: new Date(),
  },
  {
    id: 2,
    userId: 2,
    content: "Beautiful sunset today! 🌅",
    likes: [1],
    comments: [],
    timestamp: new Date(),
  },
];

let comments = [];

// Helper functions
const findUserById = (id) => users.find((user) => user.id === parseInt(id));
const findPostById = (id) => posts.find((post) => post.id === parseInt(id));
const generateId = (array) => Math.max(...array.map((item) => item.id), 0) + 1;

// Routes

// Get all users
app.get("/api/users", (req, res) => {
  const usersWithoutSensitiveData = users.map((user) => ({
    id: user.id,
    username: user.username,
    bio: user.bio,
    followersCount: user.followers.length,
    followingCount: user.following.length,
  }));
  res.json(usersWithoutSensitiveData);
});

// Get user by ID
app.get("/api/users/:id", (req, res) => {
  const user = findUserById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const userWithoutSensitiveData = {
    id: user.id,
    username: user.username,
    bio: user.bio,
    followersCount: user.followers.length,
    followingCount: user.following.length,
  };

  res.json(userWithoutSensitiveData);
});

// Create new user
app.post("/api/users", (req, res) => {
  const { username, email, bio } = req.body;

  if (!username || !email) {
    return res.status(400).json({ error: "Username and email are required" });
  }

  // Check if username already exists
  if (users.find((user) => user.username === username)) {
    return res.status(400).json({ error: "Username already exists" });
  }

  const newUser = {
    id: generateId(users),
    username,
    email,
    bio: bio || "",
    followers: [],
    following: [],
  };

  users.push(newUser);

  const userResponse = {
    id: newUser.id,
    username: newUser.username,
    bio: newUser.bio,
    followersCount: 0,
    followingCount: 0,
  };

  res.status(201).json(userResponse);
});

// Get all posts
app.get("/api/posts", (req, res) => {
  const postsWithUserData = posts
    .map((post) => {
      const user = findUserById(post.userId);
      return {
        id: post.id,
        content: post.content,
        likes: post.likes,
        likesCount: post.likes.length,
        commentsCount: post.comments.length,
        timestamp: post.timestamp,
        user: {
          id: user.id,
          username: user.username,
        },
      };
    })
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.json(postsWithUserData);
});

// Create new post
app.post("/api/posts", (req, res) => {
  const { userId, content } = req.body;

  if (!userId || !content) {
    return res.status(400).json({ error: "User ID and content are required" });
  }

  const user = findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const newPost = {
    id: generateId(posts),
    userId: parseInt(userId),
    content,
    likes: [],
    comments: [],
    timestamp: new Date(),
  };

  posts.push(newPost);

  const postResponse = {
    id: newPost.id,
    content: newPost.content,
    likes: newPost.likes,
    likesCount: 0,
    commentsCount: 0,
    timestamp: newPost.timestamp,
    user: {
      id: user.id,
      username: user.username,
    },
  };

  res.status(201).json(postResponse);
});

// Like/Unlike post
app.post("/api/posts/:id/like", (req, res) => {
  const { userId } = req.body;
  const post = findPostById(req.params.id);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  if (!findUserById(userId)) {
    return res.status(404).json({ error: "User not found" });
  }

  const userIdInt = parseInt(userId);
  const likeIndex = post.likes.indexOf(userIdInt);

  if (likeIndex > -1) {
    // Unlike
    post.likes.splice(likeIndex, 1);
  } else {
    // Like
    post.likes.push(userIdInt);
  }

  res.json({ likes: post.likes, likesCount: post.likes.length });
});

// Add comment to post
app.post("/api/posts/:id/comments", (req, res) => {
  const { userId, content } = req.body;
  const post = findPostById(req.params.id);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const user = findUserById(userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  if (!content) {
    return res.status(400).json({ error: "Comment content is required" });
  }

  const newComment = {
    id: generateId(comments),
    postId: parseInt(req.params.id),
    userId: parseInt(userId),
    content,
    timestamp: new Date(),
  };

  comments.push(newComment);
  post.comments.push(newComment.id);

  const commentResponse = {
    id: newComment.id,
    content: newComment.content,
    timestamp: newComment.timestamp,
    user: {
      id: user.id,
      username: user.username,
    },
  };

  res.status(201).json(commentResponse);
});

// Get comments for a post
app.get("/api/posts/:id/comments", (req, res) => {
  const post = findPostById(req.params.id);

  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const postComments = comments
    .filter((comment) => comment.postId === parseInt(req.params.id))
    .map((comment) => {
      const user = findUserById(comment.userId);
      return {
        id: comment.id,
        content: comment.content,
        timestamp: comment.timestamp,
        user: {
          id: user.id,
          username: user.username,
        },
      };
    })
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  res.json(postComments);
});

// Follow/Unfollow user
app.post("/api/users/:id/follow", (req, res) => {
  const { userId } = req.body;
  const targetUser = findUserById(req.params.id);
  const currentUser = findUserById(userId);

  if (!targetUser || !currentUser) {
    return res.status(404).json({ error: "User not found" });
  }

  if (targetUser.id === currentUser.id) {
    return res.status(400).json({ error: "Cannot follow yourself" });
  }

  const userIdInt = parseInt(userId);
  const targetUserIdInt = parseInt(req.params.id);

  const isFollowing = currentUser.following.includes(targetUserIdInt);

  if (isFollowing) {
    // Unfollow
    currentUser.following = currentUser.following.filter(
      (id) => id !== targetUserIdInt
    );
    targetUser.followers = targetUser.followers.filter(
      (id) => id !== userIdInt
    );
  } else {
    // Follow
    currentUser.following.push(targetUserIdInt);
    targetUser.followers.push(userIdInt);
  }

  res.json({
    isFollowing: !isFollowing,
    followersCount: targetUser.followers.length,
    followingCount: targetUser.following.length,
  });
});

// Serve the frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
