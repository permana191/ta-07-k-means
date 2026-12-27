import os
import json
import math
from flask import Flask, render_template, jsonify, request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "templates"),
    static_folder=os.path.join(BASE_DIR, "static"),
)

with open(os.path.join(BASE_DIR, "model", "kmeans_artifacts.json"), "r", encoding="utf-8") as f:
    ARTIFACTS = json.load(f)


def standardize_vector(raw_vals):
    means = ARTIFACTS["scaler"]["mean"]
    scales = ARTIFACTS["scaler"]["scale"]
    return [(val - m) / s for val, m, s in zip(raw_vals, means, scales)]


def euclidean_distance(v1, v2):
    return math.sqrt(sum((a - b) ** 2 for a, b in zip(v1, v2)))


@app.route("/")
def index():
    return render_template("index.html", artifacts=ARTIFACTS)


@app.route("/api/artifacts")
def get_artifacts():
    return jsonify(ARTIFACTS)


@app.route("/api/predict", methods=["POST"])
def predict_cluster():
    data = request.get_json(force=True)
    feature_cols = ARTIFACTS["dataset_info"]["feature_cols"]
    try:
        raw_vals = [float(data.get(col, 0.0)) for col in feature_cols]
    except (TypeError, ValueError):
        return jsonify({"error": "Invalid numeric feature input"}), 400

    scaled_vec = standardize_vector(raw_vals)
    centroids = ARTIFACTS["centroids_scaled"]

    distances = []
    for cid, centroid in enumerate(centroids):
        dist = euclidean_distance(scaled_vec, centroid)
        distances.append({
            "cluster_id": cid,
            "cluster_name": ARTIFACTS["clusters"][str(cid)]["name"],
            "badge": ARTIFACTS["clusters"][str(cid)]["badge"],
            "color": ARTIFACTS["clusters"][str(cid)]["color"],
            "distance": round(dist, 4)
        })

    distances_sorted = sorted(distances, key=lambda x: x["distance"])
    best = distances_sorted[0]
    best_cluster = ARTIFACTS["clusters"][str(best["cluster_id"])]

    # Softmax-like affinity score inversely proportional to Euclidean distance
    inv_weights = [1.0 / (d["distance"] + 1e-6) for d in distances]
    total_w = sum(inv_weights)
    for idx, d in enumerate(distances):
        d["affinity_pct"] = round((inv_weights[idx] / total_w) * 100, 1)

    return jsonify({
        "assigned_cluster": best["cluster_id"],
        "cluster_name": best_cluster["name"],
        "badge": best_cluster["badge"],
        "color": best_cluster["color"],
        "desc": best_cluster["desc"],
        "strategy": best_cluster["strategy"],
        "distances": sorted(distances, key=lambda x: x["cluster_id"]),
        "standardized_features": dict(zip(feature_cols, [round(x, 3) for x in scaled_vec]))
    })


if __name__ == "__main__":
    app.run(debug=True, host="0.0.0.0", port=5000)
