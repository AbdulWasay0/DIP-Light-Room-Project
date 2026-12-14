# PixelStudio | Digital Image Processing

## Offline demo on this Windows laptop

Open PowerShell in the folder containing this README and package.json. From the parent DIP directory run `cd .\photoeditor-main` first.

~~~powershell
npm run backend
~~~

Open [PixelStudio](http://127.0.0.1:8100). Flask serves both the compiled frontend and the Python API. This laptop already has the build and dependencies. The equivalent direct Python command is `.\.venv\Scripts\python.exe backend\main.py`. Keep the terminal open. Use Ctrl+C to stop it.

Photos stay in this local Python process. Browser tabs share the server's memory. Individual editing histories live in the tab. Export your edits before refreshing or stopping. No internet connection or cloud service is required after setup.

## Development

Run `npm run backend` in one terminal and `npm start` in another. Use [the React development server](http://127.0.0.1:3100) for live frontend changes. Its proxy forwards /api requests to Flask on 8100. Restart Flask after Python edits. Run `npm run build` after frontend edits to refresh the offline version. Run `npm test` for the Python tests.

## First install on another Windows machine

Tested with Python 3.14 and Node 24. Use an internet connection for installation.

~~~powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
npm run setup
npm run build
npm run backend
~~~

Flask serves HTTP. Pillow handles decoding, EXIF orientation, geometric transforms and encoding. NumPy handles arrays, tone tables and histogram bins. OpenCV implements neighborhood filters, morphology and edges. SciPy supplies the Roberts convolution. See [requirements](backend/requirements.txt) for versions. React 16 and React DOM render the controls. The existing Create React App 3 compiler uses the legacy OpenSSL flag on Node 24. npm installs the locked frontend packages using [frontend/package.json](frontend/package.json) and its lock file. Neither Yarn nor a database is required.

## Follow one edit during a viva

1. Drag Contrast in [LightPanel](frontend/src/pages/light/LightPanel.js). React updates the selected image's settings.
2. [App.js](frontend/src/App.js) waits 50 ms after the latest change and aborts obsolete requests. [apiClient.js](frontend/src/utils/apiClient.js) sends settings and the image ID. The original is uploaded once.
3. [Flask](backend/main.py) calls [preview](backend/editing_history/preview.py) and the [pipeline](backend/pipeline.py). Geometry runs before the original histogram. The Light lookup table applies exposure, brightness, blacks, whites, shadows, highlights, contrast and gamma in that order.
4. [contrast.py](backend/light/contrast.py) scales distance from 127.5. Values above and below the midpoint move apart for positive contrast. The [tone table](backend/light/adjustments.py) clips to 0?255 before [gamma](backend/light/gamma.py). Computing 256 entries avoids repeating the equation at each pixel.
5. Per-channel curves, white balance, RGB gains, HSL, grading, grayscale and sepia follow. Detail precedes Effects. Advanced DIP runs last in the chosen stack order. Disabled operations are skipped.
6. [histogram.py](backend/light/histogram.py) counts the edited pixels. React displays the returned PNG and histogram bins. Compare uses the transformed original. Undo and redo select stored settings and replay the same pipeline.
7. Export reruns that pipeline without the preview size cap. JPEG is RGB. PNG and WebP can retain alpha. Spatial effects can look different at full resolution because their radii are measured in pixels.

## Frontend and Python tool map

The browser owns pointer coordinates, selection, controls, history navigation, zoom, SVG and canvas display. Python owns image pixels, tone interpolation, preset application, resize calculations, preview and export. The thumbnail, histogram and image data are generated locally.

| Editor page | React component | Python implementation |
|---|---|---|
| Photo Library | [LibraryPanel.js](frontend/src/pages/photo_library/LibraryPanel.js) | [export](backend/photo_library/export.py), [load](backend/photo_library/load.py), [management](backend/photo_library/management.py), [save](backend/photo_library/save.py), [upload](backend/photo_library/upload.py) |
| Light | [LightPanel.js](frontend/src/pages/light/LightPanel.js) | [adjustments](backend/light/adjustments.py), [blacks](backend/light/blacks.py), [brightness](backend/light/brightness.py), [contrast](backend/light/contrast.py), [exposure](backend/light/exposure.py), [gamma](backend/light/gamma.py), [highlights](backend/light/highlights.py), [histogram](backend/light/histogram.py), [shadows](backend/light/shadows.py), [tone_curve](backend/light/tone_curve.py), [whites](backend/light/whites.py) |
| Color | [ColorPanel.js](frontend/src/pages/color/ColorPanel.js) | [adjustments](backend/color/adjustments.py), [color_grading](backend/color/color_grading.py), [conversions](backend/color/conversions.py), [grayscale](backend/color/grayscale.py), [hsl_mixer](backend/color/hsl_mixer.py), [hue](backend/color/hue.py), [rgb_channel_mixer](backend/color/rgb_channel_mixer.py), [saturation](backend/color/saturation.py), [sepia](backend/color/sepia.py), [vibrance](backend/color/vibrance.py), [white_balance](backend/color/white_balance.py) |
| Effects | [EffectsPanel.js](frontend/src/pages/effects/EffectsPanel.js) | [clarity](backend/effects/clarity.py), [dehaze](backend/effects/dehaze.py), [fade](backend/effects/fade.py), [finishing](backend/effects/finishing.py), [gaussian_blur](backend/effects/gaussian_blur.py), [grain](backend/effects/grain.py), [invert](backend/effects/invert.py), [lens_blur](backend/effects/lens_blur.py), [local_contrast](backend/effects/local_contrast.py), [sharpening](backend/effects/sharpening.py), [texture](backend/effects/texture.py), [vignette](backend/effects/vignette.py) |
| Detail Enhancement | [DetailPanel.js](frontend/src/pages/detail/DetailPanel.js) | [bilateral_filter](backend/detail/bilateral_filter.py), [chroma_noise](backend/detail/chroma_noise.py), [gaussian_filter](backend/detail/gaussian_filter.py), [luminance_noise](backend/detail/luminance_noise.py), [median_filter](backend/detail/median_filter.py), [noise_reduction](backend/detail/noise_reduction.py), [sharpening](backend/detail/sharpening.py), [unsharp_mask](backend/detail/unsharp_mask.py) |
| Crop & Transform | [CropPanel.js](frontend/src/pages/crop_transform/CropPanel.js) | [crop](backend/crop_transform/crop.py), [dimensions](backend/crop_transform/dimensions.py), [flip](backend/crop_transform/flip.py), [geometry](backend/crop_transform/geometry.py), [resize](backend/crop_transform/resize.py), [rotation](backend/crop_transform/rotation.py), [straighten](backend/crop_transform/straighten.py) |
| Advanced DIP | [AdvancedDipPanel.js](frontend/src/pages/advanced_dip/AdvancedDipPanel.js) | [catalog](backend/advanced_dip/catalog.json), [operations](backend/advanced_dip/operations.py), [otsu](backend/advanced_dip/otsu.py), [shared](backend/advanced_dip/shared.py) |
| Presets | [PresetsPanel.js](frontend/src/pages/presets/PresetsPanel.js) | [apply](backend/presets/apply.py), [configurations](backend/presets/configurations.json), [defaults](backend/presets/defaults.json) |
| Editing History | [HistoryPanel.js](frontend/src/pages/editing_history/HistoryPanel.js) | [preview](backend/editing_history/preview.py) |

[HistogramView](frontend/src/components/HistogramView.js) draws the counts on every page. [ToneCurveEditor](frontend/src/components/ToneCurveEditor.js) plots the Python table. [CropOverlay](frontend/src/components/CropOverlay.js) tracks drag handles. [ExportModal](frontend/src/components/ExportModal.js) collects file options. Shared pixel rounding is in [pixels.py](backend/pixels.py).

### Advanced DIP

| Category | Tool | Python file |
|---|---|---|
| Intensity Transformations | Image Negative | [negative.py](backend/advanced_dip/negative.py) |
| Intensity Transformations | Logarithmic Transformation | [logarithmic.py](backend/advanced_dip/logarithmic.py) |
| Intensity Transformations | Gamma (Power-Law) Transformation | [gamma.py](backend/advanced_dip/gamma.py) |
| Intensity Transformations | Binary Thresholding | [threshold.py](backend/advanced_dip/threshold.py) |
| Intensity Transformations | Contrast Stretching | [contrast_stretch.py](backend/advanced_dip/contrast_stretch.py) |
| Intensity Transformations | Grayscale Conversion | [grayscale.py](backend/advanced_dip/grayscale.py) |
| Histogram Processing | Histogram Equalization | [histogram_equalization.py](backend/advanced_dip/histogram_equalization.py) |
| Histogram Processing | CLAHE (Contrast Limited Adaptive HE) | [clahe.py](backend/advanced_dip/clahe.py) |
| Spatial Filtering | Mean (Box) Filter | [mean_filter.py](backend/advanced_dip/mean_filter.py) |
| Spatial Filtering | Gaussian Filter | [gaussian_filter.py](backend/advanced_dip/gaussian_filter.py) |
| Spatial Filtering | Median Filter | [median_filter.py](backend/advanced_dip/median_filter.py) |
| Spatial Filtering | Bilateral Filter | [bilateral_filter.py](backend/advanced_dip/bilateral_filter.py) |
| Spatial Filtering | Minimum Filter | [min_filter.py](backend/advanced_dip/min_filter.py) |
| Spatial Filtering | Maximum Filter | [max_filter.py](backend/advanced_dip/max_filter.py) |
| Spatial Filtering | Laplacian Sharpening Filter | [laplacian_sharpening.py](backend/advanced_dip/laplacian_sharpening.py) |
| Spatial Filtering | Unsharp Masking | [unsharp_mask.py](backend/advanced_dip/unsharp_mask.py) |
| Edge Detection | Sobel Edge Detection | [sobel.py](backend/advanced_dip/sobel.py) |
| Edge Detection | Prewitt Edge Detection | [prewitt.py](backend/advanced_dip/prewitt.py) |
| Edge Detection | Roberts Cross Edge Detection | [roberts.py](backend/advanced_dip/roberts.py) |
| Edge Detection | Laplacian Edge Detection | [laplacian_edge.py](backend/advanced_dip/laplacian_edge.py) |
| Edge Detection | Canny Edge Detection | [canny.py](backend/advanced_dip/canny.py) |
| Morphological Operations | Erosion | [erosion.py](backend/advanced_dip/erosion.py) |
| Morphological Operations | Dilation | [dilation.py](backend/advanced_dip/dilation.py) |
| Morphological Operations | Opening (Erosion → Dilation) | [opening.py](backend/advanced_dip/opening.py) |
| Morphological Operations | Closing (Dilation → Erosion) | [closing.py](backend/advanced_dip/closing.py) |
| Morphological Operations | Morphological Gradient | [morphological_gradient.py](backend/advanced_dip/morphological_gradient.py) |
| Noise Simulation | Gaussian Noise | [noise_gaussian.py](backend/advanced_dip/noise_gaussian.py) |
| Noise Simulation | Salt-and-Pepper (Impulse) Noise | [noise_salt_pepper.py](backend/advanced_dip/noise_salt_pepper.py) |
| Noise Simulation | Speckle (Multiplicative) Noise | [noise_speckle.py](backend/advanced_dip/noise_speckle.py) |
| Noise Simulation | Uniform Noise | [noise_uniform.py](backend/advanced_dip/noise_uniform.py) |
| Noise Simulation | Poisson (Shot) Noise Approximation | [noise_poisson.py](backend/advanced_dip/noise_poisson.py) |

### Presets

Vivid Landscape, Moody Cinema, Classic B&W, Warm Vintage, High-Key Portrait, Crisp Detail, Cool Matte, Golden Hour. Each configuration starts from a fresh copy of defaults. Python prepares complete settings for the browser, which selects a snapshot on click.

## API

| Method and path | Result |
|---|---|
| GET /api/health | Server status and count of originals |
| GET /api/editor | Defaults, rendered preset settings and tool descriptions |
| POST /api/curve | 256 interpolated tone levels |
| POST /api/geometry | Dimensions, aspect crop or locked resize patch |
| POST /api/images/upload | Multipart file field named file, returns ID and thumbnail |
| POST /api/images/{id}/process | Settings to preview, histogram and optional comparison |
| POST /api/images/{id}/export | Encoded image with width and height headers |
| DELETE /api/images/{id} | Remove one original |
| DELETE /api/images | Clear the local library |

## Complete source tree

Generated directories are .venv, frontend/node_modules, frontend/build and Python bytecode caches.

~~~text
.vscode/
    settings.json
backend/
    advanced_dip/
        bilateral_filter.py
        canny.py
        catalog.json
        clahe.py
        closing.py
        contrast_stretch.py
        dilation.py
        erosion.py
        gamma.py
        gaussian_filter.py
        grayscale.py
        histogram_equalization.py
        laplacian_edge.py
        laplacian_sharpening.py
        logarithmic.py
        max_filter.py
        mean_filter.py
        median_filter.py
        min_filter.py
        morphological_gradient.py
        negative.py
        noise_gaussian.py
        noise_poisson.py
        noise_salt_pepper.py
        noise_speckle.py
        noise_uniform.py
        opening.py
        operations.py
        otsu.py
        prewitt.py
        roberts.py
        shared.py
        sobel.py
        threshold.py
        unsharp_mask.py
    color/
        adjustments.py
        color_grading.py
        conversions.py
        grayscale.py
        hsl_mixer.py
        hue.py
        rgb_channel_mixer.py
        saturation.py
        sepia.py
        vibrance.py
        white_balance.py
    crop_transform/
        crop.py
        dimensions.py
        flip.py
        geometry.py
        resize.py
        rotation.py
        straighten.py
    detail/
        bilateral_filter.py
        chroma_noise.py
        gaussian_filter.py
        luminance_noise.py
        median_filter.py
        noise_reduction.py
        sharpening.py
        unsharp_mask.py
    editing_history/
        preview.py
    effects/
        clarity.py
        dehaze.py
        fade.py
        finishing.py
        gaussian_blur.py
        grain.py
        invert.py
        lens_blur.py
        local_contrast.py
        sharpening.py
        texture.py
        vignette.py
    light/
        adjustments.py
        blacks.py
        brightness.py
        contrast.py
        exposure.py
        gamma.py
        highlights.py
        histogram.py
        shadows.py
        tone_curve.py
        whites.py
    photo_library/
        export.py
        load.py
        management.py
        save.py
        upload.py
    presets/
        apply.py
        configurations.json
        defaults.json
    tests/
        test_dip.py
    main.py
    pipeline.py
    pixels.py
    requirements.txt
frontend/
    public/
        favicon.ico
        index.html
        manifest.json
        robots.txt
    src/
        components/
            AdjustmentSlider.js
            CollapsibleSection.js
            ColorWheel.js
            CropOverlay.js
            ExportModal.js
            HistogramView.js
            Icons.js
            SettingsModal.js
            ToneCurveEditor.js
        pages/
            advanced_dip/
                AdvancedDipPanel.js
            color/
                ColorPanel.js
            crop_transform/
                CropPanel.js
            detail/
                DetailPanel.js
            editing_history/
                HistoryPanel.js
            effects/
                EffectsPanel.js
            light/
                LightPanel.js
            photo_library/
                LibraryPanel.js
            presets/
                PresetsPanel.js
        styles/
            theme.css
        types/
            editorDefaults.js
        utils/
            apiClient.js
            clamp.js
            imageLoader.js
            useTool.js
        App.js
        index.css
        index.js
        serviceWorker.js
    .env.development
    .npmrc
    package-lock.json
    package.json
.gitignore
README.md
package.json
~~~

The frontend was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).
