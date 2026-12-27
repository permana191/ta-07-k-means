# SONICDNA — Implementasi K-Means Clustering untuk Segmentasi Audio DNA & Listener Vibe (TA-09)

**Identitas Mahasiswa:**
- **Nama:** Sigit Miraj Permana
- **NIM:** 301240037
- **Kelas:** Teknik Informatika 5B — Fakultas Teknologi Informasi, Universitas Bale Bandung (FTI UNIBBA)
- **Mata Kuliah:** Praktikum Pembelajaran Mesin (Modul 09: K-Means Clustering)
- **Dosen Pengampu:** Mohammad Bayu Anggara, S.Kom., M.Kom.

## 1. Deskripsi Studi Kasus (Anti-Mainstream Kaggle Dataset)
Alih-alih menggunakan dataset klasik seperti Mall Customers atau Iris, proyek ini mengangkat studi kasus industri streaming musik digital menggunakan **Spotify Tracks Audio Features Dataset** (`maharshipandya/-spotify-tracks-dataset`). Model mengelompokkan **1.200 trek musik** berdasarkan **9 parameter akustik multidimensi** (`danceability`, `energy`, `loudness`, `speechiness`, `acousticness`, `instrumentalness`, `liveness`, `valence`, dan `tempo`) menjadi **4 segmen persona pendengar & kurasi playlist**.

## 2. Struktur Direktori Proyek (Siap Deploy Vercel)
```text
TA09_KMeans_AudioDNA_301240037/
├── app.py                                      # Root Flask Application & REST API (/api/predict)
├── vercel.json                                 # Konfigurasi Serverless Routing Vercel
├── requirements.txt                            # Dependensi ringan (<15 MB) agar lolos limit Vercel
├── train_pipeline.py                           # Skrip training Scikit-Learn end-to-end
├── data/
│   └── spotify_audio_features.csv              # Dataset 1.200 trek audio Spotify
├── model/
│   └── kmeans_artifacts.json                   # Parameter StandardScaler, Centroid K=4, Elbow & PCA
├── notebook/
│   └── TA09_KMeans_AudioDNA_301240037.ipynb    # Jupyter Notebook lengkap dengan narasi Markdown
├── static/
│   ├── css/style.css                           # Aesthetic Obsidian Darkmode + Right Sidebar UI
│   ├── js/app.js                               # Chart.js Visualisasi & Real-Time Euclidean Simulator
│   └── images/                                 # Grafik resolusi tinggi untuk Laporan PDF
└── templates/
    └── index.html                              # Antarmuka Web Interaktif 5 Menu
```

## 3. Cara Menjalankan di Lokal & Deploy ke Vercel
### Menjalankan Lokal
```bash
pip install -r requirements.txt
python app.py
# Buka http://127.0.0.1:5000
```

### Deploy Instan ke Vercel
1. Push folder `TA09_KMeans_AudioDNA_301240037` ke repositori GitHub (`permana191`).
2. Masuk ke [Vercel Dashboard](https://vercel.com), klik **Add New Project**, lalu pilih repositori tersebut.
3. Klik **Deploy** (Vercel otomatis membaca `vercel.json` dan `app.py`).
