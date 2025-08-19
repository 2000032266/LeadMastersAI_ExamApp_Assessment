import os
import django
import random

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'examapp.settings')
django.setup()

from django.contrib.auth.models import User
from exams.models import Question, Option, Exam

def create_sample_questions(count=15):
    """Create sample questions with options"""
    questions = []
    
    sample_questions = [
        {
            "question": "What is React.js?",
            "options": [
                {"text": "A server-side framework", "is_correct": False},
                {"text": "A front-end JavaScript library", "is_correct": True},
                {"text": "A database management system", "is_correct": False},
                {"text": "A programming language", "is_correct": False},
            ]
        },
        {
            "question": "Which of the following is used for state management in React?",
            "options": [
                {"text": "Props", "is_correct": False},
                {"text": "setState", "is_correct": True},
                {"text": "HTML", "is_correct": False},
                {"text": "CSS", "is_correct": False},
            ]
        },
        {
            "question": "What is JSX in React?",
            "options": [
                {"text": "JavaScript XML - syntax extension for JavaScript", "is_correct": True},
                {"text": "JavaScript Extra - new JavaScript version", "is_correct": False},
                {"text": "Java Standard Extension", "is_correct": False},
                {"text": "JavaScript Experience - UI design tool", "is_correct": False},
            ]
        },
        {
            "question": "Which hook is used to perform side effects in a React component?",
            "options": [
                {"text": "useEffect", "is_correct": True},
                {"text": "useState", "is_correct": False},
                {"text": "useContext", "is_correct": False},
                {"text": "useReducer", "is_correct": False},
            ]
        },
        {
            "question": "What is a JWT token used for?",
            "options": [
                {"text": "Styling web applications", "is_correct": False},
                {"text": "Securing API endpoints and authentication", "is_correct": True},
                {"text": "Database queries", "is_correct": False},
                {"text": "Server-side rendering", "is_correct": False},
            ]
        },
        {
            "question": "Which HTTP method is typically used for updating data?",
            "options": [
                {"text": "GET", "is_correct": False},
                {"text": "POST", "is_correct": False},
                {"text": "PUT", "is_correct": True},
                {"text": "DELETE", "is_correct": False},
            ]
        },
        {
            "question": "What is Django?",
            "options": [
                {"text": "A JavaScript framework", "is_correct": False},
                {"text": "A Python web framework", "is_correct": True},
                {"text": "A database system", "is_correct": False},
                {"text": "A cloud hosting platform", "is_correct": False},
            ]
        },
        {
            "question": "What is a primary key in a relational database?",
            "options": [
                {"text": "A column that uniquely identifies each row", "is_correct": True},
                {"text": "The first column in a table", "is_correct": False},
                {"text": "The encryption key for secure data", "is_correct": False},
                {"text": "The main table in a database", "is_correct": False},
            ]
        },
        {
            "question": "What does REST stand for in API development?",
            "options": [
                {"text": "Remote Execution State Transfer", "is_correct": False},
                {"text": "Representational State Transfer", "is_correct": True},
                {"text": "React Environment System Tools", "is_correct": False},
                {"text": "Rapid Endpoint Secure Tunnel", "is_correct": False},
            ]
        },
        {
            "question": "What is the purpose of a virtual environment in Python?",
            "options": [
                {"text": "To create graphical user interfaces", "is_correct": False},
                {"text": "To isolate project dependencies", "is_correct": True},
                {"text": "To simulate physical hardware", "is_correct": False},
                {"text": "To optimize code execution speed", "is_correct": False},
            ]
        },
        {
            "question": "Which of these is not a JavaScript framework/library?",
            "options": [
                {"text": "React", "is_correct": False},
                {"text": "Angular", "is_correct": False},
                {"text": "Flask", "is_correct": True},
                {"text": "Vue", "is_correct": False},
            ]
        },
        {
            "question": "What does API stand for?",
            "options": [
                {"text": "Application Programming Interface", "is_correct": True},
                {"text": "Automated Program Integration", "is_correct": False},
                {"text": "Application Process Integration", "is_correct": False},
                {"text": "Advanced Programming Interface", "is_correct": False},
            ]
        },
        {
            "question": "Which CSS property is used to change the text color?",
            "options": [
                {"text": "font-color", "is_correct": False},
                {"text": "color", "is_correct": True},
                {"text": "text-color", "is_correct": False},
                {"text": "text-style", "is_correct": False},
            ]
        },
        {
            "question": "What does HTML stand for?",
            "options": [
                {"text": "Hyperlinks and Text Markup Language", "is_correct": False},
                {"text": "Home Tool Markup Language", "is_correct": False},
                {"text": "Hyper Text Markup Language", "is_correct": True},
                {"text": "Hyper Tool Multi Language", "is_correct": False},
            ]
        },
        {
            "question": "Which of these is NOT a valid way to declare a variable in JavaScript?",
            "options": [
                {"text": "let x = 5;", "is_correct": False},
                {"text": "const x = 5;", "is_correct": False},
                {"text": "var x = 5;", "is_correct": False},
                {"text": "variable x = 5;", "is_correct": True},
            ]
        }
    ]
    
    # Create questions and options
    for q_data in sample_questions:
        question = Question.objects.create(text=q_data["question"])
        
        # Create options for this question
        for opt_data in q_data["options"]:
            Option.objects.create(
                question=question,
                text=opt_data["text"],
                is_correct=opt_data["is_correct"]
            )
        
        questions.append(question)
    
    return questions

def create_sample_exams():
    """Create sample exams using the questions"""
    # Create questions if they don't exist
    questions = Question.objects.all()
    
    if not questions.exists():
        questions = create_sample_questions()
    
    # Create Web Development Exam
    web_exam = Exam.objects.create(
        title="Web Development Fundamentals",
        description="Test your knowledge of web development basics including HTML, CSS, JavaScript, and React.",
        duration_minutes=30,
        pass_percentage=60
    )
    web_exam.questions.set(questions)
    
    # Create Programming Basics Exam
    programming_exam = Exam.objects.create(
        title="Programming Basics",
        description="Test your understanding of fundamental programming concepts.",
        duration_minutes=20,
        pass_percentage=70
    )
    programming_exam.questions.set(questions[:8])  # Use first 8 questions
    
    # Create API Development Exam
    api_exam = Exam.objects.create(
        title="API Development",
        description="Test your knowledge of REST APIs and backend development.",
        duration_minutes=15,
        pass_percentage=75
    )
    api_exam.questions.set(questions[5:])  # Use last set of questions
    
    return [web_exam, programming_exam, api_exam]

def create_superuser():
    """Create a superuser for admin access"""
    if not User.objects.filter(username="admin").exists():
        User.objects.create_superuser(
            username="admin",
            email="admin@example.com",
            password="admin123"
        )
        print("Superuser 'admin' created with password 'admin123'")

def main():
    """Run the sample data creation"""
    print("Creating sample data...")
    
    create_superuser()
    
    # Create questions if none exist
    question_count = Question.objects.count()
    if question_count == 0:
        questions = create_sample_questions()
        print(f"Created {len(questions)} sample questions with options")
    else:
        print(f"Using {question_count} existing questions")
    
    # Create exams if none exist
    exam_count = Exam.objects.count()
    if exam_count == 0:
        exams = create_sample_exams()
        print(f"Created {len(exams)} sample exams")
    else:
        print(f"Using {exam_count} existing exams")
    
    print("Sample data creation complete!")

if __name__ == "__main__":
    main()
