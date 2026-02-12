# 📝 Bob Todo App

A modern, full-stack todo application built with Flask (Python) backend and vanilla JavaScript frontend. This project demonstrates RESTful API design, database integration, and responsive web design.

## ✨ Features

- ✅ Create, read, update, and delete todos
- 📊 Real-time statistics (total, active, completed)
- 🎨 Beautiful, responsive UI with gradient design
- 💾 Persistent storage using SQLite database
- 🔄 RESTful API architecture
- 🚀 Fast and lightweight
- 📱 Mobile-friendly interface

## 🛠️ Tech Stack

### Backend
- **Flask** - Python web framework
- **SQLAlchemy** - SQL toolkit and ORM
- **Flask-CORS** - Cross-Origin Resource Sharing support
- **SQLite** - Lightweight database

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables and animations
- **Vanilla JavaScript** - No frameworks, pure JS with Fetch API
- **Async/Await** - Modern asynchronous programming

## 📋 Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- Modern web browser (Chrome, Firefox, Safari, Edge)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/bob-todo-app.git
cd bob-todo-app
```

### 2. Set Up the Backend

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Run the Flask server
python app.py
```

The backend server will start on `http://localhost:5001`

### 3. Set Up the Frontend

```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Open index.html in your browser
# On macOS:
open index.html

# On Linux:
xdg-open index.html

# On Windows:
start index.html

# Or use a simple HTTP server (recommended):
python -m http.server 8000
# Then visit http://localhost:8000
```

## 📁 Project Structure

```
bob-todo-app/
├── backend/
│   ├── app.py              # Flask application and API routes
│   ├── models.py           # SQLAlchemy database models
│   ├── database.py         # Database configuration
│   └── requirements.txt    # Python dependencies
├── frontend/
│   ├── index.html          # Main HTML file
│   ├── app.js              # JavaScript application logic
│   └── styles.css          # CSS styles
└── README.md               # This file
```

## 🔌 API Endpoints

### Get All Todos
```http
GET /api/todos
```

### Create Todo
```http
POST /api/todos
Content-Type: application/json

{
  "title": "Todo title",
  "description": "Optional description"
}
```

### Update Todo
```http
PUT /api/todos/{id}
Content-Type: application/json

{
  "completed": true,
  "title": "Updated title",
  "description": "Updated description"
}
```

### Delete Todo
```http
DELETE /api/todos/{id}
```

### Health Check
```http
GET /api/health
```

## 🎨 Features Explained

### Backend Features
- **RESTful API Design**: Clean, intuitive endpoints following REST principles
- **Database Persistence**: SQLite database for reliable data storage
- **Error Handling**: Comprehensive error handling with meaningful messages
- **CORS Support**: Allows frontend to communicate with backend from different origins
- **Input Validation**: Server-side validation for data integrity

### Frontend Features
- **Async/Await**: Modern JavaScript for handling API calls
- **Real-time Updates**: Immediate UI updates after operations
- **Statistics Dashboard**: Live counts of total, active, and completed todos
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **User Feedback**: Loading states, error messages, and empty states
- **XSS Protection**: Input sanitization to prevent security vulnerabilities
- **Smooth Animations**: CSS transitions and animations for better UX

## 🔧 Configuration

### Backend Port
The backend runs on port 5001 by default (to avoid conflicts with macOS AirPlay Receiver). To change:

```python
# In backend/app.py
app.run(debug=True, host='0.0.0.0', port=YOUR_PORT)
```

### Frontend API URL
The frontend connects to the backend at `http://localhost:5001`. To change:

```javascript
// In frontend/app.js
const API_BASE_URL = 'http://localhost:YOUR_PORT/api';
```

## 🐛 Troubleshooting

### Backend won't start
- Ensure Python 3.8+ is installed: `python --version`
- Install dependencies: `pip install -r requirements.txt`
- Check if port 5001 is available

### Frontend can't connect to backend
- Verify backend is running on port 5001
- Check browser console for CORS errors
- Ensure API_BASE_URL in app.js matches backend URL

### Database errors
- Delete `todos.db` file and restart backend to recreate database
- Check file permissions in backend directory

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Built with ❤️ using Flask & Vanilla JS
- Created with IBM Bob AI Assistant
- Inspired by modern todo applications

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Made with Bob** 🤖