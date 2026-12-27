"""
TA-09: Implementasi K-Means Clustering untuk Segmentasi Audio DNA Musik (Spotify Kaggle Dataset)
Author : Sigit Miraj Permana (NIM: 301240037)
Kelas  : Teknik Informatika 5B - FTI UNIBBA
Dosen  : Mohammad Bayu Anggara, S.Kom., M.Kom.
"""
import json
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

SEED = 301240037
df = pd.read_csv("data/spotify_audio_features.csv")

feature_cols = [
    "danceability", "energy", "loudness", "speechiness",
    "acousticness", "instrumentalness", "liveness", "valence", "tempo"
]

# 1. Data Cleaning (Drop non-numeric identifiers & impute missing values with median)
for col in feature_cols:
    df[col] = df[col].fillna(df[col].median())

# 2. Feature Scaling (StandardScaler - Z-Score Normalization)
scaler = StandardScaler()
X_scaled = scaler.fit_transform(df[feature_cols])

# 3. Elbow Method & Silhouette Score (K=1..10)
for k in range(1, 11):
    km = KMeans(n_clusters=k, init="k-means++", n_init=10, random_state=SEED)
    labels = km.fit_predict(X_scaled)
    sil = silhouette_score(X_scaled, labels) if k >= 2 else 0.0
    print(f"K={k:02d} | WCSS={km.inertia_:8.2f} | Silhouette={sil:.4f}")

# 4. Final K-Means Model (K=4) & PCA 2D
kmeans = KMeans(n_clusters=4, init="k-means++", n_init=10, random_state=SEED)
df["Cluster"] = kmeans.fit_predict(X_scaled)

pca = PCA(n_components=2, random_state=SEED)
coords = pca.fit_transform(X_scaled)
df["PC1"], df["PC2"] = coords[:, 0], coords[:, 1]
print("PCA Explained Variance Ratio:", pca.explained_variance_ratio_)
print(df.groupby("Cluster")[feature_cols].mean().round(3))
