"""``paperhound mascot`` — meet the paper-fetching hound, entirely offline."""

import typer

from paperhound import cli
from paperhound.mascot import show_mascot


@cli.app.command()
def mascot(
    animate: bool = typer.Option(
        False,
        "--animate",
        help=(
            "Play a two-second fetch in an interactive terminal. Pipes, CI, NO_COLOR, "
            "PAPERHOUND_NO_ANIMATION=1 and small/dumb terminals use a static pose."
        ),
    ),
) -> None:
    """Meet the Paperhound mascot. No network requests."""
    show_mascot(cli.console, animate=animate)
