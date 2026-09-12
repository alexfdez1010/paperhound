"""Offline checks for the assets and navigation deployed by GitHub Pages."""

import re
import shutil
import struct
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

import pytest

ROOT = Path(__file__).resolve().parents[2]
WEB = ROOT / "web"


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.elements = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))


@pytest.fixture
def page():
    return Page((WEB / "index.html").read_text())


def test_brand_images_are_present_accessible_and_sized(page):
    images = [attrs for tag, attrs in page.elements if tag == "img"]
    assert any(attrs["src"] == "assets/paperhound.png" for attrs in images)
    for attrs in images:
        assert "alt" in attrs
        assert attrs["alt"] or attrs.get("aria-hidden") == "true"
        assert int(attrs["width"]) > 0 and int(attrs["height"]) > 0


def test_all_deployed_local_links_and_assets_resolve(page):
    ids = [attrs["id"] for _, attrs in page.elements if "id" in attrs]
    assert len(ids) == len(set(ids))
    assert "main" in ids
    for tag, attrs in page.elements:
        for key in ("href", "src"):
            url = urlsplit(attrs.get(key, ""))
            if url.scheme or url.netloc:
                continue
            if url.path:
                assert (WEB / url.path).is_file(), (tag, key, url.path)
            elif url.fragment:
                assert url.fragment in ids


def test_mascot_controls_are_keyboard_operable(page):
    controls = {attrs.get("id"): (tag, attrs) for tag, attrs in page.elements}
    for control in ("motion-toggle", "fetch-demo"):
        tag, attrs = controls[control]
        assert tag == "button"
        assert attrs["type"] == "button"
    assert controls["motion-toggle"][1]["aria-pressed"] in {"true", "false"}
    assert controls["demo-status"][1]["role"] == "status"


def test_mascot_png_is_transparent_and_web_sized():
    data = (WEB / "assets/paperhound.png").read_bytes()
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    width, height, _, color = struct.unpack(">IIBB", data[16:26])
    assert 400 <= width <= 1200 and height > 0
    assert color == 6  # RGBA, preserving the generated transparency
    assert len(data) < 1_500_000


def test_favicon_is_valid_svg_and_readme_uses_the_same_mascot():
    icon = ElementTree.parse(WEB / "assets/favicon.svg").getroot()
    assert icon.tag == "{http://www.w3.org/2000/svg}svg"
    readme = (ROOT / "README.md").read_text()
    assert (
        "https://raw.githubusercontent.com/alexfdez1010/paperhound/main/web/assets/paperhound.png"
        in readme
    )
    assert "paperhound mascot --animate" in readme


def test_web_citation_matches_package_version():
    project = (ROOT / "pyproject.toml").read_text()
    version = re.search(r'^version = "([^"]+)"', project, re.MULTILINE).group(1)
    html = (WEB / "index.html").read_text()
    assert f"version</span> = {{{version}}}" in html
    assert f"version = {{{version}}}" in html


def test_web_controls_offline():
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js is needed only for the optional website JavaScript tests")
    result = subprocess.run(
        [node, "--test", str(Path(__file__).with_name("test_web_script.cjs"))],
        capture_output=True,
        text=True,
        timeout=15,
    )
    assert result.returncode == 0, result.stdout + result.stderr


@pytest.mark.parametrize(
    "command",
    [
        "uv tool install paperhound",
        "pip install paperhound",
        "npx skills add alexfdez1010/paperhound",
    ],
)
def test_installation_has_one_copy_target_per_command(page, command):
    """Keep each installation path available without duplicating its controls."""
    targets = [
        attrs
        for tag, attrs in page.elements
        if tag == "button" and attrs.get("data-copy") == command
    ]
    assert len(targets) == 1
    assert targets[0].get("aria-label")


def test_full_command_reference_remains_available(page):
    """The concise landing page must still lead to the complete flag reference."""
    assert any(
        tag == "a"
        and attrs.get("href")
        == "https://github.com/alexfdez1010/paperhound/blob/main/skills/paperhound/reference/commands.md"
        for tag, attrs in page.elements
    )


def test_bibtex_is_available_on_demand_without_javascript(page):
    citation = [
        attrs for tag, attrs in page.elements if tag == "details" and attrs.get("id") == "cite"
    ]
    assert len(citation) == 1
    assert "open" not in citation[0]
    assert any(tag == "summary" for tag, _ in page.elements)
    assert any(
        tag == "button" and attrs.get("data-copy", "").startswith("@software{paperhound,")
        for tag, attrs in page.elements
    )
