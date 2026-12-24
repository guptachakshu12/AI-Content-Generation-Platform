# ✨ AI Content Generation Platform

Create. Edit. Optimize. Publish.

A full-stack AI-powered content creation platform that brings content generation, editing, brand voice management, SEO optimization, and content repurposing together in one unified workspace.

Generate high-quality marketing content, maintain consistent brand identity, transform existing content, and manage your entire content workflow through a single intuitive interface.

## 🚀 Overview

The AI Content Generation Platform is designed to simplify how businesses, marketers, and content creators create and manage digital content.

Powered by Google's Gemini API, the application generates different types of marketing content based on topics, target audiences, tone preferences, and brand voice profiles.

Whether you want to write a blog, create social media posts, generate marketing emails, rewrite existing content, repurpose content into different formats, or optimize content for search engines, everything is available in one place.

## 🖥️ Application Preview

Explore the interface and see how the AI Content Generation Platform brings different content creation capabilities together in one workspace.

**Login Page**
<img width="1917" height="916" alt="Screenshot 2026-12-24 184306" src="https://github.com/user-attachments/assets/e6a5ad4d-dce2-4c12-b0da-01616b88d4fe" />

**Dashboard**
<img width="872" height="841" alt="Screenshot 2026-12-24 184644" src="https://github.com/user-attachments/assets/5d5667fc-c9db-4ea9-b7c8-2abebe8513f4" />

**Projects**
<img width="1917" height="917" alt="Screenshot 2026-12-24 184802" src="https://github.com/user-attachments/assets/ed5c8a70-5c5b-4527-aed9-1103c2c1ac46" />

**AI Content Generator**
<img width="1917" height="930" alt="Screenshot 2026-12-24 184851" src="https://github.com/user-attachments/assets/7289087a-5cb2-478b-8a00-214f9773d48a" />

**Content Library**
<img width="1917" height="926" alt="Screenshot 2026-12-24 184932" src="https://github.com/user-attachments/assets/a7fa8ba4-2a3d-4d80-bec6-87353f2b92f3" />

**Brand Voices**
<img width="1917" height="923" alt="Screenshot 2026-12-24 185019" src="https://github.com/user-attachments/assets/4ccfd0b3-9d9d-497e-bf88-73b52ea1797b" />

## ✨ Key Features

### 🔐 Authentication
- User registration and login.
- Token-based authentication.
- Protected API endpoints.
- User-specific workspace and content management.

### 📊 Dashboard
- Overview of workspace activity.
- Total projects and content statistics.
- Content distribution by type and status.
- Recent activity tracking.

### 📁 Project Management
- Create, update, and delete projects.
- Organize content under different projects.
- Manage project descriptions and details.
- Keep content creation workflows organized.

### ✍️ AI Content Generation

Generate different types of content using Google's Gemini API:

- Blog Posts
- Social Media Posts
- Emails
- Product Descriptions
- Ad Copy
- Newsletters
- Landing Pages
- Press Releases

Customize content generation using:

- Topic or subject.
- Tone of voice.
- Target audience.
- Word count.
- Project selection.
- Brand voice selection.

### 🎨 Brand Voice Management
- Create custom brand voice profiles.
- Define writing style, personality, and guidelines.
- Update and delete brand voices.
- Apply brand voice profiles during AI content generation.
- Maintain consistent communication across content.

### 📝 Content Library & Rich Text Editor
- Centralized content management.
- View and organize generated content.
- Edit content using the Tiptap rich text editor.
- Manage content by project and status.
- Save content changes.
- Maintain content editing history.

### 🔄 AI Content Enhancement
- Rewrite existing content using AI.
- Improve writing style and tone.
- Adapt content for different audiences.
- Repurpose one piece of content into multiple formats.
- Generate multiple content variations in one action.

### 🌍 Content Translation
- Translate existing content into different languages.
- Adapt content for different audiences.
- Generate multilingual content using AI.

### 🔍 SEO Analyzer
- Analyze content for SEO.
- Identify relevant keywords.
- Evaluate readability.
- Generate SEO title suggestions.
- Generate meta description suggestions.

### 🕒 Version History
- Maintain previous content versions.
- View content editing history.
- Restore earlier versions.
- Track content changes.

### 📌 Content Workflow

Manage content through different publishing stages:

- Draft
- Review
- Approved
- Published

### 📈 Content Generation Metadata

Track useful information about AI-generated content:

- Word count.
- Readability score.
- Token usage.
- AI response time.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, TypeScript, Vite |
| Styling | Tailwind CSS |
| UI & Animation | Lucide React, Framer Motion |
| Backend | Python, Django |
| API Framework | Django REST Framework |
| Database | PostgreSQL |
| AI Integration | Google Gemini API |
| Rich Text Editor | Tiptap |
| Routing | React Router |
| API Communication | Axios, REST APIs |
| Charts | Recharts |
| Notifications | React Hot Toast |
| Authentication | Token Authentication |
| Deployment | Render |

## 🏗️ Project Architecture

```text
AI-Content-Generation-Platform/
│
├── backend/
│   ├── config/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── types/
│   ├── public/
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Python 3.11 or later
- Node.js and npm
- PostgreSQL
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/guptachakshu12/AI-Content-Generation-Platform.git

cd AI-Content-Generation-Platform
```

### 2. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create and activate a virtual environment:

```bash
python -m venv venv
```

On Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory:

```env
SECRET_KEY=your_django_secret_key
DEBUG=True

DB_NAME=ai_content_platform
DB_USER=postgres
DB_PASSWORD=your_postgresql_password
DB_HOST=localhost
DB_PORT=5432

GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash

ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Create a PostgreSQL database named `ai_content_platform`.

Run database migrations:

```bash
python manage.py migrate
```

Create an administrator account:

```bash
python manage.py createsuperuser
```

Start the backend server:

```bash
python manage.py runserver
```

Backend runs at:

http://127.0.0.1:8000

### 3. Configure the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env` file inside the frontend directory:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api/
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

http://localhost:5173

## 🔗 API Endpoints

The backend provides REST APIs using Django REST Framework for authentication, project management, content generation, and AI-powered content operations.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register/` | User registration |
| POST | `/api/auth/login/` | User login |

### Project Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/projects/` | Retrieve projects |
| POST | `/api/projects/` | Create a project |
| PUT/PATCH | `/api/projects/{id}/` | Update a project |
| DELETE | `/api/projects/{id}/` | Delete a project |

### Brand Voice Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/brand-voices/` | Retrieve brand voices |
| POST | `/api/brand-voices/` | Create a brand voice |
| PUT/PATCH | `/api/brand-voices/{id}/` | Update a brand voice |
| DELETE | `/api/brand-voices/{id}/` | Delete a brand voice |

### AI Content Operations

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/generate/` | Generate AI content |
| POST | `/api/generate/batch/` | Generate multiple outputs |
| POST | `/api/rewrite/` | Rewrite existing content |
| POST | `/api/repurpose/` | Repurpose content into different formats |
| POST | `/api/translate/` | Translate content |
| POST | `/api/seo/analyze/` | Analyze content for SEO |

### Content Management

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/content/` | Retrieve content |
| POST | `/api/content/` | Create content |
| PUT/PATCH | `/api/content/{id}/` | Update content |
| DELETE | `/api/content/{id}/` | Delete content |
| GET | `/api/content/{id}/versions/` | Retrieve version history |
| POST | `/api/content/{id}/restore/` | Restore a previous version |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/dashboard/stats/` | Retrieve dashboard statistics |

Protected endpoints require token authentication.

Include the following request headers:

```http
Authorization: Token YOUR_AUTH_TOKEN
Content-Type: application/json
```

## 🔒 Security

- Token-based authentication.
- Protected backend API endpoints.
- Server-side Gemini API key management.
- Environment variables for sensitive configuration.
- Database credentials excluded from frontend code.
- CORS configuration for trusted frontend origins.
- Production-aware Django security settings.

## 🚀 Deployment

The application is deployed using Render.

| Service | Platform |
|---|---|
| Frontend | Render Static Site |
| Backend API | Render Web Service |
| Database | Render PostgreSQL |

**Live Application:** https://ai-content-platform-frontend.onrender.com

## 🔮 Future Enhancements

- Export generated content into PDF and DOCX formats.
- Integration with additional AI providers.
- Advanced content performance analytics.
- Social media publishing integrations.
- Improved content collaboration workflows.
- Advanced AI-powered content recommendations.

## 👨‍💻 Author

**Chakshu Gupta**

GitHub: [@guptachakshu12](https://github.com/guptachakshu12)

---

Built with React, TypeScript, Django, PostgreSQL, and Google Gemini AI.
