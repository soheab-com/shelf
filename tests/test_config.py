from shelf import config


def test_settings_come_from_shelf_variables(monkeypatch):
    monkeypatch.setenv("CATALOG_PATH", "/old")
    monkeypatch.delenv("SHELF_PATH", raising=False)
    assert config.url_prefix() == ""
    monkeypatch.setenv("SHELF_PATH", "/shelf/")
    assert config.url_prefix() == "/shelf"
    monkeypatch.setenv("SHELF_DEV_MODE", "yes")
    assert config.flag("DEV_MODE")
    monkeypatch.setenv("SHELF_DEV_MODE", "0")
    assert not config.flag("DEV_MODE")
