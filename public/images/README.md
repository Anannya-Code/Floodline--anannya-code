# Local Project Image Assets (`public/images/`)

Place exported PNG layers from the Google Colab notebook (`flood_detection_unet.ipynb`) in this directory using the filenames configured in `public/data/scenes.json`:

For `India_79637`:
- `India_79637_sar.png` (Original Sentinel-1 SAR VV backscatter)
- `India_79637_true.png` (Sen1Floods11 ground-truth water mask)
- `India_79637_pred.png` (U-Net predicted water mask)
- `India_79637_flood.png` (New flood only after JRC permanent water removal)
- `India_79637_jrc.png` (Optional JRC permanent water mask)

For `Ghana_359826`:
- `Ghana_359826_sar.png`
- `Ghana_359826_true.png`
- `Ghana_359826_pred.png`
- `Ghana_359826_flood.png`
- `Ghana_359826_jrc.png`

If these files are not yet present in `public/images/`, the application displays a graceful unavailable state and also supports loading local PNG files directly in the Interactive Demo panel during presentation.
