# MERN Social Media Application

A full-stack social media application built with the MERN stack (MongoDB, Express.js, React.js, Node.js) featuring modern UI/UX design and comprehensive social media functionality.

## 🚀 Features

### Frontend Features
- **Modern UI/UX**: Built with React.js, TailwindCSS, and Framer Motion
- **Responsive Design**: Mobile-first approach with seamless desktop experience
- **Dark/Light Mode**: Theme switching with persistent preferences
- **Real-time Updates**: Live notifications and feed updates
- **Infinite Scroll**: Smooth content loading for better UX
- **Image/Video Upload**: Cloudinary integration for media handling
- **Search & Discovery**: Advanced search for users and posts
- **Profile Management**: Complete profile customization

### Backend Features
- **RESTful API**: Clean, organized API structure
- **JWT Authentication**: Secure user authentication and authorization
- **File Upload**: Multer and Cloudinary integration
- **Database**: MongoDB with Mongoose ODM
- **Security**: Helmet, CORS, rate limiting, and input validation
- **Error Handling**: Comprehensive error management
- **Notifications**: Real-time notification system

### Core Functionality
- **User Authentication**: Register, login, logout with JWT
- **Posts**: Create, read, update, delete posts with media
- **Social Features**: Like, comment, follow/unfollow users
- **Feed**: Personalized feed based on following
- **Notifications**: Real-time notifications for interactions
- **Search**: Search users and posts with filters
- **Profile**: Complete profile management with bio and avatar

## 🛠️ Tech Stack

### Frontend
- **React.js** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **TailwindCSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Axios** - HTTP client
- **Lucide React** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **Cloudinary** - Media storage and optimization
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context providers
│   │   ├── utils/          # Utility functions and API
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
│
├── backend/                 # Node.js backend
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── middlewares/        # Custom middleware
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── utils/              # Utility functions
│   ├── server.js           # Server entry point
│   └── package.json        # Backend dependencies
│
└── README.md               # Project documentation
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Cloudinary account (for image uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd social-media-app
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Setup**
   
   Create `.env` file in the backend directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/social_media_app
   JWT_SECRET=your_jwt_secret_key_here
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   NODE_ENV=development
   ```

5. **Start the development servers**
   
   Backend (from backend directory):
   ```bash
   npm run dev
   ```
   
   Frontend (from frontend directory):
   ```bash
   npm run dev
   ```

## 📱 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - User logout

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/update` - Update profile
- `PUT /api/users/follow/:id` - Follow/unfollow user
- `GET /api/users/:id/followers` - Get user followers
- `GET /api/users/:id/following` - Get user following

### Posts
- `POST /api/posts/create` - Create new post
- `GET /api/posts/feed` - Get user feed
- `GET /api/posts/:id` - Get single post
- `GET /api/posts/user/:userId` - Get user posts
- `PUT /api/posts/like/:id` - Like/unlike post
- `DELETE /api/posts/:id` - Delete post

### Comments
- `POST /api/comments/add/:postId` - Add comment
- `GET /api/comments/:postId` - Get post comments
- `DELETE /api/comments/:commentId` - Delete comment
- `PUT /api/comments/like/:commentId` - Like/unlike comment

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/read/:id` - Mark notification as read
- `PUT /api/notifications/read-all` - Mark all as read

### Search
- `GET /api/search?q=query` - Search users and posts
- `GET /api/search/users?q=query` - Search users only
- `GET /api/search/posts?q=query` - Search posts only

## 🎨 UI Components

### Core Components
- **Button** - Customizable button with variants
- **Input** - Styled input component
- **Modal** - Reusable modal component
- **PostCard** - Post display component
- **Navbar** - Top navigation
- **Sidebar** - Side navigation menu

### Pages
- **Authentication**: Login, Register
- **Dashboard**: Home feed, Explore, Notifications
- **Profile**: User profile, Edit profile
- **Posts**: Create post, Single post view
- **Settings**: Account settings, Theme settings

## 🔒 Security Features

- **JWT Authentication** - Secure token-based auth
- **Password Hashing** - bcrypt for password security
- **Input Validation** - Mongoose validation and sanitization
- **Rate Limiting** - API rate limiting to prevent abuse
- **CORS Configuration** - Proper cross-origin setup
- **Helmet Security** - Security headers
- **Error Handling** - Comprehensive error management

## 🌟 Key Features Implementation

### Authentication Flow
1. User registers with email/password
2. JWT token generated and stored
3. Token included in API requests
4. Middleware validates token for protected routes

### File Upload Process
1. Frontend uploads to Cloudinary directly
2. Cloudinary URL stored in database
3. Optimized images served from CDN

### Real-time Features
- Notifications created on user interactions
- Feed updates based on following relationships
- Live notification count updates

### Search Functionality
- Full-text search on usernames and post captions
- Trending hashtags and posts
- User discovery suggestions

## 🚀 Deployment

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy to Vercel, Netlify, or similar platform
3. Update API base URL for production

### Backend Deployment
1. Set up MongoDB Atlas for production database
2. Configure environment variables
3. Deploy to Heroku, Railway, or similar platform
4. Update CORS settings for production frontend URL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- React.js team for the amazing framework
- TailwindCSS for the utility-first CSS framework
- Framer Motion for smooth animations
- MongoDB team for the flexible database
- Cloudinary for media management
- All open-source contributors

---

Built with ❤️ using the MERN stack