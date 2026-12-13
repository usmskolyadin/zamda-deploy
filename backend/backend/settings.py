from pathlib import Path
from dotenv import load_dotenv
import os

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.getenv("SECRET_KEY")

DEBUG = os.getenv("DEBUG", "").strip().lower() in {"1", "true", "yes", "on"}

ALLOWED_HOSTS = [
    "zamda.com",
    "www.zamda.com",
    "127.0.0.1",
    "localhost",
    
]

CSRF_TRUSTED_ORIGINS = [
    "https://zamda.com",
    "https://www.zamda.com",
]

CORS_ALLOWED_ORIGINS = [
    "https://zamda.com",
    "https://www.zamda.com",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
CORS_ALLOW_CREDENTIALS = True

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    "api.apps.ApiConfig",
    'storages',
    'django_filters',
    'corsheaders',
    "mdeditor"
]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ),
    'DEFAULT_PERMISSION_CLASSES': (
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ),
    'DEFAULT_RENDERER_CLASSES': (
        'rest_framework.renderers.JSONRenderer',
    ),
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 18,
    "NUM_PROXIES": 1,
    "DEFAULT_THROTTLE_RATES": {
        "auth": "30/min",
        "verification_send": "5/min",
        "verification_check": "15/min",
    },
    
    "DEFAULT_FILTER_BACKENDS": [
        "django_filters.rest_framework.DjangoFilterBackend",
        "rest_framework.filters.SearchFilter",
        "rest_framework.filters.OrderingFilter",
    ]
}

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'corsheaders.middleware.CorsMiddleware',  
    'backend.middleware.ReferralMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'backend.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [
            BASE_DIR / "templates"
        ],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'backend.wsgi.application'


# Database
# https://docs.djangoproject.com/en/5.2/ref/settings/#databases

USE_SQLITE = os.getenv("USE_SQLITE", "false").lower() == "true"

if USE_SQLITE:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        }
    }
else:
    DATABASES = {
        "default": {
            "ENGINE": os.getenv("DB_ENGINE"),
            "NAME": os.getenv("DB_NAME"),
            "USER": os.getenv("DB_USER"),
            "PASSWORD": os.getenv("DB_PASSWORD"),
            "HOST": os.getenv("DB_HOST"),
            "PORT": os.getenv("DB_PORT"),
            "OPTIONS": {
                "sslmode": os.getenv("DB_SSLMODE", "require"),
            },
            "CONN_MAX_AGE": 0,
        }
    }

# Password validation
# https://docs.djangoproject.com/en/5.2/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/5.2/topics/i18n/

LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'UTC'

USE_I18N = True

USE_TZ = True

import os

# STATIC_ROOT = BASE_DIR / "staticfiles"
STATIC_ROOT = "/var/www/zamda/backend/staticfiles"

# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/5.2/howto/static-files/

USE_S3 = os.getenv("USE_S3", "false").lower() == "true"

STATICFILES_DIRS = [
    BASE_DIR / "static",
]

if USE_S3:
    AWS_ACCESS_KEY_ID = os.getenv("SPACES_ACCESS_KEY_ID")
    AWS_SECRET_ACCESS_KEY = os.getenv("SPACES_SECRET_ACCESS_KEY")
    AWS_STORAGE_BUCKET_NAME = os.getenv("SPACES_BUCKET")
    AWS_S3_REGION_NAME = os.getenv("SPACES_REGION")
    AWS_S3_ENDPOINT_URL = os.getenv("SPACES_ENDPOINT")
    AWS_S3_CUSTOM_DOMAIN = os.getenv("SPACES_CDN_ENDPOINT").replace("https://", "")

    AWS_DEFAULT_ACL = "public-read"
    AWS_QUERYSTRING_AUTH = False
    AWS_S3_SIGNATURE_VERSION = "s3v4"

    STATIC_URL = f"https://{AWS_S3_CUSTOM_DOMAIN}/static/"
    MEDIA_URL = f"https://{AWS_S3_CUSTOM_DOMAIN}/media/"

    STATICFILES_STORAGE = "backend.storages.StaticStorage"
    DEFAULT_FILE_STORAGE = "backend.storages.MediaStorage"

    # Django 4.2+ reads storage backends from STORAGES, not the legacy
    # DEFAULT_FILE_STORAGE/STATICFILES_STORAGE settings above (Django 5.x
    # ignores those two entirely). Without this, any model field that
    # doesn't pass storage=... explicitly silently falls back to local
    # FileSystemStorage even with USE_S3=true.
    STORAGES = {
        "default": {"BACKEND": DEFAULT_FILE_STORAGE},
        "staticfiles": {"BACKEND": STATICFILES_STORAGE},
    }

else:
    STATIC_URL = "/static/"
    MEDIA_URL = "/media/"

    STATIC_ROOT = "/var/www/zamda/backend/staticfiles"
    MEDIA_ROOT = BASE_DIR / "media"

    STATICFILES_STORAGE = "django.contrib.staticfiles.storage.StaticFilesStorage"
    DEFAULT_FILE_STORAGE = "django.core.files.storage.FileSystemStorage"

    STORAGES = {
        "default": {"BACKEND": DEFAULT_FILE_STORAGE},
        "staticfiles": {"BACKEND": STATICFILES_STORAGE},
    }

# STATIC_ROOT нужно убрать, чтобы Django не писал локально
# STATIC_ROOT = BASE_DIR / "staticfiles"  # ❌ закомментировать

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# Default primary key field type
# https://docs.djangoproject.com/en/5.2/ref/settings/#default-auto-field

from datetime import timedelta
SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(days=1),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=7), 
    "ROTATE_REFRESH_TOKENS": True, 
    "BLACKLIST_AFTER_ROTATION": True,  
    "AUTH_HEADER_TYPES": ('Bearer',),
}
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI", "http://localhost:3000/auth/google/callback")

SENDGRID_API_KEY = os.getenv("SENDGRID_API_KEY")
DEFAULT_FROM_EMAIL = os.getenv("DEFAULT_FROM_EMAIL", "support@zamda.net")

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")

TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_VERIFY_SERVICE_SID = os.getenv("TWILIO_VERIFY_SERVICE_SID")
TWILIO_PHONE_NUMBER=os.getenv("TWILIO_PHONE_NUMBER")

FACEBOOK_CLIENT_ID = os.getenv("FACEBOOK_CLIENT_ID")
FACEBOOK_CLIENT_SECRET = os.getenv("FACEBOOK_CLIENT_SECRET")
FACEBOOK_REDIRECT_URI = os.getenv("FACEBOOK_REDIRECT_URI")

BASE_DIR = Path(__file__).resolve().parent.parent

load_dotenv()

os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = str(BASE_DIR / "keys/google.json")

WEBPUSH_VAPID_PUBLIC_KEY = os.getenv("VAPID_PUBLIC_KEY", "")
WEBPUSH_VAPID_PRIVATE_KEY = os.getenv("VAPID_PRIVATE_KEY", "")
WEBPUSH_VAPID_CLAIMS_EMAIL = os.getenv("VAPID_CLAIMS_EMAIL", "support@zamda.net")
