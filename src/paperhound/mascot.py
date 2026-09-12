"""A little paper-fetching hound, rendered with portable ASCII and Rich."""

from __future__ import annotations

import os
from time import sleep

from rich.console import Console
from rich.live import Live
from rich.text import Text

# Equal-height poses keep the terminal still while the nose and tail move.
FRAMES = (
    r"""       __
   ___/ o\__       sniff...
  /   \_/ __>  .       _____
 / /|    /            | === |
   _/\__/\_           |_____|
""",
    r"""       __
   ___/ o\__       sniff...
  /   \_/ __>   . .    _____
  \ |    /            | === |
   _/\__/\_           |_____|
""",
    r"""           __
       ___/ o\__   found it.
      /   \_/ __>      _____
     / /|    /        | === |
       _/\__/\_       |_____|
""",
    r"""           __
       ___/ o\__   good paper.
      /   \_/ __>[===]
      \ |    /
       _/\__/\_
""",
)


def _can_animate(console: Console) -> bool:
    return (
        console.is_terminal
        and not console.is_dumb_terminal
        and console.width >= 40
        and console.height >= 9
        and os.environ.get("TERM") != "dumb"
        and not any(os.environ.get(key) for key in ("PAPERHOUND_NO_ANIMATION", "NO_COLOR", "CI"))
    )


def show_mascot(console: Console, *, animate: bool = False) -> None:
    """Print the hound; optionally play a two-second fetch in a capable TTY.

    Redirected output is always a single static pose. Live owns cursor
    restoration, including when the caller interrupts with Ctrl-C.
    """
    if animate and _can_animate(console):
        with Live(console=console, auto_refresh=False, transient=True) as live:
            for index in (0, 1, 0, 1, 2, 3, 3, 3):
                live.update(Text(FRAMES[index], style="yellow"), refresh=True)
                sleep(0.25)
    console.print(Text(FRAMES[-1], style="yellow"))
    console.print(Text("Paperhound", style="bold"))
    console.print(Text("Sniff. Fetch. Read."))
