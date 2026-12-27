let ARTIFACTS = null;
let elbowChart = null;
let pcaChart = null;
let snakeChart = null;
let radarChart = null;

Chart.defaults.color = '#94a3b8';
Chart.defaults.borderColor = 'rgba(148, 163, 184, 0.12)';
Chart.defaults.font.family = "'Plus Jakarta Sans', 'Inter', sans-serif";

document.addEventListener('DOMContentLoaded', async () => {
  setupNavigation();
  const res = await fetch('/api/artifacts');
  ARTIFACTS = await res.json();

  renderElbowChart();
  renderPcaChart();
  renderSnakeChart();
  renderRadarChart();
  setupSimulatorPresets();
  runLivePrediction();
});

function setupNavigation() {
  const buttons = document.querySelectorAll('.nav-item');
  const panels = document.querySelectorAll('.tab-panel');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      buttons.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${target}`).classList.add('active');
    });
  });
}

function renderElbowChart() {
  const ctx = document.getElementById('elbowChart').getContext('2d');
  const { k_values, wcss, silhouette } = ARTIFACTS.elbow;

  elbowChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: k_values.map(k => `K=${k}`),
      datasets: [
        {
          label: 'WCSS / Inertia (Turun Tajam hingga K=4)',
          data: wcss,
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.16)',
          borderWidth: 3,
          pointRadius: k_values.map(k => (k === 4 ? 7 : 4)),
          pointBackgroundColor: k_values.map(k => (k === 4 ? '#f43f5e' : '#8b5cf6')),
          tension: 0.32,
          fill: true,
          yAxisID: 'y'
        },
        {
          label: 'Silhouette Score',
          data: silhouette,
          borderColor: '#38bdf8',
          borderDash: [5, 5],
          borderWidth: 2.5,
          pointRadius: 4,
          pointBackgroundColor: '#38bdf8',
          tension: 0.28,
          yAxisID: 'y1'
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { position: 'top' },
        tooltip: {
          backgroundColor: '#0f172a',
          borderColor: 'rgba(139,92,246,0.4)',
          borderWidth: 1
        }
      },
      scales: {
        y: {
          type: 'linear',
          position: 'left',
          title: { display: true, text: 'WCSS (Inertia)' }
        },
        y1: {
          type: 'linear',
          position: 'right',
          grid: { drawOnChartArea: false },
          title: { display: true, text: 'Silhouette Score' }
        }
      }
    }
  });
}

function renderPcaChart() {
  const ctx = document.getElementById('pcaChart').getContext('2d');
  const points = ARTIFACTS.pca.points;
  const datasets = [];

  for (let cid = 0; cid < 4; cid++) {
    const cInfo = ARTIFACTS.clusters[String(cid)];
    const cPoints = points
      .filter(p => p.Cluster === cid)
      .map(p => ({
        x: p.PC1,
        y: p.PC2,
        track: `${p.track_name} — ${p.artists}`,
        genre: p.track_genre,
        tempo: p.tempo,
        energy: p.energy
      }));

    datasets.push({
      label: `C${cid}: ${cInfo.name}`,
      data: cPoints,
      backgroundColor: cInfo.color + 'cc',
      borderColor: cInfo.color,
      pointRadius: 4.5,
      pointHoverRadius: 7
    });
  }

  pcaChart = new Chart(ctx, {
    type: 'scatter',
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top' },
        tooltip: {
          backgroundColor: '#0f172a',
          callbacks: {
            label: (ctx) => {
              const raw = ctx.raw;
              return `${raw.track} [${raw.genre}] | PC1: ${raw.x}, PC2: ${raw.y} | Tempo: ${raw.tempo} BPM`;
            }
          }
        }
      },
      scales: {
        x: { title: { display: true, text: `Principal Component 1 (${ARTIFACTS.pca.explained_variance_pct[0]}% Variance)` } },
        y: { title: { display: true, text: `Principal Component 2 (${ARTIFACTS.pca.explained_variance_pct[1]}% Variance)` } }
      }
    }
  });
}

function renderSnakeChart() {
  const ctx = document.getElementById('snakeChart').getContext('2d');
  const features = ARTIFACTS.dataset_info.feature_cols;
  const datasets = [];

  for (let cid = 0; cid < 4; cid++) {
    const cInfo = ARTIFACTS.clusters[String(cid)];
    datasets.push({
      label: `C${cid}: ${cInfo.name}`,
      data: features.map(f => cInfo.normalized_means[f]),
      borderColor: cInfo.color,
      backgroundColor: cInfo.color + '22',
      borderWidth: 2.8,
      pointRadius: 4.5,
      tension: 0.25
    });
  }

  snakeChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: features.map(f => f.toUpperCase()),
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: {
        y: {
          min: 0,
          max: 1.05,
          title: { display: true, text: 'Normalized Feature Score (0 - 1)' }
        }
      }
    }
  });
}

function renderRadarChart() {
  const ctx = document.getElementById('radarChart').getContext('2d');
  const radarFeatures = ['danceability', 'energy', 'acousticness', 'instrumentalness', 'valence', 'liveness'];
  const datasets = [];

  for (let cid = 0; cid < 4; cid++) {
    const cInfo = ARTIFACTS.clusters[String(cid)];
    datasets.push({
      label: cInfo.name,
      data: radarFeatures.map(f => cInfo.means[f]),
      borderColor: cInfo.color,
      backgroundColor: cInfo.color + '26',
      borderWidth: 2,
      pointRadius: 3
    });
  }

  radarChart = new Chart(ctx, {
    type: 'radar',
    data: {
      labels: radarFeatures.map(f => f.charAt(0).toUpperCase() + f.slice(1)),
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          min: 0,
          max: 1,
          ticks: { backdropColor: 'transparent', stepSize: 0.25 },
          grid: { color: 'rgba(148, 163, 184, 0.15)' },
          angleLines: { color: 'rgba(148, 163, 184, 0.15)' }
        }
      }
    }
  });
}

function updateSliderDisplay(id) {
  const el = document.getElementById(`in_${id}`);
  document.getElementById(`val_${id}`).textContent = el.value;
}

function setupSimulatorPresets() {
  const presets = {
    club: { danceability: 0.82, energy: 0.89, loudness: -4.1, speechiness: 0.09, acousticness: 0.04, instrumentalness: 0.08, liveness: 0.26, valence: 0.65, tempo: 132 },
    focus: { danceability: 0.40, energy: 0.20, loudness: -17.2, speechiness: 0.03, acousticness: 0.86, instrumentalness: 0.88, liveness: 0.10, valence: 0.22, tempo: 82 },
    ballad: { danceability: 0.45, energy: 0.32, loudness: -11.5, speechiness: 0.04, acousticness: 0.78, instrumentalness: 0.05, liveness: 0.14, valence: 0.31, tempo: 90 },
    pop: { danceability: 0.76, energy: 0.68, loudness: -6.4, speechiness: 0.11, acousticness: 0.25, instrumentalness: 0.02, liveness: 0.17, valence: 0.84, tempo: 116 }
  };

  document.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = presets[btn.getAttribute('data-preset')];
      Object.entries(p).forEach(([k, v]) => {
        const input = document.getElementById(`in_${k}`);
        if (input) {
          input.value = v;
          updateSliderDisplay(k);
        }
      });
      runLivePrediction();
    });
  });
}

async function runLivePrediction() {
  const featureCols = ['danceability', 'energy', 'loudness', 'speechiness', 'acousticness', 'instrumentalness', 'liveness', 'valence', 'tempo'];
  const payload = {};
  featureCols.forEach(col => {
    payload[col] = parseFloat(document.getElementById(`in_${col}`).value);
  });

  const res = await fetch('/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const result = await res.json();

  const card = document.getElementById('simResultCard');
  card.style.borderColor = result.color;
  document.getElementById('resClusterBadge').textContent = `CLUSTER ${result.assigned_cluster} • ${result.badge}`;
  document.getElementById('resClusterBadge').style.color = result.color;
  document.getElementById('resClusterName').textContent = result.cluster_name;
  document.getElementById('resClusterDesc').textContent = result.desc;
  document.getElementById('resClusterStrategy').textContent = result.strategy;

  const distList = document.getElementById('resDistances');
  distList.innerHTML = result.distances.map(d => `
    <div style="margin-bottom:0.65rem;">
      <div style="display:flex; justify-content:space-between; font-size:0.8rem; margin-bottom:0.25rem;">
        <span style="font-weight:700; color:${d.color};">C${d.cluster_id}: ${d.cluster_name}</span>
        <span style="font-family:monospace; color:#cbd5e1;">Dist: ${d.distance} (${d.affinity_pct}% Affinity)</span>
      </div>
      <div style="height:7px; background:rgba(255,255,255,0.06); border-radius:999px; overflow:hidden;">
        <div style="width:${d.affinity_pct}%; height:100%; background:${d.color}; border-radius:999px;"></div>
      </div>
    </div>
  `).join('');
}
