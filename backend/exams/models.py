from django.db import models
from django.contrib.auth.models import User
import random

# Create your models here.
class Question(models.Model):
    text = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.text[:50]

class Option(models.Model):
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name='options')
    text = models.CharField(max_length=200)
    is_correct = models.BooleanField(default=False)
    
    def __str__(self):
        return f"{self.text} - {'Correct' if self.is_correct else 'Incorrect'}"

class Exam(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    duration_minutes = models.IntegerField(default=30)
    pass_percentage = models.IntegerField(default=60)
    created_at = models.DateTimeField(auto_now_add=True)
    questions = models.ManyToManyField(Question)
    
    def __str__(self):
        return self.title
    
    def get_random_questions(self, count=10):
        questions = list(self.questions.all())
        if len(questions) <= count:
            return questions
        return random.sample(questions, count)

class UserExam(models.Model):
    STATUS_CHOICES = (
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('timed_out', 'Timed Out'),
    )
    
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    exam = models.ForeignKey(Exam, on_delete=models.CASCADE)
    start_time = models.DateTimeField(auto_now_add=True)
    end_time = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='in_progress')
    score = models.IntegerField(null=True, blank=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.exam.title}"
    
    @property
    def is_passed(self):
        if self.score is None:
            return False
        return (self.score >= self.exam.pass_percentage)

class UserResponse(models.Model):
    user_exam = models.ForeignKey(UserExam, on_delete=models.CASCADE, related_name='responses')
    question = models.ForeignKey(Question, on_delete=models.CASCADE)
    selected_option = models.ForeignKey(Option, on_delete=models.CASCADE, null=True, blank=True)
    
    class Meta:
        unique_together = ['user_exam', 'question']
    
    def __str__(self):
        return f"{self.user_exam.user.username} - {self.question.text[:30]}"
    
    @property
    def is_correct(self):
        if not self.selected_option:
            return False
        return self.selected_option.is_correct
