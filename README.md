<div align="center">

# COVID-19 CT Scan Classifier

**A MobileNetV3-Large classifier that runs entirely in your browser.**  
Drop in one axial chest CT slice and it says **Normal**, **COVID-19 positive** or **Non-informative** — then shows how sure it was.

[![Live demo](https://img.shields.io/badge/Live_demo-covid--19--ct--classifier.vercel.app-0b7285?style=for-the-badge&logo=vercel&logoColor=white)](https://covid-19-ct-classifier.vercel.app)

[![Test accuracy](https://img.shields.io/badge/test_accuracy-99.76%25-0f766e?style=flat-square)](https://covid-19-ct-classifier.vercel.app/results)
[![Held-out slices](https://img.shields.io/badge/held--out_slices-2%2C956-0f766e?style=flat-square)](https://covid-19-ct-classifier.vercel.app/results)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![ONNX Runtime Web](https://img.shields.io/badge/ONNX_Runtime_Web-1.31-005ced?style=flat-square)](https://onnxruntime.ai)
[![PyTorch](https://img.shields.io/badge/PyTorch-MobileNetV3--Large-ee4c2c?style=flat-square&logo=pytorch&logoColor=white)](https://pytorch.org)

[**Try the live demo**](https://covid-19-ct-classifier.vercel.app) · [Results](https://covid-19-ct-classifier.vercel.app/results) · [How it works](https://covid-19-ct-classifier.vercel.app/how-it-works) · [Limitations](https://covid-19-ct-classifier.vercel.app/limitations) · [Credits](https://covid-19-ct-classifier.vercel.app/credits)

</div>

![Example CT slices from each class: Normal, COVID-19 positive and Non-informative](docs/ct-examples.png)

> [!WARNING]
> **This is an educational project, not a medical device.** The predictions are not a diagnosis and must not be used to make decisions about anyone's health. The full list of caveats lives on the [limitations page](https://covid-19-ct-classifier.vercel.app/limitations).

---

## At a glance

| Test accuracy | Held-out test slices | Trainable parameters | Model file | Training run |
| :---: | :---: | :---: | :---: | :---: |
| **99.76%** | **2,956** | **4.2M** | **16.8 MB** ONNX | **25 epochs** in 41 min |

- **Live website:** [covid-19-ct-classifier.vercel.app](https://covid-19-ct-classifier.vercel.app)
- **Model:** [MobileNetV3-Large](https://arxiv.org/abs/1905.02244), pretrained on ImageNet, fine-tuned end to end on chest CT slices
- **Inference:** [ONNX Runtime Web](https://onnxruntime.ai) (WebAssembly) — the model downloads once and runs inside the page, so no image ever leaves the browser
- **No backend:** static Next.js routes, zero API keys, zero environment variables

---

## Screenshots

**Demo — upload or pick a slice, get a class and probabilities**

![Live demo: a COVID-19 positive test slice classified at 100.0% probability in the browser](docs/screenshots/demo.png)

**Results — the numbers, the dataset and the ONNX verification**

![Results page with accuracy by split, dataset summary and the PyTorch-versus-browser verification table](docs/screenshots/results.png)

**How it works — the model, preprocessing and training settings**

![How it works page: model pipeline, preprocessing steps and training settings](docs/screenshots/how-it-works.png)

<details>
<summary>Dark mode preview</summary>

![Demo page in dark mode, showing a Non-informative test slice classified at 94.8% probability](docs/screenshots/demo-dark.png)

</details>

---

## Results

### Accuracy by split

| Split | Slices | Accuracy | Loss | Mistakes |
| :-- | --: | --: | --: | --: |
| Train | 13,778 | 98.70% | 0.0316 | — |
| Validation | 2,951 | 99.25% | 0.0216 | 22 |
| **Test** | **2,956** | **99.76%** | **0.0070** | **7** |

The test slices were never used during training or for any decision about the model, so the test row is the fairest of the three. Train accuracy is measured with random crops and flips still switched on, which makes it harder than the clean centre crops used for validation and test — that is why it looks lower.

![Validation accuracy and loss across 25 epochs](public/images/training-curves.png)

Validation accuracy passes 99% after five epochs and then moves between 98.8% and 99.5% for the rest of training, so most of the learning happens early.

The browser model reproduces the original notebook training run closely:

| | Original run (RTX 2060, CUDA) | This version (M5 Pro, MPS) |
| :-- | --: | --: |
| Train accuracy | 98.58% | 98.70% |
| Validation accuracy | 99.42% | 99.25% |
| Test accuracy | 99.53% | **99.76%** |
| Training time, 25 epochs | not recorded | 41 min |

### Example predictions

One held-out test slice per class, with the model's predicted probabilities:

![Prediction panels for one test slice per class](docs/example-predictions.png)

### Verification: ONNX export vs the PyTorch notebook

The notebook trains and evaluates in PyTorch; this site ships the same weights as `public/model.onnx`. To check that nothing was lost in between, the export was compared with the original checkpoint and with the numbers the notebook reports.

- **Exported model vs checkpoint.** Logits from `model.onnx` and from the PyTorch checkpoint never differed by more than **0.0002** on a random input, and by at most **0.00003** on nine test slices.
- **Test set reproduced.** Running `model.onnx` over the 2,956 test slices gives **99.76% accuracy and 0.0070 loss, with 7 mistakes** — the same figures the notebook prints. Validation matches too: **99.25% and 0.0216** on 2,951 slices.
- **Browser matches the notebook.** Nine test slices were uploaded to the demo and compared with the PyTorch checkpoint. All nine got the same predicted class, and the probabilities stayed within **0.2 percentage points** of the reference.

| Slice | True class | Notebook (PyTorch) | This app |
| :-- | :-- | :-- | :-- |
| `nCT998.jpg` | nCT | Normal 100.0% | Normal 100.0% |
| `pCT3824.jpg` | pCT | COVID-19 positive 100.0% | COVID-19 positive 100.0% |
| `NiCT3205.jpg` | NiCT | Non-informative 100.0% | Non-informative 100.0% |
| `nCT9008.jpg` | nCT | Normal 94.9% | Normal 95.0% |
| `pCT2189.jpg` | pCT | COVID-19 positive 92.4% | COVID-19 positive 92.4% |
| `NiCT4316.jpg` | NiCT | Non-informative 94.8% | Non-informative 94.8% |
| `nCT1781.jpg` | nCT | Non-informative 78.5% *(wrong)* | Non-informative 78.5% |
| `NiCT5458.jpg` | NiCT | Normal 92.7% *(wrong)* | Normal 92.8% |
| `pCT3260.jpg` | pCT | Non-informative 88.6% *(wrong)* | Non-informative 88.6% |

The last three rows are slices the model classifies incorrectly; the demo makes the same mistakes, with the same confidence. The small probability gaps in the browser come from image decoding: browsers and Pillow do not decode every JPEG pixel identically.

---

## Dataset

The 19,685 slices come from the Kaggle dataset [“CT Scans for COVID-19 Classification”](https://www.kaggle.com/datasets/azaemon/preprocessed-ct-scans-for-covid19), built from the [iCTCF](http://ictcf.biocuckoo.cn/) resource. Each class was shuffled with seed 42 and cut into about 70% training, 15% validation and 15% test slices — 13,778 / 2,951 / 2,956 slices.

| Code | Class | Meaning | Slices |
| :-- | :-- | :-- | --: |
| `nCT` | Normal | The lungs are visible and show no signs of COVID-19. | 9,979 |
| `pCT` | COVID-19 positive | The lungs show changes typical of COVID-19 pneumonia. | 4,001 |
| `NiCT` | Non-informative | The slice does not show enough of the lungs to judge. | 5,705 |
| | **Total** | All three classes | **19,685** |

The third class matters in practice. A CT scan contains many slices above and below the lungs, and a useful model has to recognise those instead of forcing them into “normal” or “positive”.

---

## Model details

### Architecture

![Model overview: MobileNetV3-Large backbone feeding a new classification head](public/images/mobilenetv3-architecture.png)

| Stage | Detail |
| :-- | :-- |
| Input | 224 × 224 × 3 RGB — one axial chest CT slice |
| Backbone | [MobileNetV3-Large](https://arxiv.org/abs/1905.02244), ImageNet-pretrained, fully fine-tuned |
| Features | 960-dimension vector after global pooling |
| Classification head | `Linear 960 → 1,280` → ReLU → `Dropout(0.2)` → `Linear 1,280 → 3` — trained from scratch |
| Output | 3 logits → softmax probabilities for `NiCT`, `nCT`, `pCT` |
| Trainable parameters | ~4.2M in total (the whole network is fine-tuned, not just the new head) |
| Shipped weights | `public/model.onnx` — 16,813,487 bytes, exported from `outputs/checkpoints/mobilenet_v3_large.pth` |

### Training

| Setting | Value |
| :-- | :-- |
| Loss | Negative log-likelihood on log-softmax outputs (equivalent to cross-entropy) |
| Optimizer | AdamW, learning rate `1e-4`, weight decay `1e-4` |
| Batch size | 16 |
| Epochs | 25 |
| Precision | float32 (mixed precision was slower than float32 on MPS for this model) |
| Augmentation | Random resized crops + horizontal flips (training only) |
| Split | ~70 / 15 / 15, seed 42 |
| Hardware | MacBook Pro M5 Pro, 48 GB, PyTorch MPS backend (~41 min) |

### Preprocessing

The demo prepares each slice exactly as the notebook prepares its validation and test images:

1. **Convert to RGB** — grayscale CT slices become three identical colour channels.
2. **Resize the shorter side to 256 px** — the longer side is scaled in proportion, so the image keeps its shape.
3. **Centre crop 224 × 224** — the window the network was trained on.
4. **Scale and normalise** — pixels go to 0–1, then subtract mean `[0.485, 0.456, 0.406]` and divide by std `[0.229, 0.224, 0.225]`.
5. **Run the model and apply softmax** — one NCHW float32 tensor of shape `1 × 3 × 224 × 224` goes in; three logits come out and are turned into probabilities.

In code that is `transforms.Resize(256)`, `transforms.CenterCrop(224)`, `transforms.ToTensor()` and `transforms.Normalize(...)`. The browser repeats the same steps with the Canvas API, including torchvision's round-half-to-even crop offset and Pillow's antialiased bilinear resize, which is what makes borderline slices line up with the notebook.

### ONNX model and in-browser inference

| | |
| :-- | :-- |
| Input tensor | `image` — float32, shape `1 × 3 × 224 × 224` (NCHW) |
| Output tensor | `logits` — float32, shape `1 × 3` |
| Class index order | `NiCT: 0`, `nCT: 1`, `pCT: 2` — also stored in `public/labels.json` |
| Runtime | ONNX Runtime Web 1.31.1, WebAssembly build, single CPU thread |
| Runtime files | Self-hosted under `public/ort/` — no cross-origin scripts |
| Where it runs | Entirely in the browser tab — the image is decoded on a canvas and never uploaded |

---

## Run it locally

Requires Node.js and pnpm.

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). There are no environment variables, API keys or services to configure.

```bash
pnpm build   # production build
pnpm start   # serve the production build
```

Try `public/examples/nCT998.jpg`, `public/examples/pCT3824.jpg` and `public/examples/NiCT3205.jpg`, or drop in any single axial chest CT slice as JPG or PNG.

---

## Project structure

```
.
├── app/
│   ├── page.tsx                  Demo page — upload a slice, see the prediction
│   ├── how-it-works/page.tsx     Model, preprocessing, training and browser runtime
│   ├── results/page.tsx          Accuracy by split, dataset, verification table
│   ├── limitations/page.tsx      What these numbers do not prove
│   └── credits/page.tsx          Sources and licences
├── components/
│   ├── demo/                     Drag-and-drop demo, canvas preprocessing, result readout
│   ├── site-header.tsx           Navigation + theme toggle
│   └── site-footer.tsx           Credits summary + medical disclaimer
├── lib/
│   ├── classifier.ts             ONNX Runtime Web session + softmax
│   ├── preprocess.ts             Canvas pipeline matching torchvision / Pillow
│   ├── examples.ts               Three bundled test slices
│   ├── classes.ts                Class codes, labels and counts
│   └── site.ts                   Site-wide copy and split results
├── public/
│   ├── model.onnx                Exported MobileNetV3-Large weights (16.8 MB)
│   ├── labels.json               Class index order
│   ├── ort/                      Self-hosted ONNX Runtime Web wasm + glue
│   ├── examples/                 Three held-out test slices used by the demo
│   └── images/                   Training curves, architecture figures, CT examples
├── docs/                         Images used in this README
├── next.config.mjs               Security headers (nosniff, HSTS, report-only CSP, …)
└── package.json
```

---

## Limitations

- **The split is per slice, not per patient.** The dataset contains many slices from each patient, and neighbouring slices look very similar. Slices from the same person can appear in both the training and the test set, so the test accuracy is likely higher than it would be on new patients.
- **Limited data sources.** All scans come from two hospitals in Wuhan. Images from other scanners, protocols or populations may look different, and the model has not been evaluated on them.
- **Single slices only.** The model judges one slice at a time. A clinical assessment considers the full scan together with symptoms and lab results.
- **Not a medical device.** Nothing here is a diagnosis.

---

## Credits and licences

- **Original model and training code:** [chrispathway/covid-ct-classifier](https://github.com/chrispathway/covid-ct-classifier) — PyTorch notebook, dataset split and trained checkpoint
- **Web app:** built by [Nityam Jain](https://github.com/N1tyamz) with [Next.js](https://nextjs.org) and [ONNX Runtime Web](https://onnxruntime.ai), released under the [MIT License](LICENSE)
- **Dataset:** [CT Scans for COVID-19 Classification](https://www.kaggle.com/datasets/azaemon/preprocessed-ct-scans-for-covid19) by Abu Zahid Bin Aziz, licensed under CC BY 4.0. The original images are from the [iCTCF](http://ictcf.biocuckoo.cn/) resource: Ning, W. et al., “iCTCF: an integrative resource of chest computed tomography images and clinical features of patients with COVID-19 pneumonia” (2020).
- **Architecture:** Howard, A. et al., “Searching for MobileNetV3”, ICCV 2019. Pretrained weights from [torchvision](https://pytorch.org/vision/stable/models/mobilenetv3.html).

<div align="center">

**[Open the live demo](https://covid-19-ct-classifier.vercel.app)** · [Source on GitHub](https://github.com/N1tyamz/covid-19-ct-classifier)

</div>
