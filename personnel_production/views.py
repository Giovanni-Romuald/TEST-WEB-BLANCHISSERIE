from django.shortcuts import render

# Create your views here.

def page_production_personnel(request):
    return render(request,'personnelProduction/personnel_production.html')