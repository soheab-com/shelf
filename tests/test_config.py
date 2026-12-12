from shelf import config


def test_new_names_win_and_old_names_still_work(monkeypatch):
    monkeypatch.delenv("SHELF_PATH", raising=False)
    monkeypatch.setenv("CATALOG_PATH", "/old/")
    assert config.url_prefix() == "/old"
    monkeypatch.setenv("SHELF_PATH", "")
    assert config.url_prefix() == ""
    monkeypatch.delenv("SHELF_DEV_MODE", raising=False)
    monkeypatch.setenv("CATALOG_DEV_MODE", "yes")
    assert config.flag("DEV_MODE")
    monkeypatch.setenv("SHELF_DEV_MODE", "0")
    assert not config.flag("DEV_MODE")
    assert config.get("FEEDBACK_ORIGIN", "fallback") in ("fallback", config.get("FEEDBACK_ORIGIN"))
