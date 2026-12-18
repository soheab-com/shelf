"""Sign in to Shelf using a separate OAuth application for each provider."""

from urllib.parse import urlencode

from litestar import Controller, Request, get, post
from litestar.exceptions import NotFoundException
from litestar.params import FromPath
from litestar.response import Redirect, Template

from shelf.web import feedback, oauth
from shelf.web.controllers.common import HEADERS, base_context, is_owner

OAUTH_HEADERS = {**HEADERS, "Referrer-Policy": "no-referrer"}


class OAuthController(Controller):
    path = "/auth"

    @get("/", name="shelf-sign-in", cache=False)
    async def page(self, request: Request) -> Template:
        next_path = oauth.return_path(request.query_params.get("next", ""))
        return Template(
            "pages/sign-in.html.jinja2", headers=OAUTH_HEADERS,
            context={
                **await base_context(request, nav_section="sign-in", owner=is_owner(request), busy=False),
                "providers": [
                    (settings.label, oauth.login_path(provider, next_path=next_path))
                    for provider, settings in oauth.PROVIDERS.items() if oauth.credentials(provider)
                ],
                "legacy_discord_url": (feedback.legacy_sign_in_url(next_path)
                                       if feedback.PRODUCTION and not oauth.credentials("discord") else ""),
                "auth_failed": request.query_params.get("failed") == "1",
            },
        )

    @get("/{provider:str}/start", cache=False)
    async def start(self, request: Request, provider: FromPath[str]) -> Redirect:
        credentials = oauth.credentials(provider)
        if credentials is None:
            raise NotFoundException()
        next_path = oauth.return_path(request.query_params.get("next", ""))
        state, nonce, verifier = await oauth.start_attempt(provider, next_path)
        settings = oauth.PROVIDERS[provider]
        params = {
            "client_id": credentials[0], "redirect_uri": oauth.origin() + oauth.callback_path(provider),
            "state": state, "response_type": "code", "code_challenge": oauth.challenge(verifier),
            "code_challenge_method": "S256",
        }
        if settings.scope:
            params["scope"] = settings.scope
        return Redirect(
            settings.authorize + "?" + urlencode(params), status_code=303, headers=OAUTH_HEADERS,
            cookies=[oauth.cookie(oauth.state_cookie(provider), nonce, oauth.STATE_AGE,
                                  path=oauth.callback_path(provider))],
        )

    @get("/{provider:str}/callback", cache=False)
    async def callback(self, request: Request, provider: FromPath[str]) -> Redirect:
        credentials = oauth.credentials(provider)
        if credentials is None:
            raise NotFoundException()
        cookie_name = oauth.state_cookie(provider)
        clear = oauth.cookie(cookie_name, "", 0, path=oauth.callback_path(provider))
        attempt = await oauth.consume_attempt(
            provider, request.query_params.get("state", ""), request.cookies.get(cookie_name, ""),
        )
        destination = attempt[1] if attempt else ""
        code = request.query_params.get("code", "")
        issuer = oauth.PROVIDERS[provider].issuer
        if (
            attempt and 0 < len(code) <= 2048 and not request.query_params.get("error")
            and request.query_params.get("iss", "") == issuer
        ):
            account = await oauth.exchange(provider, code, attempt[0], *credentials)
            if account is not None:
                token = await oauth.issue_session(request, account)
                return Redirect(oauth.return_path(destination), status_code=303, headers=OAUTH_HEADERS,
                                cookies=[clear, oauth.cookie(oauth.SESSION_COOKIE, token, oauth.SESSION_AGE)])
        login = oauth.login_path(next_path=destination)
        separator = "&" if "?" in login else "?"
        return Redirect(f"{login}{separator}failed=1", status_code=303, headers=OAUTH_HEADERS, cookies=[clear])

    @post("/sign-out", name="shelf-sign-out", status_code=303, request_max_body_size=1024)
    async def sign_out(self, request: Request) -> Redirect:
        await oauth.revoke_session(request)
        return Redirect(oauth.account_path(), status_code=303, headers=OAUTH_HEADERS,
                        cookies=[oauth.cookie(oauth.SESSION_COOKIE, "", 0)])
