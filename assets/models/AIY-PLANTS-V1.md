# Google AIY Plants V1

- Model: `plants-v1.tflite`, TensorFlow Lite classifier, 2,101 plant labels plus an unknown label.
- License: Apache License 2.0 (license metadata embedded in the model).
- Source: https://www.kaggle.com/models/google/aiy/tfLite/vision-classifier-plants-v1/3
- Model card: https://aiyprojects.withgoogle.com/models/
- Runtime: `react-native-fast-tflite` (MIT).

The full app uses this model. This repository includes its label list, but not
the `plants-v1.tflite` binary or the native inference adapter.

This is a supplemental on-device signal. The model was trained with iNaturalist imagery and its class coverage is not a guarantee of accuracy for common indoor cultivars or every region. PlantNet remains the primary result. Do not treat its scores as calibrated confidence.
