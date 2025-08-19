from rest_framework import serializers
from django.contrib.auth.models import User
from .models import UserProfile

class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name']

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("A user with that username already exists.")
        return value

    def validate_email(self, value):
        if value and User.objects.filter(email=value).exists():
            raise serializers.ValidationError("A user with that email already exists.")
        return value

    def validate(self, data):
        # Ensure password is present and meets minimum requirements
        password = data.get('password')
        if not password or len(password) < 6:
            raise serializers.ValidationError({"password": "Password must be at least 6 characters long."})
        return data

    def create(self, validated_data):
        try:
            user = User.objects.create_user(
                username=validated_data['username'],
                email=validated_data.get('email', ''),
                password=validated_data['password'],
                first_name=validated_data.get('first_name', ''),
                last_name=validated_data.get('last_name', '')
            )
            # Use get_or_create to avoid duplicate profile creation
            UserProfile.objects.get_or_create(user=user)
            return user
        except Exception as e:
            # If an error occurs during user creation, add more context
            raise serializers.ValidationError(f"Error creating user: {str(e)}")
            
    def update(self, instance, validated_data):
        # Handle password updates separately
        password = validated_data.pop('password', None)
        if password:
            instance.set_password(password)
        
        # Update other fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        
        instance.save()
        
        # Ensure profile exists
        UserProfile.objects.get_or_create(user=instance)
        
        return instance

class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = UserProfile
        fields = ['id', 'user', 'created_at']
