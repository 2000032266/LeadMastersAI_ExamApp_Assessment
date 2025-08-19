# LeadMasters AI Exam App

This repository contains the student-side exam-taking application for the LeadMasters AI Tech Solutions Fresher Selection Assessment.

## Project Structure
- `backend/` : Django backend (Python)
- `frontend/` : React.js frontend
- `postman_collection.json` : API testing collection

## Setup Instructions

### Prerequisites
- Node.js & npm
- Python 3.8+
- MySQL Server

---

### 1. Backend Setup (Django)
1. Navigate to the backend folder:
   ```sh
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```sh
   python -m venv venv
   venv\Scripts\activate
   ```
3. Install Django and required packages:
   ```sh
   pip install django djangorestframework mysqlclient djangorestframework-simplejwt
   ```
4. Start a new Django project:
   ```sh
   django-admin startproject examapp .
   ```
5. Configure MySQL in `examapp/settings.py`.

---

### 2. Frontend Setup (React.js)
1. Navigate to the frontend folder:
   ```sh
   cd ../frontend
   ```
2. Create a React app:
   ```sh
   npx create-react-app .
   ```
3. Install Axios for API calls:
   ```sh
   npm install axios
   ```

---

### 3. MySQL Setup
1. Create a database named `leadmasters_exam`.
2. Update Django settings with your DB credentials.
3. Migrate the database:
   ```sh
   cd backend
   venv\Scripts\activate
   python manage.py migrate
   ```
4. Load sample data:
   ```sh
   python sample_data.py
   ```
   This creates a superuser (username: admin, password: admin123) and sample exams with questions.

---

### 4. Running the App
- Start backend server:
  ```sh
  python manage.py runserver
  ```
- Start frontend server:
  ```sh
  npm start
  ```

---

### 5. API Testing
- Use the provided `postman_collection.json` for API testing.

---

## Features
- JWT authentication
- Randomized MCQ exam
- Timer & auto-submit
- Result calculation & display

## License
MIT

## Screenshots

### Login Page
![Login Page]![alt text](image.png)

### Registration Page
![Registration Page]![alt text](image-1.png)

### Exam Page
![Exam Page] ![alt text](image-2.png)

### Results Page
![Results Page] ![alt text](image-3.png)
