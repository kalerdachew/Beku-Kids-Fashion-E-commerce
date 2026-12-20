
from django.core.management.base import BaseCommand
from django.utils.text import slugify
from Beku.models import Category, Product


class Command(BaseCommand):
    help = "Import demonstration products into the database"

    products = [
        {
            "name": "Cute Kids Outfit",
            "category": "boys",
            "price": 850,
            "image": "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=600",
            "description": "Comfortable everyday outfit for children."
        },
        {
            "name": "Kids Summer Wear",
            "category": "girls",
            "price": 650,
            "image": "https://tse1.mm.bing.net/th/id/OIP.u5v96hEhu4Ek5TEi2h6EdwHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
            "description": "Colorful summer clothing."
        },
        {
            "name": "Baby Fashion Set",
            "category": "babies",
            "price": 950,
            "image": "https://images.unsplash.com/photo-1519689680058-324335c77eba?w=600",
            "description": "Soft and comfortable baby clothing."
        },
        {
            "name": "Little Star Dress",
            "category": "girls",
            "price": 1100,
            "image": "https://tse2.mm.bing.net/th/id/OIP.Su6rYMeRAQqZgahRhl9DcAAAAA?r=0&w=400&h=600&rs=1&pid=ImgDetMain&o=7&rm=3",
            "description": "Beautiful dress for little girls."
        },
        {
            "name": "Boys Casual Shirt",
            "category": "boys",
            "price": 750,
            "image": "https://i.pinimg.com/736x/bf/ba/df/bfbadf1d8482e69f3128936c5c4449a9.jpg",
            "description": "Stylish casual shirt."
        },
        {
            "name": "Baby Cotton Clothes",
            "category": "babies",
            "price": 1200,
            "image": "https://image.slidesdocs.com/responsive-images/background/clothesline-displaying-stylish-childrens-outfits-for-autumn-or-winter-on-a-textured-wall-powerpoint-background_da261a3434__960_540.jpg",
            "description": "Soft cotton clothing for babies."
        },
        {
            "name": "Girls Fashion Set",
            "category": "girls",
            "price": 1350,
            "image": "https://images.unsplash.com/photo-1684244160171-97f5dac39204?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
            "description": "Beautiful matching clothing set."
        },
        {
            "name": "Boys Fashion Set",
            "category": "boys",
            "price": 1450,
            "image": "https://images.unsplash.com/photo-1503919005314-30d93d07d823?w=600",
            "description": "Trendy outfit for boys."
        },
        {
            "name": "Kids pijama",
            "category": "babies",
            "price": 1450,
            "image": "https://tse2.mm.bing.net/th/id/OIP.ZkZEeOOOQHTCs5t2sUznVQHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3",
            "description": "A comfy and beautiful pijamas for toodlers"
        },
    ]

    def handle(self, *args, **options):
        imported = 0

        for item in self.products:
            category = Category.objects.get(
                name__iexact=item["category"]
            )

            product, created = Product.objects.update_or_create(
                name=item["name"],
                defaults={
                    "category": category,
                    "price": item["price"],
                    "description": item["description"],
                }
            )

            # These are external image URLs for now.
            # Product.image is an ImageField, so we'll download
            # and attach the actual image in our next step.

            imported += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully processed {imported} products."
            )
        )
