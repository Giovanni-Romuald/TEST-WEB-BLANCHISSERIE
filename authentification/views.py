from django.shortcuts import get_object_or_404, render,redirect
from django.urls import reverse
from bd.models import Utilisateur
from django.db import IntegrityError
from django.contrib.auth.hashers import make_password
from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required  
from django.contrib.auth.models import User
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.conf import settings
from django.contrib import messages
from django.contrib.auth.tokens import default_token_generator
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
import random
from django.contrib.auth import get_user_model
from django.http import HttpResponseNotFound, HttpResponseServerError
from django.contrib.auth.forms import SetPasswordForm









# Create your views here.

def login_user(request):
    if request.method == 'POST':
        email = request.POST.get('email')
        password = request.POST.get('password')
        remember = request.POST.get('remember')  # Remember me checkbox

        try:
            user = authenticate(username=email, password=password)

            if user is not None:
                utilisateur = get_object_or_404(Utilisateur, email=email)

                # Initialize session
                login(request, utilisateur)
                request.session["username"] = utilisateur.username
                request.session["email"] = utilisateur.email
                request.session["privilege"] = utilisateur.privilege

                # Session lifetime
                if not remember:
                    request.session.set_expiry(0)  # expires when browser closes
                else:
                    request.session.set_expiry(1209600)  # 2 weeks

                # Account status & redirection
                if utilisateur.etatCompte == "A":
                    utilisateur.en_ligne = True
                    utilisateur.save(update_fields=["en_ligne"])

                    messages.success(request, "Login successful.")

                    redirect_map = {
                        "AD": "page_admin",
                        "RS": "responsableSC",
                        "CL": "homeClient",
                        "CO": "pageComptable",
                        "PP": "personnel_production",
                        "SC": "service_client",
                        "AS": "pageSuperAdmin",
                    }

                    return redirect(redirect_map.get(utilisateur.privilege, "homeClient"))

                elif utilisateur.etatCompte == "D":
                    utilisateur.en_ligne = False
                    utilisateur.save(update_fields=["en_ligne"])
                    messages.error(request, "Your account is disabled.")
                    return redirect("pageErreur")

                else:
                    messages.error(request, "Your account is inactive.")
                    return render(request, "Au2th/login.html")

            else:
                messages.error(request, "Invalid login credentials.")
                return render(request, "Au2th/login.html")

        except Utilisateur.DoesNotExist:
            messages.error(request, "User not found.")
            return render(request, "Au2th/login.html")

        except Exception as e:
            print(f"Login error: {e}")
            messages.error(request, "An unexpected error occurred. Please try again.")
            return render(request, "Au2th/login.html")

    return render(request, "Au2th/login.html")


def signUp(request):
    """
    Client registration view.
    """
    if request.method == "POST":

        full_name = request.POST.get('prenom', '').strip() + ' ' + request.POST.get('nom', '').strip()
        email = request.POST.get('email', '').strip()
        phone = request.POST.get('telephone', '').strip()
        address = request.POST.get('adresse', '').strip()
        password = request.POST.get('password', '')
        confirm_password = request.POST.get('confirmPassword', '')
        terms_accepted = request.POST.get('terms')

        # Password check
        if password != confirm_password:
            messages.error(request, "Passwords do not match.")
            return render(request, 'Au2th/signUp.html')

        # Terms acceptance check
        if not terms_accepted:
            messages.error(request, "You must accept the Terms of Service and Privacy Policy.")
            return render(request, 'Au2th/signUp.html')

        # Unique email check
        if Utilisateur.objects.filter(email=email).exists():
            messages.error(request, "This email address is already in use.")
            return render(request, 'Au2th/signUp.html')

        # Unique phone check
        if Utilisateur.objects.filter(numero_tel=phone).exists():
            messages.error(request, "This phone number is already associated with an account.")
            return render(request, 'Au2th/signUp.html')

        try:
            Utilisateur.objects.create(
                username=full_name,
                email=email,
                numero_tel=phone,
                adresse=address if address else None,
                privilege='CL',
                role='Client',
                etatCompte='A',
                en_ligne=False,
                password=make_password(password)
            )

            messages.success(request, "Your account has been created successfully.")
            return redirect('login_user')

        except IntegrityError:
            messages.error(request, "An error occurred while creating your account.")
            return render(request, 'Au2th/signUp.html')

    return render(request, 'Au2th/signUp.html')



def reset_password(request):
    return render(request,'Au2th/reset_password.html')

def validationPassword(request):
    return render(request,'Au2th/validationPassword.html')


@login_required
def deconnexion(request):
    """
    Logout view.
    """

    user = request.user

    # Remove session data
    request.session.pop("email", None)
    request.session.pop("username", None)
    request.session.pop("privilege", None)

    # Set user offline
    user.en_ligne = False
    user.save(update_fields=["en_ligne"])

    messages.success(request, 'Logout successful!')

    # Logout
    logout(request)

    return redirect("login_user")

def request_password_reset(request):
    """Vue pour demander la réinitialisation du mot de passe"""
    if request.method == "POST":
        email = request.POST.get("email")
        if not email:
            messages.error(request, "Veuillez saisir votre adresse email.")
            return render(request, "Au2th/reset_password.html")
        
        try:
            user = Utilisateur.objects.get(email=email)
            
            # Vérifier si l'utilisateur est actif
            if user.etatCompte != "A":
                messages.error(request, "Votre compte est désactivé. Contactez l'administrateur.")
                return render(request, "Au2th/reset_password.html")
            
            # Générer token et UID
            token = default_token_generator.make_token(user)
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            
            # Construire l'URL de réinitialisation
            reset_url = request.build_absolute_uri(
                reverse('password_reset_confirm', kwargs={'uidb64': uid, 'token': token})
            )
            
            # Préparer l'email HTML
            subject = "Réinitialisation de votre mot de passe - ESOFT Laundry"
            
            html_message = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body {{ font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; background-color: #f5f5f5; padding: 20px; }}
                    .container {{ max-width: 600px; margin: 0 auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 0 20px rgba(0,0,0,0.1); }}
                    .header {{ background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: white; padding: 30px; text-align: center; }}
                    .content {{ padding: 40px; }}
                    .button {{ display: inline-block; padding: 14px 28px; background: #4f46e5; color: white; text-decoration: none; border-radius: 8px; font-weight: 600; margin: 20px 0; }}
                    .button:hover {{ background: #4338ca; }}
                    .footer {{ background: #f8fafc; padding: 20px; text-align: center; color: #64748b; font-size: 14px; border-top: 1px solid #e2e8f0; }}
                    .info-box {{ background: #f0f9ff; border-left: 4px solid #0ea5e9; padding: 15px; margin: 20px 0; }}
                    .code {{ background: #f1f5f9; padding: 10px; border-radius: 5px; font-family: monospace; word-break: break-all; }}
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1 style="margin: 0;">ESOFT Laundry Management</h1>
                        <p style="margin: 10px 0 0 0; opacity: 0.9;">Réinitialisation du mot de passe</p>
                    </div>
                    
                    <div class="content">
                        <h2 style="color: #1e293b;">Bonjour {user.username},</h2>
                        <p>Vous avez demandé la réinitialisation de votre mot de passe pour votre compte ESOFT.</p>
                        
                        <p>Pour définir un nouveau mot de passe, cliquez sur le bouton ci-dessous :</p>
                        
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="{reset_url}" class="button" style="color: white;">
                                Réinitialiser mon mot de passe
                            </a>
                        </div>
                        
                        <p>Si le bouton ne fonctionne pas, copiez et collez ce lien dans votre navigateur :</p>
                        <div class="code">{reset_url}</div>
                        
                        <div class="info-box">
                            <p style="margin: 0;"><strong>⚠️ Important :</strong> Ce lien expirera dans 24 heures et ne peut être utilisé qu'une seule fois.</p>
                        </div>
                        
                        <p>Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email ou contacter notre support si vous avez des préoccupations.</p>
                        
                        <p>Cordialement,<br>L'équipe ESOFT Laundry Management</p>
                    </div>
                    
                    <div class="footer">
                        <p style="margin: 0;">© 2026 ESOFT. Tous droits réservés.</p>
                        <p style="margin: 5px 0 0 0;">Cet email a été envoyé automatiquement, merci de ne pas y répondre.</p>
                    </div>
                </div>
            </body>
            </html>
            """
            
            # Message texte simple pour les clients qui ne supportent pas HTML
            plain_message = f"""
            Réinitialisation de mot de passe - ESOFT Laundry Management
            
            Bonjour {user.username},
            
            Vous avez demandé la réinitialisation de votre mot de passe.
            
            Pour définir un nouveau mot de passe, veuillez cliquer sur le lien suivant :
            {reset_url}
            
            Ce lien expirera dans 24 heures.
            
            Si vous n'avez pas fait cette demande, ignorez simplement cet email.
            
            Cordialement,
            L'équipe ESOFT
            """
            
            # Envoyer l'email avec support HTML
            send_mail(
                subject=subject,
                message=plain_message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                html_message=html_message,
                fail_silently=False,
            )
            
            messages.success(request, f"Un email de réinitialisation a été envoyé à {email}. Vérifiez votre boîte de réception (et vos spams).")
            return redirect('password_reset_done')
            
        except Utilisateur.DoesNotExist:
            messages.error(request, "Aucun compte trouvé avec cette adresse email.")
            return render(request, "Au2th/reset_password.html")
        except Exception as e:
            print(f"Erreur lors de l'envoi de l'email : {e}")
            messages.error(request, "Une erreur est survenue. Veuillez réessayer plus tard.")
            return render(request, "Au2th/reset_password.html")
    
    return render(request, "Au2th/reset_password.html")


def password_reset_done(request):
    """Page de confirmation d'envoi de l'email"""
    return render(request, "Au2th/password_reset_done.html")


def password_reset_confirm(request, uidb64, token):
    """Vue pour confirmer la réinitialisation du mot de passe"""
    try:
        # Décoder l'UID
        uid = force_str(urlsafe_base64_decode(uidb64))
        user = Utilisateur.objects.get(pk=uid)
    except (TypeError, ValueError, OverflowError, Utilisateur.DoesNotExist):
        user = None
    
    # Vérifier le token
    if user is not None and default_token_generator.check_token(user, token):
        if request.method == "POST":
            form = SetPasswordForm(user, request.POST)
            if form.is_valid():
                form.save()
                
                # Envoyer un email de confirmation
                subject = "Confirmation de changement de mot de passe"
                html_message = f"""
                <!DOCTYPE html>
                <html>
                <head>
                    <style>
                        body {{ font-family: Arial, sans-serif; line-height: 1.6; }}
                        .container {{ max-width: 600px; margin: 0 auto; }}
                        .header {{ background: #4f46e5; color: white; padding: 20px; text-align: center; }}
                        .content {{ padding: 30px; }}
                        .footer {{ background: #f5f5f5; padding: 20px; text-align: center; }}
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h2>Mot de passe modifié avec succès</h2>
                        </div>
                        <div class="content">
                            <p>Bonjour {user.username},</p>
                            <p>Votre mot de passe a été modifié avec succès le {timezone.now().strftime('%d/%m/%Y à %H:%M')}.</p>
                            <p>Si vous n'êtes pas à l'origine de ce changement, veuillez contacter immédiatement notre support.</p>
                        </div>
                        <div class="footer">
                            <p>ESOFT Laundry Management</p>
                        </div>
                    </div>
                </body>
                </html>
                """
                
                send_mail(
                    subject=subject,
                    message=f"Votre mot de passe a été modifié avec succès.",
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                    html_message=html_message,
                    fail_silently=True,
                )
                
                messages.success(request, "Votre mot de passe a été réinitialisé avec succès. Vous pouvez maintenant vous connecter.")
                return redirect('password_reset_complete')
        else:
            form = SetPasswordForm(user)
        
        return render(request, "Au2th/password_reset_confirm.html", {'form': form, 'validlink': True})
    else:
        messages.error(request, "Le lien de réinitialisation est invalide ou a expiré. Veuillez faire une nouvelle demande.")
        return render(request, "Au2th/password_reset_confirm.html", {'validlink': False})


def password_reset_complete(request):
    """Page de confirmation finale"""
    return render(request, "Au2th/password_reset_complete.html")



def handler404(request, exception):
    return render(request, 'Au2th/404.html', status=404)

def handler500(request):
    return render(request, 'Au2th/500.html', status=500)

def handler403(request, exception):
    return render(request, 'Au2th/403.html', status=403)

def handler400(request, exception):
    return render(request, 'Au2th/400.html', status=400)