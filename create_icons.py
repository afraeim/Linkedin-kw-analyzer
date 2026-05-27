#!/usr/bin/env python
from PIL import Image, ImageDraw

sizes = [16, 48, 128]

for size in sizes:
    # Create image with gradient background
    img = Image.new('RGBA', (size, size), (102, 126, 234, 255))
    draw = ImageDraw.Draw(img)
    
    # Draw white circle (magnifying glass lens)
    margin = int(size * 0.15)
    circle_end = size - margin
    draw.ellipse(
        [margin, margin, circle_end, circle_end],
        outline='white',
        width=max(1, int(size * 0.08))
    )
    
    # Draw white handle line
    handle_start = int(size * 0.65)
    handle_offset = int(size * 0.05)
    draw.line(
        [
            (handle_start, handle_start),
            (size - handle_offset, size - handle_offset)
        ],
        fill='white',
        width=max(1, int(size * 0.08))
    )
    
    # Save the image
    filename = f'icons/icon-{size}x{size}.png'
    img.save(filename)
    print(f'Created: {filename}')

print('\nAll icons created successfully!')
