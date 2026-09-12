"""The hound is an opt-in, offline extra; pipes must never animate."""

from io import StringIO
from unittest.mock import MagicMock

import pytest
from rich.console import Console
from typer.testing import CliRunner

from paperhound import cli


def test_mascot_command_prints_hound_without_terminal_controls():
    result = CliRunner().invoke(cli.app, ["mascot"])
    assert result.exit_code == 0
    assert "Paperhound" in result.stdout
    assert "Sniff. Fetch. Read." in result.stdout
    assert "[===]" in result.stdout  # the paper held by the hound
    assert "\x1b" not in result.stdout
    assert result.stderr == ""


def test_animate_redirected_output_is_one_static_frame():
    runner = CliRunner()
    static = runner.invoke(cli.app, ["mascot"])
    animated = runner.invoke(cli.app, ["mascot", "--animate"])
    assert static.exit_code == animated.exit_code == 0
    assert animated.stdout == static.stdout
    assert "\x1b" not in animated.stdout


@pytest.mark.parametrize("args", [["--animate=yes"], ["--speed", "-1"], ["unknown"]])
def test_mascot_rejects_invalid_options(args):
    result = CliRunner().invoke(cli.app, ["mascot", *args])
    assert result.exit_code == 2
    assert "Error" in result.stderr


def test_help_documents_mascot():
    result = CliRunner().invoke(cli.app, ["--help"])
    assert result.exit_code == 0
    assert "paperhound mascot --animate" in result.stdout


@pytest.fixture
def motion(monkeypatch):
    from paperhound import mascot

    for name in ("PAPERHOUND_NO_ANIMATION", "NO_COLOR", "CI"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("TERM", "xterm-256color")
    sleep = MagicMock()
    live = MagicMock()
    monkeypatch.setattr(mascot, "sleep", sleep)
    monkeypatch.setattr(mascot, "Live", live)
    return mascot, sleep, live


def test_animation_is_bounded_and_finishes_with_the_paper(motion):
    mascot, sleep, live = motion
    output = StringIO()
    console = Console(file=output, force_terminal=True, color_system=None, width=80)
    mascot.show_mascot(console, animate=True)
    updates = live.return_value.__enter__.return_value.update.call_args_list
    assert len(updates) > 1
    assert len({call.args[0].plain for call in updates}) > 1
    assert 0 < sum(call.args[0] for call in sleep.call_args_list) <= 3
    assert "[===]" in output.getvalue()
    live.return_value.__exit__.assert_called_once()


@pytest.mark.parametrize("env", ["PAPERHOUND_NO_ANIMATION", "NO_COLOR", "CI", "TERM"])
def test_motion_preferences_skip_live_display(motion, monkeypatch, env):
    mascot, sleep, live = motion
    monkeypatch.setenv(env, "dumb" if env == "TERM" else "1")
    console = Console(file=StringIO(), force_terminal=True, color_system=None)
    mascot.show_mascot(console, animate=True)
    live.assert_not_called()
    sleep.assert_not_called()


def test_no_animation_by_default_even_in_a_terminal(motion):
    mascot, sleep, live = motion
    mascot.show_mascot(Console(file=StringIO(), force_terminal=True))
    live.assert_not_called()
    sleep.assert_not_called()


def test_interruption_closes_the_live_display(motion):
    mascot, sleep, live = motion
    sleep.side_effect = KeyboardInterrupt
    with pytest.raises(KeyboardInterrupt):
        mascot.show_mascot(Console(file=StringIO(), force_terminal=True), animate=True)
    live.return_value.__exit__.assert_called_once()


def test_frames_use_portable_ascii_and_fit_a_small_terminal(motion):
    mascot, _, _ = motion
    assert len(set(mascot.FRAMES)) > 1
    for frame in mascot.FRAMES:
        assert frame.isascii()
        assert max(map(len, frame.splitlines())) <= 40
    assert len({len(frame.splitlines()) for frame in mascot.FRAMES}) == 1


def test_narrow_terminal_uses_static_output(motion):
    mascot, sleep, live = motion
    mascot.show_mascot(Console(file=StringIO(), force_terminal=True, width=20), animate=True)
    live.assert_not_called()
    sleep.assert_not_called()
