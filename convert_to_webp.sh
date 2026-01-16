#!/bin/bash

# Define the quality levels you want to test
# 100 = Lossless, others are lossy with varying compression
QUALITIES=(75)

for q in "${QUALITIES[@]}"; do
    # Create a specific directory for this quality level
    target_dir="webp_q$q"
    mkdir -p "$target_dir"

    for f in transparent/*.png; do
        filename_only="${f##*/}"
        output_file="$target_dir/${filename_only%.png}.webp"

        if [ "$q" -eq 100 ]; then
            # Use true lossless mode for 100
            cwebp -lossless "$f" -o "$output_file"
        else
            # Use lossy mode with the specified quality and high compression effort (-m 6)
            cwebp -q "$q" -m 6 "$f" -o "$output_file"
        fi
    done
    
    echo "✅ Finished generating webp_q$q"
done
