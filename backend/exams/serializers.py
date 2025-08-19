from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Question, Option, Exam, UserExam, UserResponse

class OptionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Option
        fields = ['id', 'text', 'is_correct']
        extra_kwargs = {
            'is_correct': {'write_only': True}
        }

class QuestionSerializer(serializers.ModelSerializer):
    options = OptionSerializer(many=True, read_only=True)
    
    class Meta:
        model = Question
        fields = ['id', 'text', 'options', 'created_at']

class ExamSerializer(serializers.ModelSerializer):
    questions_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Exam
        fields = ['id', 'title', 'description', 'duration_minutes', 'questions_count', 'pass_percentage', 'created_at']
    
    def get_questions_count(self, obj):
        return obj.questions.count()

class UserResponseSerializer(serializers.ModelSerializer):
    question_id = serializers.IntegerField(write_only=True)
    option_id = serializers.IntegerField(write_only=True)
    
    class Meta:
        model = UserResponse
        fields = ['id', 'question_id', 'option_id']
    
    def create(self, validated_data):
        user_exam_id = self.context.get('user_exam_id')
        if not user_exam_id:
            raise serializers.ValidationError("User exam ID is required")
        
        try:
            user_exam = UserExam.objects.get(id=user_exam_id)
        except UserExam.DoesNotExist:
            raise serializers.ValidationError("User exam not found")
        
        # Check if the exam is still in progress
        if user_exam.status != 'in_progress':
            raise serializers.ValidationError("This exam is no longer in progress")
        
        question_id = validated_data.pop('question_id')
        option_id = validated_data.pop('option_id')
        
        try:
            question = Question.objects.get(id=question_id)
            option = Option.objects.get(id=option_id, question=question)
        except (Question.DoesNotExist, Option.DoesNotExist):
            raise serializers.ValidationError("Question or option not found")
        
        # Create or update user response
        response, created = UserResponse.objects.update_or_create(
            user_exam=user_exam,
            question=question,
            defaults={'selected_option': option}
        )
        
        return response

class UserExamDetailSerializer(serializers.ModelSerializer):
    exam = ExamSerializer(read_only=True)
    score = serializers.IntegerField(read_only=True)
    is_passed = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = UserExam
        fields = ['id', 'exam', 'start_time', 'end_time', 'status', 'score', 'is_passed']

class ExamStartSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserExam
        fields = ['id', 'exam', 'start_time', 'status']
        read_only_fields = ['id', 'start_time', 'status']
