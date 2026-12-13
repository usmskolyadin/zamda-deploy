from urllib.parse import urlsplit

from requests import Session


def is_supported_push_endpoint(endpoint):
    if "\\" in endpoint or any(char.isspace() or ord(char) < 32 for char in endpoint):
        return False
    try:
        url = urlsplit(endpoint)
        hostname = url.hostname or ""
        return (
            url.scheme == "https"
            and url.username is None
            and url.password is None
            and url.port in (None, 443)
            and not url.fragment
            and (
                hostname in {"fcm.googleapis.com", "updates.push.services.mozilla.com"}
                or hostname.endswith((".push.apple.com", ".notify.windows.com"))
            )
        )
    except ValueError:
        return False


class PushSession(Session):
    def request(self, method, url, **kwargs):
        if not is_supported_push_endpoint(url):
            raise ValueError("Unsupported push service.")
        kwargs["allow_redirects"] = False
        return super().request(method, url, **kwargs)
