
from django.urls import path

from . import views

urlpatterns = [
    path("", views.index, name="index"),
    path("user/<str:username>", views.profile, name="profile"),
    path("following", views.following, name="following"),
    path("login", views.login_view, name="login"),
    path("logout", views.logout_view, name="logout"),
    path("register", views.register, name="register"),
    
    # API
    path("follow", views.follow, name="follow"),
    path("post", views.post, name="post"),
    path("like", views.like, name="like"),
]
