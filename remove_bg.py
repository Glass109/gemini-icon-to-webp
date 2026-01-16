import os
from rembg import remove
from PIL import Image

# Configuration
input_dir = "./raw"
output_dir = "./transparent"

# Ensure output exists
os.makedirs(output_dir, exist_ok=True)

print(f"Processing images from {input_dir}...")

# Iterate over files
files = [f for f in os.listdir(input_dir) if f.lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))]

if not files:
    print("No images found in ./raw!")
else:
    for filename in files:
        print(f"  -> Processing {filename}...", end=" ", flush=True)
        
        try:
            inp_path = os.path.join(input_dir, filename)
            # Force output to be PNG to support transparency
            out_filename = os.path.splitext(filename)[0] + ".png"
            out_path = os.path.join(output_dir, out_filename)

            with open(inp_path, 'rb') as i:
                with open(out_path, 'wb') as o:
                    input_image = i.read()
                    output_image = remove(input_image)
                    o.write(output_image)
            
            print("Done.")
            
        except Exception as e:
            print(f"\nFAILED on {filename}.")
            print(f"Error: {e}")
            # If it's a specific ONNX error, this will show it
            import traceback
            traceback.print_exc()
