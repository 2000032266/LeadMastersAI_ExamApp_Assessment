from django.shortcuts import render
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.db import transaction
from datetime import timedelta

from .models import Question, Option, Exam, UserExam, UserResponse
from .serializers import (
    QuestionSerializer, OptionSerializer, ExamSerializer,
    UserExamDetailSerializer, UserResponseSerializer, ExamStartSerializer
)

# Create your views here.
class ExamListView(generics.ListAPIView):
    queryset = Exam.objects.all()
    serializer_class = ExamSerializer
    permission_classes = [permissions.IsAuthenticated]

class StartExamView(generics.CreateAPIView):
    serializer_class = ExamStartSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        exam_id = request.data.get('exam')
        try:
            exam = Exam.objects.get(id=exam_id)
        except Exam.DoesNotExist:
            return Response({"detail": "Exam not found"}, status=status.HTTP_404_NOT_FOUND)
        
        # Check if user already has an in-progress exam
        active_exams = UserExam.objects.filter(
            user=request.user, 
            exam=exam,
            status='in_progress'
        )
        
        if active_exams.exists():
            # Return the existing exam
            user_exam = active_exams.first()
        else:
            # Create a new exam for the user
            user_exam = UserExam.objects.create(
                user=request.user,
                exam=exam,
                status='in_progress'
            )
        
        return Response(
            UserExamDetailSerializer(user_exam).data,
            status=status.HTTP_201_CREATED
        )

class ExamDetailView(generics.RetrieveAPIView):
    serializer_class = UserExamDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return UserExam.objects.filter(user=self.request.user)

class ExamQuestionView(generics.ListAPIView):
    serializer_class = QuestionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user_exam_id = self.kwargs.get('user_exam_id')
        try:
            user_exam = UserExam.objects.get(id=user_exam_id, user=self.request.user)
            
            # Check if exam is still in progress
            if user_exam.status != 'in_progress':
                return Question.objects.none()
            
            # Check if time is up
            if user_exam.start_time + timedelta(minutes=user_exam.exam.duration_minutes) < timezone.now():
                user_exam.status = 'timed_out'
                user_exam.end_time = timezone.now()
                user_exam.save()
                return Question.objects.none()
            
            # Get random questions from the exam
            return user_exam.exam.get_random_questions()
            
        except UserExam.DoesNotExist:
            return Question.objects.none()

class SubmitAnswerView(generics.CreateAPIView):
    serializer_class = UserResponseSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['user_exam_id'] = self.kwargs.get('user_exam_id')
        return context
    
    def create(self, request, *args, **kwargs):
        try:
            user_exam = UserExam.objects.get(id=self.kwargs.get('user_exam_id'), user=self.request.user)
            
            # Check if exam is still in progress
            if user_exam.status != 'in_progress':
                return Response(
                    {"detail": "This exam is no longer in progress"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            # Check if time is up
            if user_exam.start_time + timedelta(minutes=user_exam.exam.duration_minutes) < timezone.now():
                user_exam.status = 'timed_out'
                user_exam.end_time = timezone.now()
                user_exam.save()
                return Response(
                    {"detail": "Exam time is up"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            return super().create(request, *args, **kwargs)
            
        except UserExam.DoesNotExist:
            return Response(
                {"detail": "Exam not found"},
                status=status.HTTP_404_NOT_FOUND
            )

class SubmitExamView(generics.UpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserExamDetailSerializer
    
    def get_queryset(self):
        return UserExam.objects.filter(user=self.request.user)
    
    def update(self, request, *args, **kwargs):
        user_exam = self.get_object()
        
        # Check if exam is still in progress
        if user_exam.status != 'in_progress':
            return Response(
                {"detail": "This exam is already submitted"},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Calculate the score
        total_questions = user_exam.exam.questions.count()
        if total_questions == 0:
            score_percentage = 0
        else:
            correct_answers = UserResponse.objects.filter(
                user_exam=user_exam,
                selected_option__is_correct=True
            ).count()
            score_percentage = (correct_answers / total_questions) * 100
        
        # Update the exam
        with transaction.atomic():
            user_exam.status = 'completed'
            user_exam.end_time = timezone.now()
            user_exam.score = score_percentage
            user_exam.save()
        
        return Response(
            UserExamDetailSerializer(user_exam).data,
            status=status.HTTP_200_OK
        )
