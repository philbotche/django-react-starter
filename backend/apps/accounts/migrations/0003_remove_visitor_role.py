from django.db import migrations, models


def visitors_to_managers(apps, schema_editor):
    User = apps.get_model('accounts', 'User')
    User.objects.filter(role='visitor').update(role='manager')


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0002_alter_user_email_alter_user_phone'),
    ]

    operations = [
        migrations.RunPython(visitors_to_managers, migrations.RunPython.noop),
        migrations.AlterField(
            model_name='user',
            name='role',
            field=models.CharField(choices=[('manager', 'Gestionnaire'), ('admin', 'Administrateur')], default='manager', max_length=20),
        ),
    ]
