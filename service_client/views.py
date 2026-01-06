from django.shortcuts import render

# Create your views here.

def page_service_client(request):
    return render(request,'service_client/serviceClient.html')
