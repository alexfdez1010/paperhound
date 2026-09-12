# The Paperhound mascot

A loyal, curious basset hound with long ochre ears, a cream coat, an inky nose,
and a brick-red neckerchief. The paper in its mouth connects the character to
the job: sniff out research and bring back something worth reading.

## Assets

- `paperhound.png`: 960 × 877 transparent PNG, shared by the website and GitHub
  README. Preserve the alpha channel and aspect ratio when reusing it.
- `favicon.svg`: hand-drawn, simplified head mark for the browser and navigation.
- Terminal counterpart: `src/paperhound/mascot.py`, with portable ASCII poses.

The illustration was created with the built-in image generation tool. It was
downscaled with macOS `sips`; no background was added. Artwork is distributed
under the repository's MIT license. Do not introduce a different dog design for
new poses: keep the long ears, cream/ochre palette, red neckerchief, and ink lines.

## Motion

The website animates the original artwork with CSS: a gentle sniff and a short
fetch movement alongside the command walkthrough. It provides a pause control
and honors reduced motion. The CLI has a separate two-second ASCII fetch via
`paperhound mascot --animate`; it falls back to a still pose in pipes and CI.

## Generation prompt

```text
Use case: stylized-concept
Asset type: original open-source developer-tool mascot, transparent PNG for the Paperhound README and editorial website.
Primary request: Create an irresistible, professionally art-directed paper-hunting hound mascot. A small friendly basset hound with very long floppy warm-brown ears, a cream body, one warm-brown patch around the eye, large inky black nose, expressive attentive eyes, stubby legs and a raised curved tail. A small muted brick-red neckerchief is the identifying accent. The hound proudly carries a single cream academic paper in its mouth; the sheet has a small folded corner and only a few simple ink lines suggesting an article, no readable lettering.
Style/medium: sophisticated hand-drawn editorial illustration, clean bold dark espresso ink contours, flat warm colors, subtle fine print grain in the colored areas. A memorable timeless bookshop mascot, cute and clever but not infantile, not a 3D render. Strong silhouette readable at 64px.
Composition/framing: single full-body character only, standing in three-quarter view facing toward the left, all ears, paws, paper and tail visible. Centered with modest clear margins. No surrounding objects, no scenery, no decorative border or typography.
Color palette: cream paper, warm ochre brown, espresso-black ink, muted brick-red neckerchief; keep white areas opaque cream.
Scene/backdrop: genuinely transparent background, clean alpha around the silhouette. No floor, no cast shadow, no background texture, no white rectangle.
Constraints: original character, no existing famous dog resemblance, no logos, no text, no watermark. One character, one pose, no collage, no grid.
```
