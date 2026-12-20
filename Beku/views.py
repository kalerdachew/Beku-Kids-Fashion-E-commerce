
import json

from decimal import Decimal

from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.db import transaction
import secrets
from datetime import timedelta
from django.contrib.auth.models import User
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import login, authenticate, logout
from django.core.mail import send_mail
from django.contrib.auth.hashers import make_password, check_password
from django.utils import timezone
from django.shortcuts import render, redirect
from django.contrib import messages
from django.db import transaction
from django.contrib.auth.decorators import login_required
from django.utils.http import url_has_allowed_host_and_scheme
from .models import Product, Category, Order, OrderItem, EmailVerification
from django.views.decorators.cache import never_cache

# =========================
# HOME PAGE
# =========================
def home(request):
    featured_products = Product.objects.select_related(
        'category'
    ).all().order_by('-created_at')[:4]

    categories = Category.objects.all()

    return render(request, 'index.html', {
        'featured_products': featured_products,
        'categories': categories,
    })


# =========================
# SHOP PAGE
# =========================
def shop(request):
    products = Product.objects.select_related(
        'category'
    ).all().order_by('-created_at')

    categories = Category.objects.all()

    return render(request, 'shop.html', {
        'products': products,
        'categories': categories,
    })


# =========================
# CART PAGE
# =========================
def cart(request):
    return render(request, 'cart.html')


# =========================
# CHECKOUT PAGE
# =========================
@never_cache
@login_required(login_url='signin')
def checkout(request):
    return render(request, 'checkout.html')


# =========================
# CREATE CUSTOMER ORDER
# =========================
@login_required(login_url='signin')
@require_POST
@never_cache
def create_order(request):

    try:
        data = json.loads(request.body)

        customer_name = data.get('customer_name', '').strip()
        customer_phone = data.get('customer_phone', '').strip()
        city = data.get('city', '').strip()
        area = data.get('area', '').strip()
        address = data.get('address', '').strip()
        payment_method = data.get('payment_method', '')

        items = data.get('items', [])

        # Validate customer information
        if not all([
            customer_name,
            customer_phone,
            city,
            area,
            address
        ]):
            return JsonResponse({
                'success': False,
                'error': 'Please complete all customer information.'
            }, status=400)

        # Validate payment method
        if payment_method != 'Cash on Delivery':
            return JsonResponse({
                'success': False,
                'error': 'Invalid payment method.'
            }, status=400)

        # Validate cart
        if not isinstance(items, list) or not items:
            return JsonResponse({
                'success': False,
                'error': 'Your cart is empty.'
            }, status=400)

        subtotal = Decimal('0.00')
        order_items = []

        # Calculate prices using the database
        for item in items:

            if not isinstance(item, dict):
                return JsonResponse({
                    'success': False,
                    'error': 'Invalid cart item.'
                }, status=400)

            try:
                product_id = int(item.get('product_id'))
                quantity = item.get('quantity')

                if isinstance(quantity, bool) or not isinstance(quantity, int):
                    raise ValueError

                if product_id <= 0 or quantity <= 0:
                    raise ValueError

            except (TypeError, ValueError):
                return JsonResponse({
                    'success': False,
                    'error': 'Invalid product or quantity.'
                }, status=400)

            try:
                product = Product.objects.get(id=product_id)
            except Product.DoesNotExist:
                return JsonResponse({
                    'success': False,
                    'error': 'One of the products in your cart is no longer available.'
                }, status=400)

            item_subtotal = product.price * quantity

            subtotal += item_subtotal

            order_items.append({
                'product': product,
                'product_name': product.name,
                'price': product.price,
                'quantity': quantity,
                'subtotal': item_subtotal,
            })

        # Delivery fee (currently free)
        delivery_fee = Decimal('0.00')

        total = subtotal + delivery_fee

        # Save order and its items together
        with transaction.atomic():

            order = Order.objects.create(
                customer_name=customer_name,
                customer_phone=customer_phone,
                city=city,
                area=area,
                address=address,
                payment_method=payment_method,
                subtotal=subtotal,
                delivery_fee=delivery_fee,
                total=total,
            )

            for item in order_items:
                OrderItem.objects.create(
                    order=order,
                    product=item['product'],
                    product_name=item['product_name'],
                    price=item['price'],
                    quantity=item['quantity'],
                    subtotal=item['subtotal'],
                )

        return JsonResponse({
            'success': True,
            'message': 'Your order was placed successfully.',
            'order_number': order.order_number,
        })

    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({
            'success': False,
            'error': 'Invalid request data.'
        }, status=400)


# ==========================================
# CUSTOMER SIGN UP
# ==========================================


# ==========================================
# CUSTOMER SIGN UP
# ==========================================

def signup(request):

    if request.user.is_authenticated:
        return redirect('home')

    if request.method == 'POST':

        first_name = request.POST.get('first_name', '').strip()
        last_name = request.POST.get('last_name', '').strip()
        username = request.POST.get('username', '').strip()
        email = request.POST.get('email', '').strip().lower()
        password1 = request.POST.get('password1', '')
        password2 = request.POST.get('password2', '')

        if not all([
            first_name,
            last_name,
            username,
            email,
            password1,
            password2
        ]):
            messages.error(request, 'Please complete all fields.')

        elif User.objects.filter(username__iexact=username).exists():
            messages.error(request, 'Username already exists.')

        elif User.objects.filter(email__iexact=email).exists():
            messages.error(request, 'Email address is already registered.')

        elif password1 != password2:
            messages.error(request, 'Passwords do not match.')

        else:

            form = UserCreationForm({
                'username': username,
                'password1': password1,
                'password2': password2,
            })

            if form.is_valid():

                user = form.save(commit=False)

                user.first_name = first_name
                user.last_name = last_name
                user.email = email
                user.is_active = False

                code = f"{secrets.randbelow(1000000):06d}"

                verification = EmailVerification(
                    user=user,
                    verification_code=make_password(code),
                    expires_at=timezone.now() + timedelta(minutes=10)
                )

                try:
                    with transaction.atomic():

                        user.save()
                        verification.save()

                        send_mail(
                            subject='Becu Kids Fashion - Email Verification',
                            message=(
                                f"Hello {first_name},\n\n"
                                f"Your verification code is: {code}\n\n"
                                "This code expires in 10 minutes.\n\n"
                                "Thank you for joining Becu Kids Fashion!"
                            ),
                            from_email=None,
                            recipient_list=[email],
                            fail_silently=False,
                        )

                except Exception:
                    messages.error(
                        request,
                        'We could not send your verification email. Please try again.'
                    )

                else:
                    request.session['verification_user_id'] = user.id
                    return redirect('verify_email')

            else:
                for errors in form.errors.values():
                    for error in errors:
                        messages.error(request, error)

    return render(request, 'signup.html')



# ==========================================
# VERIFY CUSTOMER EMAIL
# ==========================================
@never_cache
def verify_email(request):

    user_id = request.session.get('verification_user_id')

    if not user_id:
        return redirect('signup')

    try:
        user = User.objects.get(id=user_id, is_active=False)
        verification = EmailVerification.objects.get(user=user)

    except (User.DoesNotExist, EmailVerification.DoesNotExist):
        request.session.pop('verification_user_id', None)
        messages.error(request, 'Verification session expired. Please sign up again.')
        return redirect('signup')

    if request.method == 'POST':

        code = request.POST.get('verification_code', '').strip()

        if verification.expires_at <= timezone.now():
            messages.error(request, 'Verification code expired. Please sign up again.')

        elif verification.attempts >= 5:
            messages.error(request, 'Too many attempts. Please sign up again.')

        else:
            verification.attempts += 1
            verification.save(update_fields=['attempts'])

            if check_password(code, verification.verification_code):

                user.is_active = True
                user.save(update_fields=['is_active'])

                verification.delete()

                request.session.pop('verification_user_id', None)

                messages.success(
                    request,
                    'Email verified successfully! Please sign in.'
                )

                return redirect('signin')

            messages.error(request, 'Incorrect verification code.')

    return render(request, 'verify_email.html')


# ==========================================
# CUSTOMER SIGN IN
# ==========================================
@never_cache
def signin(request):

    if request.user.is_authenticated:
        destination = request.session.pop(
            'post_login_redirect', None
        )
        return redirect(destination or 'home')

    # Remember where the customer wanted to go
    next_url = request.GET.get('next')

    if next_url and url_has_allowed_host_and_scheme(
        next_url,
        allowed_hosts={request.get_host()},
        require_https=request.is_secure()
    ):
        request.session['post_login_redirect'] = next_url

    if request.method == 'POST':

        username_or_email = request.POST.get('username', '').strip()
        password = request.POST.get('password', '')

        if not username_or_email or not password:
            messages.error(request, 'Please enter your login details.')

        else:
            user = User.objects.filter(
                email__iexact=username_or_email
            ).first()

            username = user.username if user else username_or_email

            authenticated_user = authenticate(
                request,
                username=username,
                password=password
            )

            if authenticated_user is not None:

                if not authenticated_user.is_active:
                    messages.error(
                        request,
                        'Please verify your email before signing in.'
                    )

                else:
                    login(request, authenticated_user)

                    messages.success(
                        request,
                        'Welcome to Becu Kids Fashion!'
                    )

                    destination = request.session.pop(
                        'post_login_redirect', None
                    )

                    return redirect(destination or 'home')

            else:
                messages.error(
                    request,
                    'Incorrect username/email or password.'
                )

    return render(request, 'signin.html')


# ==========================================
# CUSTOMER SIGN OUT
# ==========================================

@login_required(login_url='signin')
def signout(request):
    logout(request)
    return redirect('signin')

