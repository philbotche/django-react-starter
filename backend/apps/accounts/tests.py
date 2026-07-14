from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

User = get_user_model()

VALID_PAYLOAD = {
    'username': 'testuser',
    'email': 'test@example.com',
    'first_name': 'Ama',
    'last_name': 'Kouassi',
    'password': 'Test1234!',
    'password_confirm': 'Test1234!',
    'phone': '07 00 00 00 01',
}


def make_payload(**overrides):
    return {**VALID_PAYLOAD, **overrides}


class RegisterValidationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = '/api/accounts/register/'

    # ── Cas nominal ───────────────────────────────────────────────────────────
    def test_register_success(self):
        r = self.client.post(self.url, VALID_PAYLOAD, format='json')
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(username='testuser').exists())

    def test_register_without_phone(self):
        r = self.client.post(self.url, make_payload(phone=''), format='json')
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)
        user = User.objects.get(username='testuser')
        self.assertIsNone(user.phone)

    # ── Unicité ───────────────────────────────────────────────────────────────
    def test_duplicate_username(self):
        User.objects.create_user(username='testuser', email='other@example.com', password='x')
        r = self.client.post(self.url, VALID_PAYLOAD, format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('username', r.data)

    def test_duplicate_email(self):
        User.objects.create_user(username='other', email='test@example.com', password='x')
        r = self.client.post(self.url, VALID_PAYLOAD, format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', r.data)

    def test_duplicate_phone(self):
        User.objects.create_user(username='other', email='other@example.com',
                                  password='x', phone='+2250700000001')
        r = self.client.post(self.url, VALID_PAYLOAD, format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('phone', r.data)

    def test_multiple_null_phones_allowed(self):
        self.client.post(self.url, make_payload(phone=''), format='json')
        r = self.client.post(self.url, make_payload(
            username='testuser2', email='test2@example.com', phone=''), format='json')
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)

    # ── Mots de passe ─────────────────────────────────────────────────────────
    def test_passwords_mismatch(self):
        r = self.client.post(self.url, make_payload(password_confirm='Wrong1234!'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password_confirm', r.data)

    def test_password_too_short(self):
        r = self.client.post(self.url, make_payload(password='Ab1', password_confirm='Ab1'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', r.data)

    def test_password_no_uppercase(self):
        r = self.client.post(self.url, make_payload(password='test1234', password_confirm='test1234'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', r.data)

    def test_password_no_digit(self):
        r = self.client.post(self.url, make_payload(password='Testtest', password_confirm='Testtest'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', r.data)

    # ── Prénom / Nom ──────────────────────────────────────────────────────────
    def test_first_name_too_short(self):
        r = self.client.post(self.url, make_payload(first_name='A'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('first_name', r.data)

    def test_last_name_invalid_chars(self):
        r = self.client.post(self.url, make_payload(last_name='Ko@ssi'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('last_name', r.data)

    # ── Username ──────────────────────────────────────────────────────────────
    def test_username_too_short(self):
        r = self.client.post(self.url, make_payload(username='ab'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('username', r.data)

    def test_username_starts_with_dash(self):
        r = self.client.post(self.url, make_payload(username='-testuser'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('username', r.data)

    def test_username_invalid_chars(self):
        r = self.client.post(self.url, make_payload(username='test user!'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('username', r.data)

    # ── Téléphone CI ──────────────────────────────────────────────────────────
    def test_phone_invalid_prefix(self):
        r = self.client.post(self.url, make_payload(phone='09 00 00 00 00'), format='json')
        self.assertEqual(r.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('phone', r.data)

    def test_phone_normalized_in_db(self):
        self.client.post(self.url, VALID_PAYLOAD, format='json')
        user = User.objects.get(username='testuser')
        self.assertEqual(user.phone, '+2250700000001')

    def test_valid_fixe_phone(self):
        r = self.client.post(self.url, make_payload(phone='27 00 00 00 01'), format='json')
        self.assertEqual(r.status_code, status.HTTP_201_CREATED)

    # ── JWT / Me ──────────────────────────────────────────────────────────────
    def test_login_and_me(self):
        self.client.post(self.url, VALID_PAYLOAD, format='json')
        token_r = self.client.post('/api/token/', {
            'username': 'testuser', 'password': 'Test1234!'}, format='json')
        self.assertEqual(token_r.status_code, status.HTTP_200_OK)
        self.assertIn('access', token_r.data)
        self.assertIn('refresh', token_r.data)

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token_r.data["access"]}')
        me_r = self.client.get('/api/accounts/me/')
        self.assertEqual(me_r.status_code, status.HTTP_200_OK)
        self.assertEqual(me_r.data['username'], 'testuser')
        self.assertEqual(me_r.data['role'], 'manager')

    def test_me_requires_auth(self):
        r = self.client.get('/api/accounts/me/')
        self.assertEqual(r.status_code, status.HTTP_401_UNAUTHORIZED)
