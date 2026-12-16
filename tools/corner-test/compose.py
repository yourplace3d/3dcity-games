# Put the two phone pictures together as you see them from your seat: the standing phone above, the lying one below.
import sys
from PIL import Image
a, b, out = sys.argv[1], sys.argv[2], sys.argv[3]
A = Image.open(a).rotate(90, expand=True)   # the page's top lies to your left: turn it back
B = Image.open(b).rotate(90, expand=True)
gap = 6
W = max(A.width, B.width)
im = Image.new('RGB', (W, A.height + B.height + gap), (20, 24, 23))
im.paste(B, ((W - B.width)//2, 0)); im.paste(A, ((W - A.width)//2, B.height + gap))
im.save(out)
