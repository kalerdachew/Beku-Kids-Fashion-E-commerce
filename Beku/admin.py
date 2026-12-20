
from django.contrib import admin
from .models import Category, Product, Order, OrderItem, EmailVerification


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('id', 'name')
    search_fields = ('name',)


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'category', 'price', 'created_at')
    list_filter = ('category', 'created_at')
    search_fields = ('name', 'description')
    ordering = ('-created_at',)


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product_name', 'price', 'quantity', 'subtotal')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = (
        'order_number',
        'customer_name',
        'customer_phone',
        'total',
        'status',
        'created_at',
    )

    list_filter = ('status', 'payment_method', 'created_at')
    search_fields = (
        'order_number',
        'customer_name',
        'customer_phone',
    )

    readonly_fields = (
        'order_number',
        'subtotal',
        'delivery_fee',
        'total',
        'created_at',
        'updated_at',
    )

    inlines = [OrderItemInline]


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = (
        'order',
        'product_name',
        'price',
        'quantity',
        'subtotal',
    )

    search_fields = ('product_name', 'order__order_number')

@admin.register(EmailVerification)
class EmailVerificationAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'created_at',
        'expires_at',
        'attempts',
    )

    search_fields = ('user__username', 'user__email')

    readonly_fields = (
        'user',
        'verification_code',
        'created_at',
        'expires_at',
        'attempts',
    )
