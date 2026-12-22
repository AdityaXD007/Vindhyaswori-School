from django.core.management.base import BaseCommand

from apps.accounts.roles import sync_admin_groups


class Command(BaseCommand):
    help = "Create or update the 'School staff' and 'Admissions manager' Django admin groups."

    def handle(self, *args, **options):
        groups = sync_admin_groups()
        for name, group in groups.items():
            self.stdout.write(
                self.style.SUCCESS(
                    f"Synced group '{name}' with {group.permissions.count()} permissions."
                )
            )
