"""Authenticated GitHub App refresh deliveries."""

import hmac
from uuid import UUID

import msgspec
from litestar import Request, post
from litestar.exceptions import NotFoundException, PermissionDeniedException, ValidationException

from shelf import config
from shelf.refresh.github_webhooks import queue_delivery

PATH = "/hooks/github"
REPOSITORY_ACTIONS = frozenset({"edited", "renamed", "archived", "unarchived", "transferred"})


@post(PATH, status_code=204, request_max_body_size=2 * 1024 * 1024)
async def github_webhook(request: Request) -> None:
    secret = config.get("GITHUB_WEBHOOK_SECRET")
    if not secret:
        raise NotFoundException()
    body = await request.body()
    supplied = request.headers.get("x-hub-signature-256", "").encode()
    expected = b"sha256=" + hmac.digest(secret.encode(), body, "sha256").hex().encode()
    if not hmac.compare_digest(supplied, expected):
        raise PermissionDeniedException("Invalid webhook signature.")

    try:
        delivery = str(UUID(request.headers.get("x-github-delivery", "")))
        payload = msgspec.json.decode(body, type=dict[str, object])
    except (ValueError, msgspec.DecodeError) as error:
        raise ValidationException("Invalid GitHub webhook delivery.") from error

    repository = payload.get("repository")
    installation = payload.get("installation")
    if not isinstance(repository, dict) or not isinstance(installation, dict):
        return
    repository_id = repository.get("id")
    if type(repository_id) is not int or not 0 < repository_id <= 2**63 - 1:
        return

    event = request.headers.get("x-github-event")
    action = payload.get("action")
    default_branch = repository.get("default_branch")
    if event == "push" and (
        isinstance(default_branch, str) and default_branch
        and payload.get("ref") == f"refs/heads/{default_branch}"
        and not payload.get("deleted")
    ):
        await queue_delivery(repository_id, delivery)
    elif event == "release" and action == "published":
        await queue_delivery(repository_id, delivery)
    elif event == "repository" and isinstance(action, str) and action in REPOSITORY_ACTIONS:
        await queue_delivery(repository_id, delivery)
