from django.contrib import admin
from .models import Question, Option, Exam, UserExam, UserResponse

# Register your models here.
class OptionInline(admin.TabularInline):
    model = Option
    extra = 4

@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('text', 'created_at')
    inlines = [OptionInline]

@admin.register(Option)
class OptionAdmin(admin.ModelAdmin):
    list_display = ('text', 'question', 'is_correct')
    list_filter = ('is_correct',)
    search_fields = ('text', 'question__text')

@admin.register(Exam)
class ExamAdmin(admin.ModelAdmin):
    list_display = ('title', 'duration_minutes', 'pass_percentage', 'created_at')
    filter_horizontal = ('questions',)

@admin.register(UserExam)
class UserExamAdmin(admin.ModelAdmin):
    list_display = ('user', 'exam', 'start_time', 'end_time', 'status', 'score')
    list_filter = ('status',)
    search_fields = ('user__username', 'exam__title')

@admin.register(UserResponse)
class UserResponseAdmin(admin.ModelAdmin):
    list_display = ('user_exam', 'question', 'selected_option', 'is_correct')
    list_filter = ('selected_option__is_correct',)
