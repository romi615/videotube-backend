# 🎥 VideoTube Backend

A robust, scalable, and production-ready RESTful API for a video-sharing platform (inspired by YouTube), built with **Node.js**, **Express.js**, and **MongoDB**.

---

## ✨ Features

- **🔐 User Authentication & Authorization:** Secure JWT-based authentication with Access & Refresh tokens, password hashing with `bcrypt`, and protected routes.
- **📹 Video Management:** Upload, publish, update, delete, and stream videos with pagination, sorting, and search filtering.
- **☁️ Cloud Media Storage:** Seamless integration with **Cloudinary** and **Multer** for handling video files, thumbnails, user avatars, and cover images.
- **💬 Engagement System:** Full CRUD operations for video comments, likes/dislikes (on videos, comments, and tweets), and channel subscriptions.
- **🐦 Community Tweets:** Micro-blogging feature allowing creators to post text updates to their subscribers.
- **📂 Playlists & Watch History:** Create and manage custom video playlists and automatically track user watch history.
- **📊 Creator Dashboard:** Analytics endpoints providing channel statistics (total views, subscribers, videos, and likes).

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB & Mongoose (with `mongoose-aggregate-paginate-v2`)
- **Authentication:** JSON Web Tokens (JWT) & `bcrypt`
- **File Handling & Storage:** Multer & Cloudinary
- **Utilities:** `cookie-parser`, `cors`, `dotenv`

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed on your machine:

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas URI)
- [Cloudinary Account](https://cloudinary.com/) (For media storage)

### Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/yourusername/videotube-backend.git
   cd videotube-backend
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env` file in the root directory and add the following variables:

   ```env
   PORT=8000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net
   CORS_ORIGIN=*

   ACCESS_TOKEN_SECRET=your_super_secret_access_token_key
   ACCESS_TOKEN_EXPIRY=1d
   REFRESH_TOKEN_SECRET=your_super_secret_refresh_token_key
   REFRESH_TOKEN_EXPIRY=10d

   CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
   CLOUDINARY_API_KEY=your_cloudinary_api_key
   CLOUDINARY_API_SECRET=your_cloudinary_api_secret
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   The server should now be running at `http://localhost:8000`.

---

## 📁 Project Structure

```text
├── public/
│   └── temp/               # Temporary storage for Multer file uploads
├── src/
│   ├── controllers/        # Route handlers & business logic
│   ├── db/                 # MongoDB connection setup
│   ├── middlewares/        # Auth verification, Multer config, error handling
│   ├── models/             # Mongoose schemas (User, Video, Comment, Like, etc.)
│   ├── routes/             # Express API route definitions
│   ├── utils/              # Helper classes (ApiError, ApiResponse, asyncHandler, Cloudinary)
│   ├── app.js              # Express app configuration & middleware setup
│   ├── constants.js        # Application-wide constants (e.g., DB_NAME)
│   └── index.js            # Entry point & server initialization
├── .env.sample             # Sample environment variables
├── .gitignore
├── package.json
└── README.md
```

---

## 🛣️ API Endpoints Overview

Base URL: `/api/v1`

| Resource          | Base Endpoint    | Description                                                        |
| :---------------- | :--------------- | :----------------------------------------------------------------- |
| **Healthcheck**   | `/healthcheck`   | Verify API server status                                           |
| **Users**         | `/users`         | Register, login, logout, refresh token, profile & watch history    |
| **Videos**        | `/videos`        | Upload, fetch, update, delete, and toggle publish status           |
| **Comments**      | `/comments`      | Add, update, delete, and fetch video comments                      |
| **Likes**         | `/likes`         | Toggle likes on videos, comments, and tweets; get liked videos     |
| **Subscriptions** | `/subscriptions` | Toggle channel subscription; get subscribers & subscribed channels |
| **Playlists**     | `/playlists`     | Create, update, delete playlists; add/remove videos                |
| **Tweets**        | `/tweets`        | Create, update, delete, and fetch user community posts             |
| **Dashboard**     | `/dashboard`     | Get channel statistics and uploaded videos                         |

---

## API Endpoints

- **Base URL:** `http://localhost:8000/api/v1` (Apne actual server port ya deployed URL se update karein)
- **Postman Collection:** [Postman Collection](./postman/postman_collection.json)
- **Authentication:** Protected endpoints ke liye header mein `Authorization: Bearer <access_token>` bhejein. Media upload routes (`avatar`, `coverImage`, `videoFile`, `thumbnail`) mein `multipart/form-data` use karein.

### 1. Healthcheck

| Method | Endpoint       | Auth | Description              |
| :----- | :------------- | :--- | :----------------------- |
| `GET`  | `/healthcheck` | No   | Verify API server status |

### 2. Users (`/users`)

| Method  | Endpoint                 | Auth         | Description                                                              |
| :------ | :----------------------- | :----------- | :----------------------------------------------------------------------- |
| `POST`  | `/users/register`        | No           | Register user with avatar & optional cover image (`multipart/form-data`) |
| `POST`  | `/users/login`           | No           | Login user and issue access & refresh tokens                             |
| `POST`  | `/users/logout`          | Yes          | Logout user and clear refresh token                                      |
| `POST`  | `/users/refresh-token`   | No/Cookie    | Refresh expired access token using refresh token                         |
| `POST`  | `/users/change-password` | Yes          | Change current account password                                          |
| `GET`   | `/users/current-user`    | Yes          | Fetch logged-in user details                                             |
| `PATCH` | `/users/update-account`  | Yes          | Update full name or email                                                |
| `PATCH` | `/users/avatar`          | Yes          | Update user avatar image                                                 |
| `PATCH` | `/users/cover-image`     | Yes          | Update user cover image                                                  |
| `GET`   | `/users/c/:username`     | Optional/Yes | Fetch channel profile and subscriber info by username                    |
| `GET`   | `/users/history`         | Yes          | Fetch user watch history                                                 |

### 3. Videos (`/videos`)

| Method   | Endpoint                          | Auth         | Description                                                                                        |
| :------- | :-------------------------------- | :----------- | :------------------------------------------------------------------------------------------------- |
| `GET`    | `/videos`                         | Optional/Yes | Fetch paginated/filtered list of videos (`page`, `limit`, `query`, `sortBy`, `sortType`, `userId`) |
| `POST`   | `/videos`                         | Yes          | Upload video file & thumbnail with title and description                                           |
| `GET`    | `/videos/:videoId`                | Optional/Yes | Fetch video details by ID                                                                          |
| `PATCH`  | `/videos/:videoId`                | Yes          | Update video title, description, or thumbnail                                                      |
| `DELETE` | `/videos/:videoId`                | Yes          | Delete video by ID                                                                                 |
| `PATCH`  | `/videos/toggle/publish/:videoId` | Yes          | Toggle video publish/unpublish status                                                              |

### 4. Comments (`/comments`)

| Method   | Endpoint                 | Auth         | Description                                            |
| :------- | :----------------------- | :----------- | :----------------------------------------------------- |
| `GET`    | `/comments/:videoId`     | Optional/Yes | Fetch paginated comments for a video (`page`, `limit`) |
| `POST`   | `/comments/:videoId`     | Yes          | Add a comment on a video                               |
| `PATCH`  | `/comments/c/:commentId` | Yes          | Update an existing comment                             |
| `DELETE` | `/comments/c/:commentId` | Yes          | Delete a comment                                       |

### 5. Likes (`/likes`)

| Method | Endpoint                     | Auth | Description                                  |
| :----- | :--------------------------- | :--- | :------------------------------------------- |
| `POST` | `/likes/toggle/v/:videoId`   | Yes  | Toggle like on a video                       |
| `POST` | `/likes/toggle/c/:commentId` | Yes  | Toggle like on a comment                     |
| `POST` | `/likes/toggle/t/:tweetId`   | Yes  | Toggle like on a tweet                       |
| `GET`  | `/likes/videos`              | Yes  | Fetch all videos liked by the logged-in user |

### 6. Subscriptions (`/subscriptions`)

| Method | Endpoint                         | Auth | Description                               |
| :----- | :------------------------------- | :--- | :---------------------------------------- |
| `POST` | `/subscriptions/c/:channelId`    | Yes  | Subscribe or unsubscribe to a channel     |
| `GET`  | `/subscriptions/c/:channelId`    | Yes  | Get list of subscribers for a channel     |
| `GET`  | `/subscriptions/u/:subscriberId` | Yes  | Get list of channels subscribed by a user |

### 7. Playlists (`/playlists`)

| Method   | Endpoint                                 | Auth | Description                                   |
| :------- | :--------------------------------------- | :--- | :-------------------------------------------- |
| `POST`   | `/playlists`                             | Yes  | Create a new playlist                         |
| `GET`    | `/playlists/user/:userId`                | Yes  | Fetch playlists belonging to a user           |
| `GET`    | `/playlists/:playlistId`                 | Yes  | Fetch details and videos of a single playlist |
| `PATCH`  | `/playlists/:playlistId`                 | Yes  | Update playlist name or description           |
| `DELETE` | `/playlists/:playlistId`                 | Yes  | Delete a playlist                             |
| `PATCH`  | `/playlists/add/:videoId/:playlistId`    | Yes  | Add a video to a playlist                     |
| `PATCH`  | `/playlists/remove/:videoId/:playlistId` | Yes  | Remove a video from a playlist                |

### 8. Tweets (`/tweets`)

| Method   | Endpoint               | Auth | Description                            |
| :------- | :--------------------- | :--- | :------------------------------------- |
| `POST`   | `/tweets`              | Yes  | Create a new community tweet/post      |
| `GET`    | `/tweets/user/:userId` | Yes  | Fetch tweets posted by a specific user |
| `PATCH`  | `/tweets/:tweetId`     | Yes  | Update an existing tweet               |
| `DELETE` | `/tweets/:tweetId`     | Yes  | Delete a tweet                         |

### 9. Dashboard (`/dashboard`)

| Method | Endpoint            | Auth | Description                                                   |
| :----- | :------------------ | :--- | :------------------------------------------------------------ |
| `GET`  | `/dashboard/stats`  | Yes  | Fetch channel stats (total videos, views, subscribers, likes) |
| `GET`  | `/dashboard/videos` | Yes  | Fetch all videos uploaded by the channel owner                |

### Sample Request & Response

- **Login Request (`POST /api/v1/users/login`):**
  ```json
  {
    "email": "creator@example.com",
    "password": "YourPassword123"
  }
  ```

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/yourusername/videotube-backend/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
