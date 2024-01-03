from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.db import IntegrityError
from django.http import JsonResponse
from django.http import HttpResponse, HttpResponseRedirect
from django.shortcuts import render, get_object_or_404
from django.urls import reverse
from django.views.decorators.csrf import csrf_exempt

import json

from .models import User, Post


def index(request):
    # retrieve posts
    if request.method == "GET":
        page_number = request.GET.get("page")
        posts = Paginator(Post.objects.all().order_by('-created_date'), 10).get_page(page_number)
        print(Post.objects.get(id=1).likes.filter(id=request.user.id).exists())
        return render(request, "network/index.html", {
            "user": request.user,
            "pagination": True,
            "posts": posts,
        })
    # post creation
    elif request.method == "POST":
        if "post-text" in request.POST and request.user.is_authenticated:
            # make post
            new_post = Post.objects.create(user=request.user, text=request.POST["post-text"])
            new_post.save()
        # after redirect to index
        return HttpResponseRedirect(reverse("index"))
    
    else:
        return HttpResponse("GET or POST request required.", status=400)


def profile(request, username):
    user = get_object_or_404(User, username=username)

    # get all user's posts
    page_number = request.GET.get("page")
    posts = Paginator(Post.objects.filter(user=user).order_by('-created_date'), 10).get_page(page_number)

    # following this user?
    if request.user.is_authenticated:
        following = False
        if request.user.following.filter(username=username).count() > 0:
            following = True
    else:
        following = None
    return render(request, "network/profile.html", {
        "user" : user,
        "pagination": True,
        "posts": posts,
        "following": following,
    })

@login_required
def post(request):
    # edit post
    if request.method == "PUT":
        data = json.loads(request.body)
        if request.user.is_authenticated and data.get("post-id") and data.get("post-text"):
            post = Post.objects.get(id=data.get("post-id"), user=request.user)
            post.text = data.get("post-text")
            post.save()
            return JsonResponse({"text": post.text}, status=201)
        else:
            return JsonResponse({"error": "Error in field validation"}, status=400)

    else:
        return JsonResponse({"error": "PUT method required."}, status=400)
    
@login_required
def following(request):
    page_number = request.GET.get("page")
    posts = Paginator(Post.objects.filter(user__in=request.user.following.all()).order_by('-created_date'), 10).get_page(page_number)
    return render(request, "network/following.html", {
        "pagination": True,
        "posts": posts,
    })

@login_required
def follow(request):
    if request.method == 'PUT':
        data = json.loads(request.body)
        if request.user.is_authenticated and data.get("username"):
            print(data.get("username"))
            user = get_object_or_404(User, username=data["username"])
            if user not in request.user.following.all():
                request.user.following.add(user)
                followed = True
            else:
                request.user.following.remove(user)
                followed = False
            return JsonResponse({"followed": followed}, status=201)
        
        else:
            return JsonResponse({"error": "Invalid body."}, status=400)
    
    else:
        return JsonResponse({
            "error": "PUT request required."
        }, status=400)

@login_required
def like(request):
    if request.method == 'PUT':
        data = json.loads(request.body)
        if request.user.is_authenticated and data.get("post-id"):
            post = get_object_or_404(Post, id=data["post-id"])
            if request.user not in post.likes.all():
                post.likes.add(request.user)
                liked = True
            else:
                post.likes.remove(request.user)
                liked = False
            return JsonResponse({"liked": liked}, status=201)
        else:
            return JsonResponse({"error": "Invalid body."}, status=400)
    
    else:
        return JsonResponse({
            "error": "PUT request required."
        }, status=400)

def login_view(request):
    if request.method == "POST":
        # Attempt to sign user in
        username = request.POST["username"]
        password = request.POST["password"]
        user = authenticate(request, username=username, password=password)

        # Check if authentication successful
        if user is not None:
            login(request, user)
            if "next" in request.POST and request.POST["next"] != "":
                print(request.POST["next"])
                return HttpResponseRedirect(request.POST["next"])
            return HttpResponseRedirect(reverse("index"))
        else:
            return render(request, "network/login.html", {
                "message": "Invalid username and/or password."
            })
    else:
        return render(request, "network/login.html", {
            "next": request.GET.get("next")
        })

@login_required
def logout_view(request):
    logout(request)
    return HttpResponseRedirect(reverse("index"))


def register(request):
    if request.method == "POST":
        username = request.POST["username"]
        email = request.POST["email"]

        # Ensure password matches confirmation
        password = request.POST["password"]
        confirmation = request.POST["confirmation"]
        if password != confirmation:
            return render(request, "network/register.html", {
                "message": "Passwords must match."
            })

        # Attempt to create new user
        try:
            user = User.objects.create_user(username, email, password)
            user.save()
        except IntegrityError:
            return render(request, "network/register.html", {
                "message": "Username already taken."
            })
        login(request, user)
        return HttpResponseRedirect(reverse("index"))
    else:
        return render(request, "network/register.html")
