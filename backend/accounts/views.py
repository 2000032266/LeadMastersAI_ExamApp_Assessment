from django.shortcuts import render
from rest_framework import status, permissions, generics
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.contrib.auth.models import User
from .serializers import UserSerializer, UserProfileSerializer
from .models import UserProfile

# Create your views here.
class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.AllowAny]
    
    def create(self, request, *args, **kwargs):
        try:
            return super().create(request, *args, **kwargs)
        except Exception as e:
            # Handle database integrity errors and other exceptions
            error_message = str(e)
            if "Duplicate entry" in error_message and "accounts_userprofile.user_id" in error_message:
                return Response(
                    {"detail": "This user already has a profile. Please try logging in instead."}, 
                    status=status.HTTP_400_BAD_REQUEST
                )
            # Return a generic error for other exceptions
            return Response(
                {"detail": "An error occurred during registration. Please try again."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user.profile
