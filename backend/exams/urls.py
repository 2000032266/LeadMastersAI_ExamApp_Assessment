from django.urls import path
from .views import (
    ExamListView, StartExamView, ExamDetailView,
    ExamQuestionView, SubmitAnswerView, SubmitExamView
)

urlpatterns = [
    path('exams/', ExamListView.as_view(), name='exam-list'),
    path('exams/start/', StartExamView.as_view(), name='start-exam'),
    path('exams/<int:pk>/', ExamDetailView.as_view(), name='exam-detail'),
    path('exams/<int:user_exam_id>/questions/', ExamQuestionView.as_view(), name='exam-questions'),
    path('exams/<int:user_exam_id>/submit-answer/', SubmitAnswerView.as_view(), name='submit-answer'),
    path('exams/<int:pk>/submit/', SubmitExamView.as_view(), name='submit-exam'),
]
