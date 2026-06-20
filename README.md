# Mini Social Media App

A complete mini social media application built with Express.js backend and vanilla JavaScript frontend.

## Features

- ✅ User profiles with bio and stats
- ✅ Create and view posts (280 character limit)
- ✅ Like/unlike posts
- ✅ Comment system
- ✅ Follow/unfollow users
- ✅ Real-time character counter
- ✅ Responsive design
- ✅ Modern UI with smooth animations

## Project Structure
 
```
mini-social-media/
├── server.js              # Express.js backend server
├── package.json           # Node.js dependencies
├── public/                # Frontend files
│   ├── index.html        # Main HTML file
│   ├── styles.css        # CSS styles
│   └── script.js         # JavaScript functionality
└── README.md             # This file
```

## Setup Instructions

### 1. Create Project Directory

```bash
mkdir mini-social-media
cd mini-social-media
```

### 2. Create Files

Create the following file structure and copy the provided code:

- Copy the `package.json` content
- Copy the `server.js` backend code
- Create a `public` folder
- Inside `public` folder, create:
  - `index.html` (copy the HTML content)
  - `styles.css` (copy the CSS content)
  - `script.js` (copy the JavaScript content)

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Server

```bash
npm start
```

Or for development with auto-restart:

```bash
npm run dev
```

### 5. Open the Application

Open your browser and navigate to:

```
http://localhost:3000
```

## How to Use

1. **Create a User**: Click "Create New User" and fill in the details
2. **Select User**: Choose a user from the dropdown to post and interact
3. **Create Posts**: Write posts up to 280 characters
4. **Interact**: Like posts, add comments, and follow other users
5. **Navigate**: Use the top navigation to switch between Home, Profile, and Users

## API Endpoints

### Users

- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `POST /api/users/:id/follow` - Follow/unfollow user

### Posts

- `GET /api/posts` - Get all posts
- `POST /api/posts` - Create new post
- `POST /api/posts/:id/like` - Like/unlike post
- `GET /api/posts/:id/comments` - Get post comments
- `POST /api/posts/:id/comments` - Add comment to post

## Technologies Used

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **CORS** - Cross-origin resource sharing

### Frontend

- **HTML5** - Structure
- **CSS3** - Styling with modern features
- **Vanilla JavaScript** - Functionality and API calls

## Features in Detail

### User Management

- Create users with username, email, and bio
- View user profiles with follower/following counts
- Follow/unfollow functionality

### Posts & Content

- Create posts with 280 character limit
- Real-time character counter with warnings
- View posts in chronological order
- Like/unlike posts with visual feedback

### Comments

- Add comments to any post
- View all comments in a modal
- Comments show username and timestamp

### UI/UX

- Responsive design for mobile and desktop
- Modern card-based layout
- Smooth animations and hover effects
- Error and success message handling
- Modal dialogs for comments and user creation

## Development Notes

- Data is stored in memory (resets on server restart)
- For production, replace with a real database (MongoDB, PostgreSQL, etc.)
- Add authentication and authorization for security
- Implement image upload for avatars and posts
- Add pagination for posts and comments
- Consider adding real-time features with Socket.io

## Troubleshooting

### Common Issues

1. **Port 3000 already in use**

   - Change the PORT variable in server.js
   - Or stop other applications using port 3000

2. **CORS errors**

   - Make sure the CORS middleware is properly configured
   - Check that frontend is making requests to the correct API URL

3. **Dependencies not found**
   - Run `npm install` to install all dependencies
   - Make sure you're in the project directory

### Browser Console Errors

- Open browser developer tools (F12) to check for JavaScript errors
- Check Network tab for failed API requests
