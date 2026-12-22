from urllib.parse import parse_qs, urlsplit

import pytest
from litestar.testing import AsyncTestClient

from conftest import FakeResponse, FakeSession
from shelf.db.database import database
from shelf.web import oauth
from shelf.web.app import application

ORIGIN = "https://testserver.local"


@pytest.mark.parametrize("provider", ["github", "discord"])
async def test_shelf_oauth_sign_in_and_sign_out(monkeypatch, provider):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setenv("SHELF_ORIGIN", ORIGIN)
    monkeypatch.setenv(f"SHELF_{provider.upper()}_OAUTH_CLIENT_ID", "client-id")
    monkeypatch.setenv(f"SHELF_{provider.upper()}_OAUTH_CLIENT_SECRET", "client-secret")
    profile = ({"id": 789, "login": "member"} if provider == "github"
               else {"id": "123456789012345678", "username": "member"})
    transport = FakeSession([FakeResponse(payload={"access_token": "mock-token"}), FakeResponse(payload=profile)])
    monkeypatch.setattr(oauth, "transport", lambda: transport)

    async with AsyncTestClient(application, base_url=ORIGIN) as client:
        assert (await client.get("/auth")).status_code == 200
        start = await client.get(f"/auth/{provider}/start", params={"next": "//example.com"}, follow_redirects=False)
        assert start.status_code == 303
        params = parse_qs(urlsplit(start.headers["location"]).query)
        assert params["code_challenge_method"] == ["S256"]
        assert params["redirect_uri"] == [ORIGIN + oauth.callback_path(provider)]
        callback = {
            "state": params["state"][0],
            "code": "authorization-code",
            "iss": oauth.PROVIDERS[provider].issuer,
        }
        response = await client.get(oauth.callback_path(provider), params=callback, follow_redirects=False)
        assert response.status_code == 303
        assert response.headers["location"] == "/settings/account"
        token = client.cookies.get(oauth.SESSION_COOKIE)
        assert token
        async with database.suggestions_connection() as conn:
            row = await conn.fetchone("SELECT provider, subject FROM oauth_sessions WHERE token = ?",
                                      (oauth.digest(token),))
        assert tuple(row) == (provider, str(profile["id"]))
        account = await client.get("/settings/account")
        assert '<h2 id="account-profile-title">member</h2>' in account.text
        assert f'<bdi>{profile["id"]}</bdi>' in account.text
        assert '<bdi>@member</bdi>' in account.text
        assert 'class="account-profile__avatar"' in account.text
        replay = await client.get(oauth.callback_path(provider), params=callback, follow_redirects=False)
        assert "failed=1" in replay.headers["location"]
        assert (await client.post("/auth/sign-out", headers={"Origin": ORIGIN}, follow_redirects=False)).status_code == 303
        assert '<h2 id="account-profile-title">Sign in to Shelf</h2>' in (await client.get("/settings/account")).text


async def test_oauth_callback_rejects_state_from_another_browser(monkeypatch):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setenv("SHELF_ORIGIN", ORIGIN)
    monkeypatch.setenv("SHELF_GITHUB_OAUTH_CLIENT_ID", "client-id")
    monkeypatch.setenv("SHELF_GITHUB_OAUTH_CLIENT_SECRET", "client-secret")
    state, nonce, _ = await oauth.start_attempt("github", "/")
    async with AsyncTestClient(application, base_url=ORIGIN) as client:
        result = await client.get(oauth.callback_path("github"), params={"state": state, "code": "code"}, follow_redirects=False)
    assert "failed=1" in result.headers["location"]
    assert await oauth.consume_attempt("github", state, nonce) is not None


async def test_admin_can_save_provider_credentials_without_rendering_them(monkeypatch, tmp_path):
    monkeypatch.setenv("SHELF_DEV_MODE", "1")
    monkeypatch.setenv("SHELF_ORIGIN", ORIGIN)
    monkeypatch.setenv("SHELF_OAUTH_CONFIG_DIR", str(tmp_path / "oauth"))
    path = "/admin/tools/oauth/discord"
    fields = {"client_id": "discord-test-id", "client_secret": "fixture-secret"}
    async with AsyncTestClient(application, base_url=ORIGIN) as client:
        assert (await client.post(path, data=fields, headers={"Origin": ORIGIN})).status_code == 403
        assert (await client.post(path, data=fields, headers={"X-Shelf-Owner": "1"})).status_code == 403
        saved = await client.post(path, data=fields, headers={
            "Origin": ORIGIN, "X-Shelf-Owner": "1",
        }, follow_redirects=False)
        assert saved.status_code == 303
        assert oauth.credentials("discord") == ("discord-test-id", "fixture-secret")
        assert oauth.credentials("github") is None
        assert (tmp_path / "oauth" / "discord.json").stat().st_mode & 0o777 == 0o600
        admin = await client.get("/admin/tools", headers={"X-Shelf-Owner": "1"})
        provider = admin.text.split('id="provider-discord"', 1)[1].split("</summary>", 1)[0]
        assert "Configured" in provider and "Setup needed" not in provider
        assert "fixture-secret" not in admin.text and "discord-test-id" not in admin.text
        sign_in = await client.get("/auth")
        assert "Continue with Discord" in sign_in.text
        assert "Continue with GitHub" not in sign_in.text


def test_tailscale_owner_mode_requires_loopback_and_verified_login(monkeypatch):
    from shelf.web.scope import is_owner

    monkeypatch.setenv("SHELF_TAILSCALE_OWNER_LOGIN", "owner@example.test")
    scope = {"client": ("127.0.0.1", 49189), "headers": [(b"x-shelf-owner", b"1")]}
    assert not is_owner(scope)
    scope["headers"].append((b"tailscale-user-login", b"owner@example.test"))
    assert is_owner(scope)
    scope["client"] = ("100.64.0.7", 49189)
    assert not is_owner(scope)
