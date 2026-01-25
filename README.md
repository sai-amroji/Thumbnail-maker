# 🎨 AI Thumbnail Maker

A powerful full-stack web application that leverages AI to generate professional, eye-catching YouTube thumbnails. Built with React, Node.js, and Stable Diffusion.

## 🚀 Features

- **AI Image Generation**: Uses Stable Diffusion XL (via Hugging Face) to create high-quality thumbnails from text prompts.
- **Customizable Styles**: Choose from various styles like "Bold & Graphic," "Minimalist," and "Tech/Futuristic."
- **Background Removal**: (Planned/Integrated) Automatically cleans up generated images.
- **User Authentication**: Secure signup/login system to manage your gallery.
- **Cloud Storage**: Automatically saves generated thumbnails to Cloudinary.
- **History**: View and re-download your past creations.

## 🛠️ Tech Stack

- **Frontend**: React, Vite, TailwindCSS, Framer Motion
- **Backend**: Node.js, Express, TypeScript
- **Database**: MongoDB
- **AI Model**: Hugging Face Inference API (Stable Diffusion XL)
- **Image Storage**: Cloudinary

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v16 or higher)
- [MongoDB](https://www.mongodb.com/try/download/community) (running locally or a mocked Atlas URI)

## 📦 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Thumbnail-maker
```

### 2. Backend Setup
Navigate to the server directory and install dependencies:
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory with the following variables:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/thumbnail-maker
SESSION_SECRET=your_super_secret_session_key
HUGGINGFACE_API_TOKEN=your_huggingface_token_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal, navigate to the root directory (or `client` if applicable - currently root handles client), and install dependencies:
```bash
npm install
```

Create a `.env` file in the **root** directory:
```env
VITE_BASE_URL=http://localhost:3000
```

Start the frontend development server:
```bash
npm run dev
```

## 🎮 Usage

1.  Open your browser and navigate to `http://localhost:5173`.
2.  **Sign Up / Login** to access the generator.
3.  Go to the **Generate** page.
4.  Enter a video title and optional additional details.
5.  Select a **Style** (e.g., "Bold & Graphic") and **Color Scheme**.
6.  Click **Generate Thumbnail**.
7.  Wait for the AI to process your request (~30-60 seconds).
8.  Download your new thumbnail!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
