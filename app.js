import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  getDoc,
  addDoc,
  doc,
  setDoc,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

let indicatorsChartInstance = null;
let statusChartInstance = null;
let improvementsStatusChartInstance = null;
let evidenceStatusChartInstance = null;
const mainIndicatorDonutInstances = {};
let domainsBarChartInstance;
const domainDonutInstances = {};
let teachingBarChartInstance;
const teachingDonutInstances = {};
let learningBarChartInstance;
const learningDonutInstances = {};
let studentGuidanceBarChartInstance;
const studentGuidanceDonutInstances = {};
let schoolActivitiesBarChartInstance;
const schoolActivitiesDonutInstances = {};
let continuousDevelopmentBarChartInstance;
const continuousDevelopmentDonutInstances = {};

const followUpIndicatorNames = [
  "(2-1-1-1)",
  "(3-2-1-6)",
  "(3-1-1-2)",
  "(3-1-1-1)",
  "(1-2-1-5)",
  "(1-3-1-2)",
  "(1-4-1-4)",
  "(2-1-1-3)",
  "(2-1-1-10)",
  "(2-1-1-7)",
  "(3-2-1-5)",
  "(3-1-1-3)",
  "(2-2-1-3)",
  "(2-2-1-1)"
];

const firebaseConfig = {
  apiKey: "AIzaSyDYERp-xF1YzDFUPf7-fRR3-umx-EEWU-c",
  authDomain: "muath-bin-alharith-school.firebaseapp.com",
  projectId: "muath-bin-alharith-school",
  storageBucket: "muath-bin-alharith-school.firebasestorage.app",
  messagingSenderId: "52709074951",
  appId: "1:52709074951:web:dcb714af8c4acbc651a2a2",
  measurementId: "G-4ZJQ79R8K9"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

function renderIndicatorsChart(labels, baseCurrentValues, bonusValues, targetValues) {
  const canvas = document.getElementById("indicatorsChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (indicatorsChartInstance) {
    indicatorsChartInstance.destroy();
  }

  const topHighlightPlugin = {
    id: "topHighlightPlugin",
    afterDatasetsDraw(chart) {
      const { ctx } = chart;

      chart.data.datasets.forEach((dataset, datasetIndex) => {
        const meta = chart.getDatasetMeta(datasetIndex);

        meta.data.forEach((bar) => {
          if (!bar) return;

          const props = bar.getProps(["x", "y", "base", "width"], true);
          const left = props.x - props.width / 2;
          const top = props.y;
          const height = props.base - props.y;

          if (height <= 0) return;

          const highlightHeight = Math.min(10, height * 0.18);

          ctx.save();
          ctx.beginPath();
          ctx.roundRect(left + 2, top + 2, props.width - 4, highlightHeight, 8);
          ctx.fillStyle = "rgba(255,255,255,0.22)";
          ctx.fill();
          ctx.restore();
        });
      });
    }
  };

  indicatorsChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "الأداء الأساسي",
          data: baseCurrentValues,
          stack: "current",
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            const label = chart.data.labels[context.dataIndex];
            const isFollowUp = followUpIndicatorNames.includes(label);

            if (!chartArea) {
              return isFollowUp ? "#c93c3c" : "#167867";
            }

            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);

            if (isFollowUp) {
              gradient.addColorStop(0, "#ef6b6b");
              gradient.addColorStop(0.45, "#d64545");
              gradient.addColorStop(1, "#a61e1e");
            } else {
              gradient.addColorStop(0, "#45a792");
              gradient.addColorStop(0.45, "#1f8b75");
              gradient.addColorStop(1, "#0f5c4d");
            }

            return gradient;
          },
          borderColor: (context) => {
            const chart = context.chart;
            const label = chart.data.labels[context.dataIndex];
            return followUpIndicatorNames.includes(label) ? "#8f1a1a" : "#0d5245";
          },
          borderWidth: 1,
          borderRadius: {
            topLeft: 0,
            topRight: 0,
            bottomLeft: 14,
            bottomRight: 14
          },
          borderSkipped: false,
          barPercentage: 0.48,
          categoryPercentage: 0.58
        },
        {
          label: "الزيادة من الشواهد والتحسينات",
          data: bonusValues,
          stack: "current",
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;

            if (!chartArea) return "#e0a400";

            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, "#f7d774");
            gradient.addColorStop(0.45, "#f2bd2f");
            gradient.addColorStop(1, "#d49307");
            return gradient;
          },
          borderColor: "#b7791f",
          borderWidth: 1,
          borderRadius: {
            topLeft: 14,
            topRight: 14,
            bottomLeft: 0,
            bottomRight: 0
          },
          borderSkipped: false,
          barPercentage: 0.48,
          categoryPercentage: 0.58
        },
        {
          label: "المستهدف",
          data: targetValues,
          stack: "target",
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return "#58b9a4";

            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, "#9ee4d6");
            gradient.addColorStop(0.45, "#6fcbb7");
            gradient.addColorStop(1, "#58b9a4");
            return gradient;
          },
          borderColor: "#4ba592",
          borderWidth: 1,
          borderRadius: 14,
          borderSkipped: false,
          barPercentage: 0.48,
          categoryPercentage: 0.58
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1200,
        easing: "easeOutQuart"
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: "rgba(18,38,33,0.92)",
          titleFont: {
            family: "Tahoma",
            size: 13
          },
          bodyFont: {
            family: "Tahoma",
            size: 13
          },
          padding: 12,
          cornerRadius: 12,
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.raw}%`;
            }
          }
        }
      },
      scales: {
        x: {
          stacked: false,
          ticks: {
            font: {
              family: "Tahoma",
              size: 12
            },
            color: "#27453c"
          },
          grid: {
            display: false,
            drawBorder: false
          },
          border: {
            display: false
          }
        },
        y: {
          stacked: true,
          beginAtZero: true,
          max: 100,
          ticks: {
            stepSize: 20,
            font: {
              family: "Tahoma",
              size: 12
            },
            color: "#557068",
            callback: function(value) {
              return value + "%";
            }
          },
          grid: {
            color: "rgba(16,42,67,0.08)",
            drawBorder: false
          },
          border: {
            display: false
          }
        }
      }
    },
    plugins: [topHighlightPlugin]
  });
}

function renderStatusChart(statusCounts) {
  const canvas = document.getElementById("statusChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (statusChartInstance) {
    statusChartInstance.destroy();
  }

  const total =
    statusCounts.warning +
    statusCounts.good +
    statusCounts.strong +
    statusCounts.done;

  const totalEl = document.getElementById("statusChartTotal");
  const warningEl = document.getElementById("warningCount");
  const goodEl = document.getElementById("goodCount");
  const strongEl = document.getElementById("strongCount");
  const doneEl = document.getElementById("doneCount");

  if (totalEl) totalEl.textContent = total;
  if (warningEl) warningEl.textContent = statusCounts.warning;
  if (goodEl) goodEl.textContent = statusCounts.good;
  if (strongEl) strongEl.textContent = statusCounts.strong;
  if (doneEl) doneEl.textContent = statusCounts.done;

  statusChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["يحتاج متابعة", "في المسار الصحيح", "متقدم", "مكتمل"],
      datasets: [
        {
          data: [
            statusCounts.warning,
            statusCounts.good,
            statusCounts.strong,
            statusCounts.done
          ],
          backgroundColor: [
            "rgba(246, 195, 36, 0.95)",
            "rgba(45, 155, 105, 0.92)",
            "rgba(63, 134, 245, 0.90)",
            "rgba(138, 99, 210, 0.92)"
          ],
          borderColor: "rgba(255,255,255,0.95)",
          borderWidth: 4,
          hoverOffset: 10,
          spacing: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "84%",
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          bodyFont: {
            family: "Tahoma",
            size: 13
          },
          titleFont: {
            family: "Tahoma",
            size: 13
          },
          callbacks: {
            label: function(context) {
              const value = context.raw || 0;
              const percent = total ? Math.round((value / total) * 100) : 0;
              return `${context.label}: ${value} (${percent}%)`;
            }
          }
        }
      }
    }
  });
}


function renderImprovementsStatusChart(statusCounts) {
  const canvas = document.getElementById("improvementsStatusChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (improvementsStatusChartInstance) {
    improvementsStatusChartInstance.destroy();
  }

  const total =
    statusCounts.notStarted +
    statusCounts.inProgress +
    statusCounts.partial +
    statusCounts.completed;

  const totalEl = document.getElementById("improvementsStatusTotal");
  const notStartedEl = document.getElementById("notStartedCount");
  const inProgressEl = document.getElementById("inProgressCount");
  const partialEl = document.getElementById("partialCount");
  const completedEl = document.getElementById("completedCount");

  if (totalEl) totalEl.textContent = total;
  if (notStartedEl) notStartedEl.textContent = statusCounts.notStarted;
  if (inProgressEl) inProgressEl.textContent = statusCounts.inProgress;
  if (partialEl) partialEl.textContent = statusCounts.partial;
  if (completedEl) completedEl.textContent = statusCounts.completed;

  improvementsStatusChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["لم يبدأ", "جارٍ التنفيذ", "مكتمل جزئيًا", "مكتمل"],
      datasets: [
        {
          data: [
            statusCounts.notStarted,
            statusCounts.inProgress,
            statusCounts.partial,
            statusCounts.completed
          ],
          backgroundColor: [
            "rgba(148, 163, 184, 0.95)",
            "rgba(45, 155, 105, 0.92)",
            "rgba(246, 195, 36, 0.95)",
            "rgba(138, 99, 210, 0.92)"
          ],
          borderColor: "rgba(255,255,255,0.95)",
          borderWidth: 4,
          hoverOffset: 10,
          spacing: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "84%",
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          bodyFont: {
            family: "Tahoma",
            size: 13
          },
          titleFont: {
            family: "Tahoma",
            size: 13
          },
          callbacks: {
            label: function(context) {
              const value = context.raw || 0;
              const percent = total ? Math.round((value / total) * 100) : 0;
              return `${context.label}: ${value} (${percent}%)`;
            }
          }
        }
      }
    }
  });
}

function renderEvidenceStatusChart(statusCounts) {
  const canvas = document.getElementById("evidenceStatusChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (evidenceStatusChartInstance) {
    evidenceStatusChartInstance.destroy();
  }

  const total =
    statusCounts.incomplete +
    statusCounts.complete +
    statusCounts.review;
    

  const totalEl = document.getElementById("evidenceStatusTotal");
  const incompleteEl = document.getElementById("evidenceIncompleteCount");
  const completeEl = document.getElementById("evidenceCompleteCount");
  const reviewEl = document.getElementById("evidenceReviewCount");
  

  if (totalEl) totalEl.textContent = total;
  if (incompleteEl) incompleteEl.textContent = statusCounts.incomplete;
  if (completeEl) completeEl.textContent = statusCounts.complete;
  if (reviewEl) reviewEl.textContent = statusCounts.review;
  

  evidenceStatusChartInstance = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["غير مكتمل", "مكتمل", "يحتاج مراجعة"],
      datasets: [
        {
          data: [
            statusCounts.incomplete,
            statusCounts.complete,
            statusCounts.review,
            statusCounts.linked
          ],
          backgroundColor: [
  "rgba(148, 163, 184, 0.95)",
  "rgba(45, 155, 105, 0.92)",
  "rgba(246, 195, 36, 0.95)"
],
          borderColor: "rgba(255,255,255,0.95)",
          borderWidth: 4,
          hoverOffset: 10,
          spacing: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "84%",
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          bodyFont: {
            family: "Tahoma",
            size: 13
          },
          titleFont: {
            family: "Tahoma",
            size: 13
          },
          callbacks: {
            label: function(context) {
              const value = context.raw || 0;
              const percent = total ? Math.round((value / total) * 100) : 0;
              return `${context.label}: ${value} (${percent}%)`;
            }
          }
        }
      }
    }
  });
}

async function loadEvidenceStatus() {
  const snapshot = await getDocs(collection(db, "excellence_evidence"));

  const statusCounts = {
    incomplete: 0,
    complete: 0,
    review: 0,
    linked: 0
  };

  snapshot.forEach((docItem) => {
    const data = docItem.data();

    const title = String(data.title || "").trim();
    const domain = String(data.domain || "").trim();
    const indicatorName = String(data.indicatorName || "").trim();
    const type = String(data.type || "").trim();
    const owner = String(data.owner || "").trim();
    const date = String(data.date || "").trim();
    const description = String(data.description || "").trim();
    const link = String(data.link || "").trim();

    const isComplete =
      title &&
      domain &&
      indicatorName &&
      type &&
      owner &&
      date &&
      description &&
      link;

    if (isComplete) {
      statusCounts.complete++;
    } else {
      statusCounts.incomplete++;
    }

    if (indicatorName) {
      statusCounts.linked++;
    }

    if (!description || !link) {
      statusCounts.review++;
    }
  });

  renderEvidenceStatusChart(statusCounts);
}

function renderDomainsBarChart(labels, values) {
  const canvas = document.getElementById("domainsBarChart");
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (domainsBarChartInstance) {
    domainsBarChartInstance.destroy();
  }

  const barColors = [
    ["#4f46e5", "#312e81"],
    ["#06b6d4", "#155e75"],
    ["#10b981", "#065f46"],
    ["#f59e0b", "#92400e"],
    ["#ef4444", "#991b1b"]
  ];

  const bar3dPlugin = {
    id: "bar3dPlugin",
    afterDatasetsDraw(chart) {
      const { ctx } = chart;
      const meta = chart.getDatasetMeta(0);

      meta.data.forEach((bar, index) => {
        const props = bar.getProps(["x", "y", "base", "width"], true);
        const left = props.x - props.width / 2;
        const right = props.x + props.width / 2;
        const top = props.y;
        const base = props.base;
        const depth = 8;

        ctx.save();

        ctx.beginPath();
        ctx.moveTo(right, top);
        ctx.lineTo(right + depth, top - depth);
        ctx.lineTo(right + depth, base - depth);
        ctx.lineTo(right, base);
        ctx.closePath();
        ctx.fillStyle = "rgba(0,0,0,0.10)";
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(left, top);
        ctx.lineTo(right, top);
        ctx.lineTo(right + depth, top - depth);
        ctx.lineTo(left + depth, top - depth);
        ctx.closePath();
        ctx.fillStyle = "rgba(255,255,255,0.20)";
        ctx.fill();

        ctx.restore();
      });
    }
  };

  domainsBarChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [
        {
          data: values,
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            const index = context.dataIndex || 0;
            const colors = barColors[index] || ["#0ea5e9", "#0369a1"];
            if (!chartArea) return colors[0];

            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, colors[0]);
            gradient.addColorStop(1, colors[1]);
            return gradient;
          },
          borderRadius: 14,
          borderSkipped: false,
          borderWidth: 0,
          barPercentage: 0.58,
          categoryPercentage: 0.7
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1400,
        easing: "easeOutQuart"
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          backgroundColor: "rgba(18,38,33,0.92)",
          titleFont: {
            family: "Tahoma",
            size: 13
          },
          bodyFont: {
            family: "Tahoma",
            size: 13
          },
          callbacks: {
            label: function(context) {
              return `نسبة التقدم: ${context.raw}%`;
            }
          }
        }
      },
      scales: {
        x: {
          ticks: {
            font: {
              family: "Tahoma",
              size: 12
            },
            color: "#27453c",
            maxRotation: 0,
            minRotation: 0
          },
          grid: {
            display: false,
            drawBorder: false
          },
          border: {
            display: false
          }
        },
        y: {
          beginAtZero: true,
          max: 100,
          ticks: {
            stepSize: 20,
            font: {
              family: "Tahoma",
              size: 12
            },
            color: "#557068",
            callback: function(value) {
              return value + "%";
            }
          },
          grid: {
            color: "rgba(16,42,67,0.08)",
            drawBorder: false
          },
          border: {
            display: false
          }
        }
      }
    },
    plugins: [bar3dPlugin]
  });
}

function renderSingleDomainDonut(canvasId, valueId, value, colorMain, colorDark) {
  const canvas = document.getElementById(canvasId);
  const valueEl = document.getElementById(valueId);
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (domainDonutInstances[canvasId]) {
    domainDonutInstances[canvasId].destroy();
  }

  if (valueEl) {
    valueEl.textContent = `${value}%`;
  }

  const gradient = ctx.createLinearGradient(0, 0, 220, 220);
  gradient.addColorStop(0, colorMain);
  gradient.addColorStop(1, colorDark);

  domainDonutInstances[canvasId] = new Chart(ctx, {
    type: "doughnut",
    data: {
      datasets: [
        {
          data: [value, 100 - value],
          backgroundColor: [
            gradient,
            "rgba(226,235,232,0.95)"
          ],
          borderWidth: 0,
          hoverOffset: 4,
          spacing: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      animation: {
        duration: 1400,
        easing: "easeOutQuart"
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const current = context.dataIndex === 0 ? value : 100 - value;
              return context.dataIndex === 0
                ? `نسبة التقدم: ${current}%`
                : `المتبقي: ${current}%`;
            }
          }
        }
      }
    }
  });
}

function renderDomainsDashboard(customDomainData = null) {
  const domainData = customDomainData || [
    { label: "التدريس", value: 78, canvasId: "teachingDonut", valueId: "teachingValue", colorMain: "#6366f1", colorDark: "#312e81" },
    { label: "نواتج التعلم", value: 72, canvasId: "learningOutcomesDonut", valueId: "learningOutcomesValue", colorMain: "#06b6d4", colorDark: "#155e75" },
    { label: "التوجيه الطلابي", value: 81, canvasId: "studentGuidanceDonut", valueId: "studentGuidanceValue", colorMain: "#10b981", colorDark: "#065f46" },
    { label: "الأنشطة المدرسية", value: 69, canvasId: "schoolActivitiesDonut", valueId: "schoolActivitiesValue", colorMain: "#f59e0b", colorDark: "#92400e" },
    { label: "التطوير المستمر", value: 85, canvasId: "continuousDevelopmentDonut", valueId: "continuousDevelopmentValue", colorMain: "#ef4444", colorDark: "#991b1b" }
  ];

  const labels = domainData.map(item => item.label);
  const values = domainData.map(item => item.value);

  renderDomainsBarChart(labels, values);

  domainData.forEach((item) => {
    renderSingleDomainDonut(
      item.canvasId,
      item.valueId,
      item.value,
      item.colorMain,
      item.colorDark
    );
  });

  const overallValue = Math.round(
    values.reduce((sum, value) => sum + value, 0) / values.length
  );

  renderSingleDomainDonut(
    "overallSchoolDonut",
    "overallSchoolValue",
    overallValue,
    "#8b5cf6",
    "#5b21b6"
  );
}

async function loadSettings() {
  const snapshot = await getDocs(collection(db, "excellence_settings"));

  snapshot.forEach((docItem) => {
    const data = docItem.data();

    const schoolName = data.schoolName || "-";
    const projectTitle = data.projectTitle || "-";
    const academicYear = data.academicYear || "-";
    const lastGeneralUpdate = data.lastGeneralUpdate || "-";

    const schoolNameEl = document.getElementById("schoolName");
    const schoolNameCardEl = document.getElementById("schoolNameCard");
    const projectTitleCardEl = document.getElementById("projectTitleCard");
    const academicYearCardEl = document.getElementById("academicYearCard");
    const academicYearSideEl = document.getElementById("academicYearSide");
    const lastUpdateCardEl = document.getElementById("lastUpdateCard");

    if (schoolNameEl) schoolNameEl.textContent = schoolName;
    if (schoolNameCardEl) schoolNameCardEl.textContent = schoolName;
    if (projectTitleCardEl) projectTitleCardEl.textContent = projectTitle;
    if (academicYearCardEl) academicYearCardEl.textContent = academicYear;
    if (academicYearSideEl) academicYearSideEl.textContent = academicYear;
    if (lastUpdateCardEl) lastUpdateCardEl.textContent = lastGeneralUpdate;
  });
}

async function loadIndicators() {
  const container = document.getElementById("indicatorsList");

  if (container) {
    container.innerHTML = "";
  }

  const snapshot = await getDocs(collection(db, "excellence_indicators"));
  let count = 0;
  let totalCurrent = 0;
  let totalTarget = 0;
  let needsFollowUp = 0;

  const evidenceSnapshot = await getDocs(collection(db, "excellence_evidence"));
  const improvementsSnapshot = await getDocs(collection(db, "excellence_improvements"));

  const evidenceCountMap = {};
  const improvementBonusMap = {};

  evidenceSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const key = normalizeIndicatorName(data.indicatorName);
    if (!key) return;
    evidenceCountMap[key] = (evidenceCountMap[key] || 0) + 1;
  });

  improvementsSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const key = normalizeIndicatorName(data.indicatorName);
    if (!key) return;

    const status = normalizeIndicatorName(data.status);
    let impact = 0;

    if (status === "مكتمل") {
      impact = 4;
    } else if (status === "مكتمل جزئيًا") {
      impact = 2;
    } else if (status === "جارٍ التنفيذ") {
      impact = 1;
    }

    improvementBonusMap[key] = (improvementBonusMap[key] || 0) + impact;
  });

  const chartLabels = [];
  const chartBaseCurrentValues = [];
  const chartBonusValues = [];
  const chartTargetValues = [];

  const statusCounts = {
    warning: 0,
    good: 0,
    strong: 0,
    done: 0
  };

  snapshot.forEach((docItem) => {
    const data = docItem.data();
    count++;

    const indicatorName = normalizeIndicatorName(data.name);

    // القيمة الأساسية الحالية للمؤشر قبل أي زيادة من الشواهد أو التحسينات
    const baseCurrent = Number(data.currentValue || 0);

    // القيمة المستهدفة التي تسعى الخطة للوصول إليها

    const targetValue = Number(data.targetValue || 0);

    // عدد الشواهد المرتبطة بهذا المؤشر

    const evidenceCount = evidenceCountMap[indicatorName] || 0;

    // أثر الشواهد على المؤشر:
    // كل شاهد يعطي 1 درجة زيادة
    // لكن الحد الأعلى لأثر الشواهد هو 3 درجات فقط

    const evidenceBonus = Math.min(evidenceCount * 1, 3);

    // أثر التحسينات على المؤشر:
   // تؤخذ القيمة المحسوبة مسبقًا من improvementBonusMap
  // لكن لا يُسمح أن يتجاوز الأثر الكلي للتحسينات 6 درجات

    const improvementBonus = Math.min(improvementBonusMap[indicatorName] || 0, 6);


    // مجموع الأثر الكلي الناتج من:
    // 1) الشواهد
    // 2) التحسينات
    // وهذا هو الجزء الذي يظهر عندك باللون الأصفر في الأعمدة
    
    const totalBonus = evidenceBonus + improvementBonus;

    // القيمة المعززة للمؤشر بعد إضافة أثر الشواهد والتحسينات
    // مع منع تجاوز 100%

    const boostedCurrent = Math.min(100, baseCurrent + totalBonus);

    // هذا السطر يدخل القيمة المعززة في حساب متوسط الأداء الحالي في البطاقات العلوية

    totalCurrent += boostedCurrent;

    // هذا السطر يدخل القيمة المستهدفة في حساب متوسط المستهدف

    totalTarget += targetValue;

   // إضافة رمز المؤشر إلى قائمة تسميات الرسم البياني
    
    chartLabels.push(data.name || "مؤشر");

  // إضافة الأداء الأساسي إلى الأعمدة الرئيسية
  // هذا هو الجزء السفلي من العمود

    chartBaseCurrentValues.push(baseCurrent);

  // إضافة مقدار الزيادة إلى الأعمدة الرئيسية
  // هذا هو الجزء الأصفر فوق الأداء الأساسي

    chartBonusValues.push(totalBonus);

  // إضافة المستهدف إلى العمود المقابل

    chartTargetValues.push(targetValue);

    const rawStatus = data.status || "";

    if (rawStatus.includes("يحتاج")) {
      needsFollowUp++;
      statusCounts.warning++;
    } else if (rawStatus.includes("المسار") || rawStatus.includes("صحيح")) {
      statusCounts.good++;
    } else if (rawStatus.includes("متقدم")) {
      statusCounts.strong++;
    } else if (rawStatus.includes("مكتمل")) {
      statusCounts.done++;
    }

    const item = document.createElement("div");
    item.className = "indicator-item";

    const progressValue = Number(data.progress || 0);
    const statusText = data.status || "-";

    let statusClass = "status-neutral";
    if (statusText.includes("يحتاج")) {
      statusClass = "status-warning";
    } else if (statusText.includes("المسار") || statusText.includes("صحيح")) {
      statusClass = "status-good";
    } else if (statusText.includes("متقدم")) {
      statusClass = "status-strong";
    } else if (statusText.includes("مكتمل")) {
      statusClass = "status-done";
    }

    item.innerHTML = `
      <div class="indicator-head">
        <div>
          <h4>${data.name || "-"}</h4>
          <span class="indicator-domain">${data.domain || "-"}</span>
        </div>
        <span class="status-badge ${statusClass}">${statusText}</span>
      </div>

      <div class="indicator-stats-row">
        <div class="indicator-stat-box">
          <span>خط الأساس</span>
          <strong>${data.baseline ?? "-"}</strong>
        </div>

        <div class="indicator-stat-box">
          <span>الحالي</span>
          <strong>${boostedCurrent}</strong>
        </div>

        <div class="indicator-stat-box">
          <span>المستهدف</span>
          <strong>${data.targetValue ?? "-"}</strong>
        </div>
      </div>

      <div class="progress-block">
        <div class="progress-top">
          <span>نسبة التقدم</span>
          <strong>${progressValue}%</strong>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width:${progressValue}%"></div>
        </div>
      </div>

      <div class="indicator-meta">
        <p><strong>آخر تحديث:</strong> ${data.lastUpdate || "-"}</p>
        <p><strong>ملاحظات:</strong> ${data.notes || "-"}</p>
      </div>
    `;

    if (container) {
      container.appendChild(item);
    }
  });

  const indicatorsCountEl = document.getElementById("indicatorsCount");
  const avgCurrentValueEl = document.getElementById("avgCurrentValue");
  const avgTargetValueEl = document.getElementById("avgTargetValue");
  const needsFollowUpCountEl = document.getElementById("needsFollowUpCount");

  const avgCurrent = count ? Math.round(totalCurrent / count) : 0;
  const avgTarget = count ? Math.round(totalTarget / count) : 0;

  let readinessText = "منخفض";
  if (avgCurrent >= 85) {
    readinessText = "مرتفع";
  } else if (avgCurrent >= 70) {
    readinessText = "جيد";
  } else if (avgCurrent >= 50) {
    readinessText = "متوسط";
  }

  const readinessLevelEl = document.getElementById("readinessLevel");
  if (readinessLevelEl) readinessLevelEl.textContent = readinessText;

  if (indicatorsCountEl) indicatorsCountEl.textContent = count;
  if (avgCurrentValueEl) avgCurrentValueEl.textContent = avgCurrent + "%";
  if (avgTargetValueEl) avgTargetValueEl.textContent = avgTarget + "%";
  if (needsFollowUpCountEl) needsFollowUpCountEl.textContent = needsFollowUp;

  renderIndicatorsChart(
    chartLabels,
    chartBaseCurrentValues,
    chartBonusValues,
    chartTargetValues
  );

  const donutsData = chartLabels.map((label, index) => ({
    label,
    baseCurrent: chartBaseCurrentValues[index] || 0,
    bonus: chartBonusValues[index] || 0,
    target: chartTargetValues[index] || 0
  }));

  renderMainIndicatorsDonuts(donutsData);
  renderStatusChart(statusCounts);
}

async function loadImprovements() {
  const container = document.getElementById("improvementsList");
  if (!container) return;

  container.innerHTML = "";

  const snapshot = await getDocs(collection(db, "excellence_improvements"));

  const improvementsCountEl = document.getElementById("improvementsCount");
  if (improvementsCountEl) improvementsCountEl.textContent = snapshot.size;

  snapshot.forEach((docItem) => {
    const data = docItem.data();
    const improvementId = docItem.id;

    const progressValue = Number(data.progress || 0);

    const item = document.createElement("div");
    item.className = "mini-card";
    item.innerHTML = `
      <div class="mini-card-head">
        <h4>${data.title || "-"}</h4>
        <span class="mini-badge improve-badge">تحسين</span>
      </div>

      <div class="project-followup-meta">
  <span>النوع: ${data.relatedType || "-"}</span>
  <span>المجال: ${data.domain || "-"}</span>
  <span>المؤشر: ${data.indicatorName || "-"}</span>
  <span>العنصر: ${data.relatedName || "-"}</span>
  <span>التاريخ: ${data.date || "-"}</span>
</div>

      <div class="improvement-progress-block">
        <div class="improvement-progress-top">
          <span>نسبة تنفيذ التحسين</span>
          <strong>${progressValue}%</strong>
        </div>
        <div class="improvement-progress-bar">
          <div class="improvement-progress-fill" style="width:${progressValue}%"></div>
        </div>
      </div>

      <div class="mini-meta">
        <span>تاريخ البدء: ${data.startDate || "-"}</span>
        <span>التاريخ المستهدف: ${data.targetDate || "-"}</span>
      </div>

      <p><strong>وصف التحسين:</strong> ${data.description || "-"}</p>
<p><strong>ملاحظة المتابعة:</strong> ${data.followUpNote || "-"}</p>


<div class="improvement-card-actions" style="display:flex;align-items:center;justify-content:flex-start;gap:10px;flex-wrap:nowrap;">
  ${
    data.evidenceLink
      ? `<a class="evidence-action-btn" style="display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;margin:0;" href="${data.evidenceLink}" target="_blank">فتح شاهد التحسين</a>`
      : `<span class="evidence-no-link">لا يوجد رابط</span>`
  }

  <button
    type="button"
    class="print-improvement-btn"
    style="display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;margin:0;"
    onclick="window.printImprovementCard('${improvementId}')">طباعة التحسين</button>

  <button
    type="button"
    class="print-improvement-btn"
    style="display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;margin:0;"
    onclick="window.exportImprovementToWord('${improvementId}')">تصدير Word</button>

  <button
    type="button"
    class="delete-improvement-btn"
    style="display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;margin:0;"
    onclick="window.deleteImprovementCard('${improvementId}')">حذف التحسين</button>
</div>

    `;

    container.appendChild(item);
  });
}

async function loadImprovementsStatus() {
  const snapshot = await getDocs(collection(db, "excellence_improvements"));

  const statusCounts = {
    notStarted: 0,
    inProgress: 0,
    partial: 0,
    completed: 0
  };

  snapshot.forEach((docItem) => {
    const data = docItem.data();
    const status = (data.status || "").trim();

    if (status === "لم يبدأ") {
      statusCounts.notStarted++;
    } else if (status === "جارٍ التنفيذ") {
      statusCounts.inProgress++;
    } else if (status === "مكتمل جزئيًا") {
      statusCounts.partial++;
    } else if (status === "مكتمل") {
      statusCounts.completed++;
    }
  });

  renderImprovementsStatusChart(statusCounts);
}

async function saveImprovement() {
  const titleEl = document.getElementById("improvementTitle");
  const domainEl = document.getElementById("improvementDomain");
  const indicatorEl = document.getElementById("improvementIndicator");
  const ownerEl = document.getElementById("improvementOwner");
  const statusEl = document.getElementById("improvementStatus");
  const progressEl = document.getElementById("improvementProgress");
  const startDateEl = document.getElementById("improvementStartDate");
  const targetDateEl = document.getElementById("improvementTargetDate");
  const descriptionEl = document.getElementById("improvementDescription");
  const followUpNoteEl = document.getElementById("improvementFollowUpNote");
  const improvementEvidenceLinkEl = document.getElementById("improvementEvidenceLink");
  const msgEl = document.getElementById("improvementSaveMsg");
  const btnEl = document.getElementById("saveImprovementBtn");

  if (
  !titleEl || !domainEl || !indicatorEl || !ownerEl || !statusEl ||
  !progressEl || !startDateEl || !targetDateEl ||
  !descriptionEl || !followUpNoteEl || !improvementEvidenceLinkEl || !msgEl || !btnEl
) return;

  const title = titleEl.value.trim();
  const domain = domainEl.value.trim();
  const indicatorName = indicatorEl.value.trim();
  const owner = ownerEl.value.trim();
  const status = statusEl.value.trim();
  const progress = Number(progressEl.value || 0);
  const startDate = startDateEl.value;
  const targetDate = targetDateEl.value;
  const description = descriptionEl.value.trim();
  const followUpNote = followUpNoteEl.value.trim();
  const evidenceLink = improvementEvidenceLinkEl.value.trim();
  if (
  !title || !domain || !indicatorName || !owner || !status ||
  !description || !followUpNote || !startDate || !targetDate || !evidenceLink
) {
    msgEl.textContent = "يرجى تعبئة جميع الحقول قبل الحفظ";
    msgEl.style.color = "#b42318";
    return;
  }

  if (progress < 0 || progress > 100) {
    msgEl.textContent = "نسبة التنفيذ يجب أن تكون بين 0 و100";
    msgEl.style.color = "#b42318";
    return;
  }

  try {
    btnEl.disabled = true;
    btnEl.textContent = "جارٍ الحفظ...";
    msgEl.textContent = "";

    await addDoc(collection(db, "excellence_improvements"), {
  title,
  domain,
  indicatorName,
  owner,
  status,
  progress,
  startDate,
  targetDate,
  description,
  followUpNote,
  evidenceLink
});

    titleEl.value = "";
    domainEl.value = "";
    indicatorEl.value = "";
    ownerEl.value = "";
    statusEl.value = "";
    progressEl.value = "";
    startDateEl.value = "";
    targetDateEl.value = "";
    descriptionEl.value = "";
    followUpNoteEl.value = "";
    improvementEvidenceLinkEl.value = "";

    msgEl.textContent = "تم حفظ التحسين بنجاح";
    msgEl.style.color = "#0f766e";
    await loadImprovements();
    await loadImprovementsStatus();
    await loadLiveDomainsDashboard();
    await loadReports();
    await loadSmartAlerts();
    await loadImprovements();
  } catch (error) {
    console.error("خطأ في حفظ التحسين:", error);
    msgEl.textContent = "حدث خطأ أثناء الحفظ";
    msgEl.style.color = "#b42318";
  } finally {
    btnEl.disabled = false;
    btnEl.textContent = "حفظ التحسين";
  }
}

async function saveEvidence() {
  const titleEl = document.getElementById("evidenceTitle");
  const domainEl = document.getElementById("evidenceDomain");
  const indicatorEl = document.getElementById("evidenceIndicator");
  const typeEl = document.getElementById("evidenceType");
  const ownerEl = document.getElementById("evidenceOwner");
  const dateEl = document.getElementById("evidenceDate");
  const descriptionEl = document.getElementById("evidenceDescription");
  const linkEl = document.getElementById("evidenceLink");
  const msgEl = document.getElementById("evidenceSaveMsg");
  const btnEl = document.getElementById("saveEvidenceBtn");

  if (
    !titleEl || !domainEl || !indicatorEl || !typeEl || !ownerEl ||
    !dateEl || !descriptionEl || !linkEl || !msgEl || !btnEl
  ) return;

  const title = titleEl.value.trim();
  const domain = domainEl.value.trim();
  const indicatorName = indicatorEl.value.trim();
  const type = typeEl.value.trim();
  const owner = ownerEl.value.trim();
  const date = dateEl.value;
  const description = descriptionEl.value.trim();
  const link = linkEl.value.trim();

  if (
    !title || !domain || !indicatorName || !type ||
    !owner || !date || !description || !link
  ) {
    msgEl.textContent = "يرجى تعبئة جميع حقول الشاهد قبل الحفظ";
    msgEl.style.color = "#b42318";
    return;
  }

  try {
    btnEl.disabled = true;
    btnEl.textContent = "جارٍ الحفظ...";
    msgEl.textContent = "";

    await addDoc(collection(db, "excellence_evidence"), {
      title,
      domain,
      indicatorName,
      type,
      owner,
      date,
      description,
      link
    });

    titleEl.value = "";
    domainEl.value = "";
    indicatorEl.value = "";
    typeEl.value = "";
    ownerEl.value = "";
    dateEl.value = "";
    descriptionEl.value = "";
    linkEl.value = "";

    msgEl.textContent = "تم حفظ الشاهد بنجاح";
    msgEl.style.color = "#0f766e";
    await loadEvidence();
    await loadLiveDomainsDashboard();
    await loadReports();
    await loadSmartAlerts();

    await loadEvidence();
  } catch (error) {
    console.error("خطأ في حفظ الشاهد:", error);
    msgEl.textContent = "حدث خطأ أثناء حفظ الشاهد";
    msgEl.style.color = "#b42318";
  } finally {
    btnEl.disabled = false;
    btnEl.textContent = "حفظ الشاهد";
  }
}

async function saveUpdate() {
  const titleEl = document.getElementById("updateTitle");
  const relatedTypeEl = document.getElementById("updateRelatedType");
  const domainEl = document.getElementById("updateDomain");
  const indicatorEl = document.getElementById("updateIndicator");
  const relatedNameEl = document.getElementById("updateRelatedName");
  const dateEl = document.getElementById("updateDate");
  const summaryEl = document.getElementById("updateSummary");
  const msgEl = document.getElementById("updateSaveMsg");
  const btnEl = document.getElementById("saveUpdateBtn");

  if (
    !titleEl || !relatedTypeEl || !domainEl || !indicatorEl ||
    !relatedNameEl || !dateEl || !summaryEl || !msgEl || !btnEl
  ) return;

  const title = titleEl.value.trim();
  const relatedType = relatedTypeEl.value.trim();
  const domain = domainEl.value.trim();
  const indicatorName = indicatorEl.value.trim();
  const relatedName = relatedNameEl.value.trim();
  const date = dateEl.value;
  const summary = summaryEl.value.trim();

  if (
    !title || !relatedType || !domain || !indicatorName ||
    !relatedName || !date || !summary
  ) {
    msgEl.textContent = "يرجى تعبئة جميع حقول المتابعة قبل الحفظ";
    msgEl.style.color = "#b42318";
    return;
  }

  try {
    btnEl.disabled = true;
    btnEl.textContent = "جارٍ الحفظ...";
    msgEl.textContent = "";

    await addDoc(collection(db, "excellence_updates"), {
      title,
      relatedType,
      domain,
      indicatorName,
      relatedName,
      date,
      summary
    });

    titleEl.value = "";
    relatedTypeEl.value = "";
    domainEl.value = "";
    indicatorEl.value = "";
    relatedNameEl.value = "";
    dateEl.value = "";
    summaryEl.value = "";

    msgEl.textContent = "تم حفظ المتابعة بنجاح";
    msgEl.style.color = "#0f766e";

    await loadUpdates();
    await loadSmartAlerts();
  } catch (error) {
    console.error("خطأ في حفظ المتابعة:", error);
    msgEl.textContent = "حدث خطأ أثناء حفظ المتابعة";
    msgEl.style.color = "#b42318";
  } finally {
    btnEl.disabled = false;
    btnEl.textContent = "حفظ المتابعة";
  }
}

async function loadEvidence() {
  const container = document.getElementById("evidenceList");
  if (!container) return;

  container.innerHTML = "";

  const snapshot = await getDocs(collection(db, "excellence_evidence"));

  if (snapshot.empty) {
    container.innerHTML = `<div class="mini-card"><p>لا توجد شواهد مضافة حتى الآن.</p></div>`;
    return;
  }

  snapshot.forEach((docItem) => {
    const data = docItem.data();

    const item = document.createElement("div");
    item.className = "mini-card";

    item.innerHTML = `
      <div class="mini-card-head">
        <h4>${data.title || "-"}</h4>
        <span class="mini-badge evidence-badge">شاهد</span>
      </div>

      <div class="mini-meta">
        <span>المجال: ${data.domain || "-"}</span>
        <span>المؤشر: ${data.indicatorName || "-"}</span>
        <span>النوع: ${data.type || "-"}</span>
        <span>المسؤول: ${data.owner || "-"}</span>
        <span>التاريخ: ${data.date || "-"}</span>
      </div>

      <p><strong>وصف الشاهد:</strong> ${data.description || "-"}</p>
      <p><strong>رابط الشاهد:</strong></p>
${
  data.link
    ? `<a class="evidence-action-btn" href="${data.link}" target="_blank">فتح الشاهد</a>`
    : `<span class="evidence-no-link">لا يوجد رابط</span>`
}

<div class="evidence-card-actions" style="display:flex;align-items:center;gap:10px;flex-wrap:nowrap;margin-top:14px;">
  <button
    type="button"
    class="print-evidence-btn"
    style="display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;"
    onclick="window.printEvidenceCard('${docItem.id}')">طباعة الشاهد</button>

  <button
    type="button"
    class="delete-evidence-btn"
    style="display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;"
    onclick="window.deleteEvidenceCard('${docItem.id}')">حذف الشاهد</button>
</div>
    `;

    container.appendChild(item);
  });
}

async function loadUpdates() {
  const container = document.getElementById("updatesList");
  if (!container) return;

  container.innerHTML = "";

  const snapshot = await getDocs(collection(db, "excellence_updates"));

  if (snapshot.empty) {
    container.innerHTML = `<div class="mini-card"><p>لا توجد سجلات متابعة مضافة حتى الآن.</p></div>`;
    return;
  }

  snapshot.forEach((docItem) => {
    const data = docItem.data();

    const item = document.createElement("div");
    item.className = "project-followup-card";

    item.innerHTML = `
      <div class="mini-card-head">
        <h4>${data.title || "-"}</h4>
        <span class="mini-badge update-badge">متابعة</span>
      </div>

      <div class="mini-meta">
        <span>النوع: ${data.relatedType || "-"}</span>
        <span>المجال: ${data.domain || "-"}</span>
        <span>المؤشر: ${data.indicatorName || "-"}</span>
        <span>العنصر: ${data.relatedName || "-"}</span>
        <span>التاريخ: ${data.date || "-"}</span>
      </div>

      <p><strong>ملخص المتابعة:</strong> ${data.summary || "-"}</p>
    `;

    container.appendChild(item);
  });
}

async function loadReports() {
  const readinessEl = document.getElementById("reportReadinessText");
  const indicatorsEl = document.getElementById("reportIndicatorsSummary");
  const improvementsEl = document.getElementById("reportImprovementsSummary");
  const evidenceEl = document.getElementById("reportEvidenceSummary");
  const followupEl = document.getElementById("reportFollowupSummary");
  const finalEl = document.getElementById("reportFinalSummary");

  if (
    !readinessEl || !indicatorsEl || !improvementsEl ||
    !evidenceEl || !followupEl || !finalEl
  ) return;

  try {
    const indicatorsSnapshot = await getDocs(collection(db, "excellence_indicators"));
    const improvementsSnapshot = await getDocs(collection(db, "excellence_improvements"));
    const evidenceSnapshot = await getDocs(collection(db, "excellence_evidence"));
    const updatesSnapshot = await getDocs(collection(db, "excellence_updates"));

    let indicatorsCount = indicatorsSnapshot.size;
    let improvementsCount = improvementsSnapshot.size;
    let evidenceCount = evidenceSnapshot.size;
    let followupCount = updatesSnapshot.size;

    let totalCurrent = 0;
    let needsFollowUp = 0;

    indicatorsSnapshot.forEach((docItem) => {
      const data = docItem.data();
      totalCurrent += Number(data.currentValue || 0);

      const rawStatus = data.status || "";
      if (rawStatus.includes("يحتاج")) {
        needsFollowUp++;
      }
    });

    const avgCurrent = indicatorsCount
      ? Math.round(totalCurrent / indicatorsCount)
      : 0;

    let completedImprovements = 0;
    let inProgressImprovements = 0;
    let notStartedImprovements = 0;

    improvementsSnapshot.forEach((docItem) => {
      const data = docItem.data();
      const status = (data.status || "").trim();

      if (status === "مكتمل") {
        completedImprovements++;
      } else if (status === "جارٍ التنفيذ" || status === "مكتمل جزئيًا") {
        inProgressImprovements++;
      } else if (status === "لم يبدأ") {
        notStartedImprovements++;
      }
    });

    let readinessText = "جاهزية منخفضة";
    if (avgCurrent >= 85) {
      readinessText = "جاهزية مرتفعة";
    } else if (avgCurrent >= 70) {
      readinessText = "جاهزية جيدة";
    } else if (avgCurrent >= 50) {
      readinessText = "جاهزية متوسطة";
    }

    readinessEl.textContent =
      `مستوى الجاهزية الحالي للمشروع هو ${readinessText}، بمتوسط أداء عام يبلغ ${avgCurrent}% عبر المؤشرات المسجلة.`;

    indicatorsEl.textContent =
      `يضم المشروع حاليًا ${indicatorsCount} مؤشرًا، ومتوسط الأداء الحالي ${avgCurrent}%، ويوجد ${needsFollowUp} مؤشر يحتاج إلى متابعة.`;

    improvementsEl.textContent =
      `تم تسجيل ${improvementsCount} تحسينًا، منها ${completedImprovements} مكتمل، و${inProgressImprovements} جارٍ تنفيذه أو مكتمل جزئيًا، و${notStartedImprovements} لم يبدأ بعد.`;

    evidenceEl.textContent =
      `يحتوي المشروع على ${evidenceCount} شاهدًا موثقًا، وهي تمثل الأدلة الداعمة للمؤشرات وخطط التحسين داخل النظام.`;

    followupEl.textContent =
      `تم تسجيل ${followupCount} متابعة في سجل المشروع، بما يعكس مستوى النشاط التنفيذي والمتابعة المستمرة للإجراءات والشواهد والتحسينات.`;

    let finalSummary = "المشروع في مرحلة تأسيس ويحتاج إلى مزيد من التوثيق والتنفيذ.";
    if (avgCurrent >= 85 && completedImprovements >= 1 && evidenceCount >= 1) {
      finalSummary = "المشروع يظهر مستوى نضج مرتفعًا، مع تقدم جيد في المؤشرات، وتوثيق مناسب بالشواهد، وحركة متابعة تنفيذية واضحة.";
    } else if (avgCurrent >= 70 && evidenceCount >= 1) {
      finalSummary = "المشروع يسير في اتجاه جيد، مع توفر شواهد وتحسينات مسجلة، ويستحسن الاستمرار في رفع جودة المتابعة واستكمال التنفيذ.";
    } else if (avgCurrent >= 50) {
      finalSummary = "المشروع في مستوى متوسط، ويحتاج إلى تعزيز الشواهد، وتسريع تنفيذ التحسينات، وزيادة المتابعة التنفيذية.";
    }

    finalEl.textContent = finalSummary;
  } catch (error) {
    console.error("خطأ في تحميل التقارير:", error);

    readinessEl.textContent = "تعذر تحميل تقرير الجاهزية.";
    indicatorsEl.textContent = "تعذر تحميل ملخص المؤشرات.";
    improvementsEl.textContent = "تعذر تحميل ملخص التحسينات.";
    evidenceEl.textContent = "تعذر تحميل ملخص الشواهد.";
    followupEl.textContent = "تعذر تحميل ملخص سجل المتابعة.";
    finalEl.textContent = "تعذر إعداد القراءة الختامية.";
  }
}

function normalizeIndicatorName(value) {
  return String(value || "").trim();
}

function clampValue(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

function buildDomainStaticConfig() {
  return {
    teaching: [
      { label: "(2-1-1-1)", target: 80, canvasId: "teachingDonut1", valueId: "teachingValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
      { label: "(2-1-1-3)", target: 80, canvasId: "teachingDonut2", valueId: "teachingValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
      { label: "(2-1-1-10)", target: 80, canvasId: "teachingDonut3", valueId: "teachingValue3", colorMain: "#10b981", colorDark: "#065f46" },
      { label: "(4-1-1-2)", target: 75, canvasId: "teachingDonut4", valueId: "teachingValue4", colorMain: "#f59e0b", colorDark: "#92400e" },
      { label: "(2-2-1-1)", target: 75, canvasId: "teachingDonut5", valueId: "teachingValue5", colorMain: "#ef4444", colorDark: "#991b1b" },
      { label: "(2-1-1-7)", target: 75, canvasId: "teachingDonut6", valueId: "teachingValue6", colorMain: "#8b5cf6", colorDark: "#5b21b6" }
      
    ],
    learning: [
      { label: "(3-2-1-6)", target: 75, canvasId: "learningDonut1", valueId: "learningValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
      { label: "(3-1-1-1)", target: 75, canvasId: "learningDonut2", valueId: "learningValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
      { label: "(3-1-1-2)", target: 75, canvasId: "learningDonut3", valueId: "learningValue3", colorMain: "#10b981", colorDark: "#065f46" },
      { label: "(3-1-1-3)", target: 75, canvasId: "learningDonut4", valueId: "learningValue4", colorMain: "#f59e0b", colorDark: "#92400e" }
    ],
    studentGuidance: [
      { label: "(1-2-1-5)", target: 80, canvasId: "studentGuidanceDonut1", valueId: "studentGuidanceValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
      { label: "(1-3-1-2)", target: 75, canvasId: "studentGuidanceDonut2", valueId: "studentGuidanceValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
      { label: "(3-2-1-5)", target: 75, canvasId: "studentGuidanceDonut3", valueId: "studentGuidanceValue3", colorMain: "#10b981", colorDark: "#065f46" },
      { label: "(4-1-1-3)", target: 75, canvasId: "studentGuidanceDonut4", valueId: "studentGuidanceValue4", colorMain: "#f59e0b", colorDark: "#92400e" }
    ],
    schoolActivities: [
      { label: "(1-2-1-6)", target: 80, canvasId: "schoolActivitiesDonut1", valueId: "schoolActivitiesValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
      { label: "(1-3-1-3)", target: 75, canvasId: "schoolActivitiesDonut2", valueId: "schoolActivitiesValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
      { label: "(3-2-1-4)", target: 80, canvasId: "schoolActivitiesDonut3", valueId: "schoolActivitiesValue3", colorMain: "#10b981", colorDark: "#065f46" }
    ],
    continuousDevelopment: [
      { label: "(1-4-1-1)", target: 75, canvasId: "continuousDevelopmentDonut1", valueId: "continuousDevelopmentValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
      { label: "(1-4-1-4)", target: 80, canvasId: "continuousDevelopmentDonut2", valueId: "continuousDevelopmentValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
      { label: "(2-2-1-3)", target: 80, canvasId: "continuousDevelopmentDonut3", valueId: "continuousDevelopmentValue3", colorMain: "#10b981", colorDark: "#065f46" }
    ]
  };
}

async function buildLiveIndicatorMap() {
  const [indicatorsSnapshot, evidenceSnapshot, improvementsSnapshot] = await Promise.all([
    getDocs(collection(db, "excellence_indicators")),
    getDocs(collection(db, "excellence_evidence")),
    getDocs(collection(db, "excellence_improvements"))
  ]);

  const evidenceCountMap = {};
  const improvementCountMap = {};
  const improvementBonusMap = {};
  const completedImprovementMap = {};

  evidenceSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const key = normalizeIndicatorName(data.indicatorName);
    if (!key) return;

    evidenceCountMap[key] = (evidenceCountMap[key] || 0) + 1;
  });

  improvementsSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const key = normalizeIndicatorName(data.indicatorName);
    if (!key) return;

    improvementCountMap[key] = (improvementCountMap[key] || 0) + 1;

    const status = normalizeIndicatorName(data.status);
    let impact = 0;

// هذا البلوك يحدد الوزن العددي لكل حالة تحسين، والذي يُضاف على قيمة المؤشر الحالية عند احتساب الزيادة.

    if (status === "مكتمل") {
      impact = 4;
      completedImprovementMap[key] = true;
    } else if (status === "مكتمل جزئيًا") {
      impact = 2;
    } else if (status === "جارٍ التنفيذ") {
      impact = 1;
    }

    improvementBonusMap[key] = (improvementBonusMap[key] || 0) + impact;
  });

  const indicatorMap = new Map();

  indicatorsSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const key = normalizeIndicatorName(data.name);
    if (!key) return;

      // القيمة الأساسية الحالية للمؤشر قبل أي زيادة من الشواهد أو التحسينات


    const baseCurrent = Number(data.currentValue || 0);
    const targetValue = Number(data.targetValue || 100);

    const evidenceCount = evidenceCountMap[key] || 0;
    const improvementCount = improvementCountMap[key] || 0;
    const supportCount = evidenceCount + improvementCount;
    const hasCompletedImprovement = !!completedImprovementMap[key];

    const evidenceBonus = Math.min(evidenceCount * 1, 3);

    // هذا السطر يحدد السقف الأعلى لأثر التحسينات على المؤشر، بحيث لا تتجاوز الزيادة الناتجة من جميع التحسينات 6 نقاط كحد أقصى.
    
    const improvementBonus = Math.min(improvementBonusMap[key] || 0, 6);
    const partialBonus = evidenceBonus + improvementBonus;

    let boostedCurrent = baseCurrent;

    // لا يُسمح بالوصول للمستهدف إلا إذا وُجد 3 عناصر دعم على الأقل
    // ومعها تحسين مكتمل واحد على الأقل
    if (supportCount >= 4 && hasCompletedImprovement) {
      boostedCurrent = targetValue;
    } else {
      // زيادة تدريجية فقط، مع منع الوصول الكامل للمستهدف
      const maxAllowedBeforeTarget = Math.max(baseCurrent, targetValue - 6);

      boostedCurrent = clampValue(
        Math.min(maxAllowedBeforeTarget, baseCurrent + partialBonus),
        0,
        100
      );
    }

    indicatorMap.set(key, {
      name: key,
      domain: data.domain || "",
      baseCurrent,
      currentValue: boostedCurrent,
      targetValue,
      highlightYellow: boostedCurrent > baseCurrent
    });
  });

  return indicatorMap;
}


function buildMergedDomainData(staticItems, indicatorMap) {
  return staticItems.map((item) => {
    const key = normalizeIndicatorName(item.label);
    const live = indicatorMap.get(key);

    return {
      ...item,
      baseCurrent: live ? Number(live.baseCurrent || item.value || 0) : Number(item.value || 0),
      value: live ? Number(live.currentValue || item.value || 0) : Number(item.value || 0),
      target: live ? Number(live.targetValue || item.target || 100) : Number(item.target || 100),
      highlightYellow: live ? !!live.highlightYellow : false
    };
  });
}

function renderDomainSectionDashboard({
  items,
  renderBarChart,
  renderSingleDonut,
  mainCanvasId,
  mainValueId,
  mainColorMain = "#7c3aed",
  mainColorDark = "#4c1d95"
}) {
  const labels = items.map(item => item.label);
  const baseCurrentValues = items.map(item => Number(item.baseCurrent || item.value || 0));
  const currentValues = items.map(item => Number(item.value || 0));
  const bonusValues = items.map(item => Math.max(0, Number(item.value || 0) - Number(item.baseCurrent || 0)));
  const targetValues = items.map(item => item.target);

  renderBarChart(labels, baseCurrentValues, bonusValues, targetValues);

  items.forEach((item) => {
    renderSingleDonut(
      item.canvasId,
      item.valueId,
      item.value,
      item.colorMain,
      item.colorDark
    );
  });

  const overallValue = currentValues.length
    ? Math.round((currentValues.reduce((sum, value) => sum + value, 0) / currentValues.length) * 100) / 100
    : 0;

  renderSingleDonut(
    mainCanvasId,
    mainValueId,
    overallValue,
    mainColorMain,
    mainColorDark
  );

  return overallValue;
}

async function loadLiveDomainsDashboard() {
  const indicatorMap = await buildLiveIndicatorMap();
  const config = buildDomainStaticConfig();

  const teachingItems = buildMergedDomainData(config.teaching, indicatorMap);
  const learningItems = buildMergedDomainData(config.learning, indicatorMap);
  const studentGuidanceItems = buildMergedDomainData(config.studentGuidance, indicatorMap);
  const schoolActivitiesItems = buildMergedDomainData(config.schoolActivities, indicatorMap);
  const continuousDevelopmentItems = buildMergedDomainData(config.continuousDevelopment, indicatorMap);

  const teachingOverall = renderDomainSectionDashboard({
    items: teachingItems,
    renderBarChart: renderTeachingBarChart,
    renderSingleDonut: renderTeachingSingleDonut,
    mainCanvasId: "teachingMainDonut",
    mainValueId: "teachingMainValue"
  });

  const learningOverall = renderDomainSectionDashboard({
    items: learningItems,
    renderBarChart: renderLearningBarChart,
    renderSingleDonut: renderLearningSingleDonut,
    mainCanvasId: "learningMainDonut",
    mainValueId: "learningMainValue"
  });

  const studentGuidanceOverall = renderDomainSectionDashboard({
    items: studentGuidanceItems,
    renderBarChart: renderStudentGuidanceBarChart,
    renderSingleDonut: renderStudentGuidanceSingleDonut,
    mainCanvasId: "studentGuidanceMainDonut",
    mainValueId: "studentGuidanceMainValue"
  });

  const schoolActivitiesOverall = renderDomainSectionDashboard({
    items: schoolActivitiesItems,
    renderBarChart: renderSchoolActivitiesBarChart,
    renderSingleDonut: renderSchoolActivitiesSingleDonut,
    mainCanvasId: "schoolActivitiesMainDonut",
    mainValueId: "schoolActivitiesMainValue"
  });

  const continuousDevelopmentOverall = renderDomainSectionDashboard({
    items: continuousDevelopmentItems,
    renderBarChart: renderContinuousDevelopmentBarChart,
    renderSingleDonut: renderContinuousDevelopmentSingleDonut,
    mainCanvasId: "continuousDevelopmentMainDonut",
    mainValueId: "continuousDevelopmentMainValue"
  });

  const domainData = [
    { label: "التدريس", value: teachingOverall, canvasId: "teachingDonut", valueId: "teachingValue", colorMain: "#6366f1", colorDark: "#312e81" },
    { label: "نواتج التعلم", value: learningOverall, canvasId: "learningOutcomesDonut", valueId: "learningOutcomesValue", colorMain: "#06b6d4", colorDark: "#155e75" },
    { label: "التوجيه الطلابي", value: studentGuidanceOverall, canvasId: "studentGuidanceDonut", valueId: "studentGuidanceValue", colorMain: "#10b981", colorDark: "#065f46" },
    { label: "الأنشطة المدرسية", value: schoolActivitiesOverall, canvasId: "schoolActivitiesDonut", valueId: "schoolActivitiesValue", colorMain: "#f59e0b", colorDark: "#92400e" },
    { label: "التطوير المستمر", value: continuousDevelopmentOverall, canvasId: "continuousDevelopmentDonut", valueId: "continuousDevelopmentValue", colorMain: "#ef4444", colorDark: "#991b1b" }
  ];

  renderDomainsDashboard(domainData);
}

function formatTodayArabic() {
  const now = new Date();
  return now.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

async function buildPrintableProjectReport() {
  const reportEl = document.getElementById("printableProjectReport");
  if (!reportEl) return;

  const schoolName = document.getElementById("schoolNameCard")?.textContent?.trim() || "اسم المدرسة";
  const projectTitle = document.getElementById("projectTitleCard")?.textContent?.trim() || "مشروع التميز المدرسي";
  const academicYear = document.getElementById("academicYearCard")?.textContent?.trim() || "-";
  const readinessLevel = document.getElementById("readinessLevel")?.textContent?.trim() || "-";

  const indicatorsSnapshot = await getDocs(collection(db, "excellence_indicators"));
  const improvementsSnapshot = await getDocs(collection(db, "excellence_improvements"));
  const evidenceSnapshot = await getDocs(collection(db, "excellence_evidence"));
  const updatesSnapshot = await getDocs(collection(db, "excellence_updates"));

  let indicatorsCount = indicatorsSnapshot.size;
  let improvementsCount = improvementsSnapshot.size;
  let evidenceCount = evidenceSnapshot.size;
  let updatesCount = updatesSnapshot.size;

  let totalCurrent = 0;
  let needsFollowUp = 0;

  const topIndicatorNotes = [];
  const completedImprovements = [];
  const evidenceTitles = [];
  const indicatorsWithAction = new Set();

  indicatorsSnapshot.forEach((docItem) => {
  const data = docItem.data();
  totalCurrent += Number(data.currentValue || 0);

  const status = String(data.status || "");

  // اسم المؤشر الحالي بعد تنظيف النص من الفراغات أو الاختلافات البسيطة

  const indicatorName = normalizeIndicatorName(data.name);

  if (status.includes("يحتاج") && !indicatorsWithAction.has(indicatorName)) {
    needsFollowUp++;
    topIndicatorNotes.push(`${data.name || "-"} — ${status}`);
  }
});

  improvementsSnapshot.forEach((docItem) => {
    const data = docItem.data();
    if ((data.status || "").trim() === "مكتمل" && completedImprovements.length < 8) {
      completedImprovements.push(`${data.title || "-"} (${data.indicatorName || "-"})`);
    }
  });

  evidenceSnapshot.forEach((docItem) => {
    const data = docItem.data();
    if (evidenceTitles.length < 8) {
      evidenceTitles.push(`${data.title || "-"} (${data.indicatorName || "-"})`);
    }
  });
improvementsSnapshot.forEach((docItem) => {
  const data = docItem.data();
  const indicatorName = normalizeIndicatorName(data.indicatorName);
  const status = String(data.status || "").trim();

  if (
    indicatorName &&
    (
      status === "لم يبدأ" ||
      status === "جارٍ التنفيذ" ||
      status === "مكتمل جزئيًا" ||
      status === "مكتمل"
    )
  ) {
    indicatorsWithAction.add(indicatorName);
  }
});

evidenceSnapshot.forEach((docItem) => {
  const data = docItem.data();
  const indicatorName = normalizeIndicatorName(data.indicatorName);
  const title = String(data.title || "").trim();
  const domain = String(data.domain || "").trim();
  const type = String(data.type || "").trim();
  const owner = String(data.owner || "").trim();
  const date = String(data.date || "").trim();
  const description = String(data.description || "").trim();
  const link = String(data.link || "").trim();

  const isComplete =
    title &&
    domain &&
    indicatorName &&
    type &&
    owner &&
    date &&
    description &&
    link;

  const needsReview = !description || !link;

  if (indicatorName && (isComplete || needsReview)) {
    indicatorsWithAction.add(indicatorName);
  }
});


  const avgCurrent = indicatorsCount ? Math.round(totalCurrent / indicatorsCount) : 0;

  const readinessText =
    avgCurrent >= 85 ? "مرتفعة" :
    avgCurrent >= 70 ? "جيدة" :
    avgCurrent >= 50 ? "متوسطة" : "منخفضة";

  const achievementsParagraph = completedImprovements.length
    ? "أظهرت المنصة تحقق عدد من الإنجازات التنفيذية المرتبطة بالمؤشرات المدرسية، من خلال استكمال عدد من التحسينات ورفع الشواهد الداعمة وتوثيق المتابعة بصورة منظمة."
    : "ما يزال المشروع في مرحلة بناء الإنجازات التنفيذية، مع الحاجة إلى التوسع في استكمال التحسينات ورفع الشواهد الداعمة بصورة أكبر.";

  const improvementParagraph = improvementsCount
    ? `بلغ عدد التحسينات المسجلة في النظام ${improvementsCount} تحسينًا، بما يعكس وجود حراك تطويري مرتبط بالمؤشرات المدرسية ومتابعة مستمرة لخطط التحسين.`
    : "لم يتم تسجيل تحسينات كافية حتى الآن، ويوصى بتفعيل خطط التحسين وربطها بالمؤشرات ذات الأولوية.";

  const evidenceParagraph = evidenceCount
    ? `يحتوي النظام على ${evidenceCount} شاهدًا موثقًا، الأمر الذي يعزز موثوقية الإنجاز ويدعم عمليات التحقق والمتابعة والتقويم.`
    : "لا تزال الشواهد المرفوعة محدودة، ويستحسن رفع مزيد من الأدلة الداعمة لقياس أثر التنفيذ وجودة التحسين.";

  const recommendationParagraph =
    needsFollowUp > 0
      ? `يوصى في المرحلة القادمة بالتركيز على المؤشرات التي تحتاج متابعة وعددها ${needsFollowUp}، مع تكثيف الشواهد والتحسينات المكتملة ورفع مستوى التوثيق الدوري.`
      : "يوصى بالاستمرار في المحافظة على مستوى الأداء الحالي، مع الاستمرار في التوثيق الدوري وتحديث الشواهد وخطط التحسين.";

  reportEl.innerHTML = `
    <div class="print-report-header">
      <h2>تقرير تربوي عن الإنجازات والتحسينات</h2>
      <p>
        ${schoolName}<br>
        ${projectTitle}<br>
        العام الدراسي: ${academicYear}<br>
        تاريخ التقرير: ${formatTodayArabic()}
      </p>
    </div>

    <div class="print-report-meta">
      <div class="meta-box">
        <strong>عدد المؤشرات</strong>
        <span>${indicatorsCount}</span>
      </div>
      <div class="meta-box">
        <strong>متوسط الأداء الحالي</strong>
        <span>${avgCurrent}%</span>
      </div>
      <div class="meta-box">
        <strong>عدد التحسينات</strong>
        <span>${improvementsCount}</span>
      </div>
      <div class="meta-box">
        <strong>عدد الشواهد</strong>
        <span>${evidenceCount}</span>
      </div>
      <div class="meta-box">
        <strong>عدد المتابعات</strong>
        <span>${updatesCount}</span>
      </div>
      <div class="meta-box">
        <strong>مستوى الجاهزية</strong>
        <span>${readinessLevel} / ${readinessText}</span>
      </div>
    </div>

    <div class="print-report-section">
      <h3>أولًا: الوصف العام</h3>
      <p>
        يعرض هذا التقرير قراءة تربوية مختصرة لواقع مشروع التميز المدرسي، من خلال تحليل المؤشرات المسجلة،
        وما يرتبط بها من تحسينات وشواهد وسجل متابعة؛ بهدف دعم اتخاذ القرار وتعزيز التحسين المستمر داخل المدرسة.
      </p>
    </div>

    <div class="print-report-section">
      <h3>ثانيًا: أبرز الإنجازات</h3>
      <p>${achievementsParagraph}</p>
      ${
        completedImprovements.length
          ? `<ul class="print-report-list">${completedImprovements.map(item => `<li>${item}</li>`).join("")}</ul>`
          : `<p>لا توجد إنجازات مكتملة كافية للعرض حاليًا.</p>`
      }
    </div>

    <div class="print-report-section">
      <h3>ثالثًا: التحسينات المنفذة</h3>
      <p>${improvementParagraph}</p>
    </div>

    <div class="print-report-section">
      <h3>رابعًا: الشواهد الداعمة</h3>
      <p>${evidenceParagraph}</p>
      ${
        evidenceTitles.length
          ? `<ul class="print-report-list">${evidenceTitles.map(item => `<li>${item}</li>`).join("")}</ul>`
          : `<p>لا توجد شواهد كافية للعرض حاليًا.</p>`
      }
    </div>

    <div class="print-report-section">
      <h3>خامسًا: المؤشرات التي تتطلب تركيزًا</h3>
      ${
        topIndicatorNotes.length
          ? `<ul class="print-report-list">${topIndicatorNotes.map(item => `<li>${item}</li>`).join("")}</ul>`
          : `<p>لا توجد مؤشرات حرجة ظاهرة في الوقت الحالي.</p>`
      }
    </div>

    <div class="print-report-section">
      <h3>سادسًا: القراءة التربوية الختامية</h3>
      <p>
        تشير البيانات الحالية إلى أن المشروع في مستوى ${readinessText}، بمتوسط أداء عام بلغ ${avgCurrent}%،
        مع وجود ${needsFollowUp} مؤشر يحتاج متابعة. ويعكس ذلك أهمية الاستمرار في تعزيز جودة التنفيذ،
        والربط بين الشواهد والتحسينات وأثرها على المؤشرات ذات الأولوية.
      </p>
      <p>${recommendationParagraph}</p>
    </div>

    <div class="print-report-footer">
      تم إنشاء هذا التقرير من منصة مشروع التميز المدرسي<br>
       </div>
<div class="print-signatures">
  <div class="print-signature-box">
    <strong>منسق مشروع التميز</strong>
    <div class="print-signature-line">الاسم / التوقيع</div>
  </div>

  <div class="print-signature-box">
    <strong>قائد المدرسة</strong>
    <div class="print-signature-line">الاسم / التوقيع</div>
  </div>

  <div class="print-signature-box">
    <strong>المشرف التربوي</strong>
    <div class="print-signature-line">الاسم / التوقيع</div>
  </div>
</div>

  `;

  reportEl.style.display = "block";
}

async function previewProjectReport() {
  currentPrintableReportMode = "project";
  await buildPrintableProjectReport();
  const reportEl = document.getElementById("printableProjectReport");
  if (reportEl) {
    reportEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

async function printProjectReport() {
  currentPrintableReportMode = "project";
  await buildPrintableProjectReport();
  setTimeout(() => {
    window.print();
  }, 250);
}

let currentPrintableReportMode = "project";

function getDomainArabicTitle(domainKey) {
  const map = {
    teaching: "مجال التدريس",
    learning: "مجال نواتج التعلم",
    studentGuidance: "مجال التوجيه الطلابي",
    schoolActivities: "مجال الأنشطة المدرسية",
    continuousDevelopment: "مجال التطوير المستمر"
  };
  return map[domainKey] || "المجال";
}

function getDomainConfigMap() {
  return buildDomainStaticConfig();
}

async function buildPrintableDomainReport(domainKey) {
  const reportEl = document.getElementById("printableProjectReport");
  if (!reportEl) return;

  const schoolName = document.getElementById("schoolNameCard")?.textContent?.trim() || "اسم المدرسة";
  const projectTitle = document.getElementById("projectTitleCard")?.textContent?.trim() || "مشروع التميز المدرسي";
  const academicYear = document.getElementById("academicYearCard")?.textContent?.trim() || "-";


const reportAcademicYearHead = document.getElementById("reportAcademicYearHead");
if (reportAcademicYearHead) {
  reportAcademicYearHead.textContent = academicYear;
}
  const configMap = getDomainConfigMap();
  const domainItems = configMap[domainKey] || [];
  const domainTitle = getDomainArabicTitle(domainKey);

  const [indicatorsSnapshot, evidenceSnapshot, improvementsSnapshot, updatesSnapshot] = await Promise.all([
    getDocs(collection(db, "excellence_indicators")),
    getDocs(collection(db, "excellence_evidence")),
    getDocs(collection(db, "excellence_improvements")),
    getDocs(collection(db, "excellence_updates"))
  ]);

  const domainLabels = new Set(domainItems.map(item => normalizeIndicatorName(item.label)));

  const indicators = [];
  const evidenceItems = [];
  const completedImprovements = [];
  const updatesItems = [];

  indicatorsSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const name = normalizeIndicatorName(data.name);
    if (domainLabels.has(name)) {
      indicators.push(data);
    }
  });

  evidenceSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const indicatorName = normalizeIndicatorName(data.indicatorName);
    if (domainLabels.has(indicatorName)) {
      evidenceItems.push(data);
    }
  });

  improvementsSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const indicatorName = normalizeIndicatorName(data.indicatorName);
    if (domainLabels.has(indicatorName)) {
      completedImprovements.push(data);
    }
  });

  updatesSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const indicatorName = normalizeIndicatorName(data.indicatorName);
    if (domainLabels.has(indicatorName)) {
      updatesItems.push(data);
    }
  });

  const indicatorsCount = indicators.length;
  const evidenceCount = evidenceItems.length;
  const improvementsCount = completedImprovements.length;
  const updatesCount = updatesItems.length;

  const avgCurrent = indicatorsCount
    ? Math.round(indicators.reduce((sum, item) => sum + Number(item.currentValue || 0), 0) / indicatorsCount)
    : 0;

  const followUpIndicators = indicators
    .filter(item => String(item.status || "").includes("يحتاج"))
    .slice(0, 8)
    .map(item => `${item.name || "-"} — ${item.status || "-"}`);

  const topEvidence = evidenceItems
    .slice(0, 8)
    .map(item => `${item.title || "-"} (${item.indicatorName || "-"})`);

  const topImprovements = completedImprovements
    .slice(0, 8)
    .map(item => `${item.title || "-"} (${item.indicatorName || "-"}) — ${item.status || "-"}`);

  const readinessText =
    avgCurrent >= 85 ? "مرتفعة" :
    avgCurrent >= 70 ? "جيدة" :
    avgCurrent >= 50 ? "متوسطة" : "منخفضة";

  reportEl.innerHTML = `
  ${document.getElementById("reportLetterhead")?.innerHTML || ""}
    <div class="print-report-header">
      <h2>تقرير تربوي مستقل — ${domainTitle}</h2>
      <p>
        ${schoolName}<br>
        ${projectTitle}<br>
        العام الدراسي: ${academicYear}<br>
        تاريخ التقرير: ${formatTodayArabic()}
      </p>
    </div>

    <div class="print-report-meta">
      <div class="meta-box">
        <strong>المجال</strong>
        <span>${domainTitle}</span>
      </div>
      <div class="meta-box">
        <strong>عدد المؤشرات</strong>
        <span>${indicatorsCount}</span>
      </div>
      <div class="meta-box">
        <strong>متوسط الأداء الحالي</strong>
        <span>${avgCurrent}%</span>
      </div>
      <div class="meta-box">
        <strong>عدد التحسينات</strong>
        <span>${improvementsCount}</span>
      </div>
      <div class="meta-box">
        <strong>عدد الشواهد</strong>
        <span>${evidenceCount}</span>
      </div>
      <div class="meta-box">
        <strong>عدد المتابعات</strong>
        <span>${updatesCount}</span>
      </div>
    </div>

    <div class="print-report-section">
      <h3>أولًا: القراءة العامة للمجال</h3>
      <p>
        يوضح هذا التقرير مستوى التقدم في ${domainTitle} ضمن مشروع التميز المدرسي،
        ويعرض المؤشرات المرتبطة بالمجال، وما تم دعمه من تحسينات وشواهد ومتابعات تنفيذية.
      </p>
      <p>
        بلغ متوسط الأداء الحالي في هذا المجال ${avgCurrent}%، مما يشير إلى أن مستوى التقدم في المجال يقع ضمن درجة جاهزية ${readinessText}.
      </p>
    </div>

    <div class="print-report-section">
      <h3>ثانيًا: المؤشرات ذات الأولوية</h3>
      ${
        followUpIndicators.length
          ? `<ul class="print-report-list">${followUpIndicators.map(item => `<li>${item}</li>`).join("")}</ul>`
          : `<p>لا توجد مؤشرات ذات أولوية حرجة ظاهرة في هذا المجال حاليًا.</p>`
      }
    </div>

    <div class="print-report-section">
      <h3>ثالثًا: أبرز التحسينات المرتبطة بالمجال</h3>
      ${
        topImprovements.length
          ? `<ul class="print-report-list">${topImprovements.map(item => `<li>${item}</li>`).join("")}</ul>`
          : `<p>لا توجد تحسينات مسجلة لهذا المجال حتى الآن.</p>`
      }
    </div>

    <div class="print-report-section">
      <h3>رابعًا: الشواهد الداعمة</h3>
      ${
        topEvidence.length
          ? `<ul class="print-report-list">${topEvidence.map(item => `<li>${item}</li>`).join("")}</ul>`
          : `<p>لا توجد شواهد مرفوعة لهذا المجال حتى الآن.</p>`
      }
    </div>

    <div class="print-report-section">
      <h3>خامسًا: القراءة التربوية الختامية</h3>
      <p>
        يظهر ${domainTitle} مستوى أداء يبلغ ${avgCurrent}%، وهو ما يعكس مستوى ${readinessText} في التقدم،
        مع الحاجة إلى الاستمرار في دعم المؤشرات ذات الأولوية، ورفع جودة التوثيق بالشواهد،
        وتعزيز اكتمال التحسينات المرتبطة بالمؤشرات المستهدفة.
      </p>
    </div>

    <div class="print-report-footer">
      تم إنشاء هذا التقرير من منصة مشروع التميز المدرسي<br>
      © 2026 حامد العبيدي | v1.0.0 Stable
    </div>
  `;

  reportEl.style.display = "block";
  currentPrintableReportMode = domainKey;
}

async function previewDomainReport(domainKey) {
  await buildPrintableDomainReport(domainKey);
  const reportEl = document.getElementById("printableProjectReport");
  if (reportEl) {
    reportEl.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

async function printCurrentDomainOrProjectReport() {
  if (currentPrintableReportMode === "project") {
    await buildPrintableProjectReport();
  } else {
    await buildPrintableDomainReport(currentPrintableReportMode);
  }

  setTimeout(() => {
    window.print();
  }, 250);
}

let smartAlertsData = [];
let activeAlertFilter = "all";
let activeAlertStatusFilter = "all";
let alertStateMap = {};
let domainInsightsData = [];


function getPriorityLabel(priority) {
  if (priority === "critical") return "حرج";
  if (priority === "high") return "عالٍ";
  if (priority === "medium") return "متابعة";
  return "تحليل";
}

function getAlertStatusLabel(status) {
  if (status === "in_progress") return "قيد المعالجة";
  if (status === "resolved") return "تمت المعالجة";
  if (status === "deferred") return "مؤجل";
  if (status === "leader_action") return "يتطلب تدخلًا مباشرًا من قائد المدرسة";
  return "جديد";
}

function getNowUtcPlus3Iso() {
  const now = new Date();
  const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
  const utcPlus3 = new Date(utcMs + (3 * 60 * 60000));
  return utcPlus3.toISOString();
}

function formatUtcPlus3Date(isoString) {
  if (!isoString) return "-";

  const date = new Date(isoString);
  const utcMs = date.getTime() + (date.getTimezoneOffset() * 60000);
  const utcPlus3 = new Date(utcMs + (3 * 60 * 60000));

  return utcPlus3.toLocaleString("ar-SA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function getAlertAgeDays(createdAt) {
  if (!createdAt) return 0;

  const created = new Date(createdAt);
  const now = new Date();

  const createdUtcMs = created.getTime() + (created.getTimezoneOffset() * 60000);
  const nowUtcMs = now.getTime() + (now.getTimezoneOffset() * 60000);

  const createdPlus3 = createdUtcMs + (3 * 60 * 60000);
  const nowPlus3 = nowUtcMs + (3 * 60 * 60000);

  const diffMs = nowPlus3 - createdPlus3;
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

async function loadAlertStates() {
  const snapshot = await getDocs(collection(db, "excellence_alert_states"));
  alertStateMap = {};

  snapshot.forEach((docItem) => {
    const data = docItem.data();
    alertStateMap[docItem.id] = {
      status: data.status || "new",
      createdAt: data.createdAt || "",
      updatedAt: data.updatedAt || ""
    };
  });
}

async function saveAlertState(alertId, status) {
  const nowIso = getNowUtcPlus3Iso();
  const existing = alertStateMap[alertId];

  await setDoc(doc(db, "excellence_alert_states", alertId), {
    status,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso
  });

  alertStateMap[alertId] = {
    status,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso
  };
}

function enrichAlertsWithState(alerts) {
  const nowIso = getNowUtcPlus3Iso();

  return alerts.map((item) => {
    const saved = alertStateMap[item.id];

    return {
      ...item,
      status: saved?.status || "new",
      createdAt: saved?.createdAt || nowIso,
      updatedAt: saved?.updatedAt || nowIso,
      ageDays: getAlertAgeDays(saved?.createdAt || nowIso)
    };
  });
}

function buildDomainInsights(indicatorsSnapshot) {
  const domainBuckets = {};

  indicatorsSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const domain = data.domain || "غير محدد";
    const currentValue = Number(data.currentValue || 0);
    const status = String(data.status || "");

    if (!domainBuckets[domain]) {
      domainBuckets[domain] = {
        values: [],
        needsFollowUp: 0,
        indicatorsCount: 0
      };
    }

    domainBuckets[domain].values.push(currentValue);
    domainBuckets[domain].indicatorsCount += 1;

    if (status.includes("يحتاج")) {
      domainBuckets[domain].needsFollowUp += 1;
    }
  });

  const insights = [];

  Object.entries(domainBuckets).forEach(([domain, bucket]) => {
    const avg = bucket.values.length
      ? Math.round(bucket.values.reduce((sum, value) => sum + value, 0) / bucket.values.length)
      : 0;

    if (avg < 70 || bucket.needsFollowUp > 0) {
      let priorityText = "متابعة";
      if (avg < 60 || bucket.needsFollowUp >= 2) {
        priorityText = "عالٍ";
      }

      insights.push({
        domain,
        avg,
        needsFollowUp: bucket.needsFollowUp,
        indicatorsCount: bucket.indicatorsCount,
        priorityText,
        summary: `متوسط الأداء الحالي في المجال يبلغ ${avg}%، ويوجد ${bucket.needsFollowUp} مؤشر بحاجة إلى متابعة من أصل ${bucket.indicatorsCount} مؤشر.`,
        action: `يوصى بمراجعة مؤشرات المجال، وترتيب الأولويات، والبدء بالمؤشرات الأشد احتياجًا داخل ${domain}.`
      });
    }
  });

  return insights.sort((a, b) => a.avg - b.avg);
}

async function buildInitialSmartAlerts() {
  const [
    indicatorsSnapshot,
    evidenceSnapshot,
    improvementsSnapshot
  ] = await Promise.all([
    getDocs(collection(db, "excellence_indicators")),
    getDocs(collection(db, "excellence_evidence")),
    getDocs(collection(db, "excellence_improvements"))
  ]);

  domainInsightsData = buildDomainInsights(indicatorsSnapshot);

  const alerts = [];

  const evidenceCountMap = {};
  const improvementsCountMap = {};
  const completedImprovementsMap = {};
  const inProgressImprovementsMap = {};

  evidenceSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const key = normalizeIndicatorName(data.indicatorName);
    if (!key) return;
    evidenceCountMap[key] = (evidenceCountMap[key] || 0) + 1;
  });

  improvementsSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const key = normalizeIndicatorName(data.indicatorName);
    if (!key) return;

    improvementsCountMap[key] = (improvementsCountMap[key] || 0) + 1;

    const status = normalizeIndicatorName(data.status);
    if (status === "مكتمل") {
      completedImprovementsMap[key] = (completedImprovementsMap[key] || 0) + 1;
    } else if (status === "جارٍ التنفيذ" || status === "مكتمل جزئيًا") {
      inProgressImprovementsMap[key] = (inProgressImprovementsMap[key] || 0) + 1;
    }
  });

  indicatorsSnapshot.forEach((docItem) => {
    const data = docItem.data();
    const name = normalizeIndicatorName(data.name);
    const domain = data.domain || "غير محدد";
    const status = String(data.status || "");
    const currentValue = Number(data.currentValue || 0);
    const targetValue = Number(data.targetValue || 100);
    const notes = data.notes || "";

    const evidenceCount = evidenceCountMap[name] || 0;
    const improvementsCount = improvementsCountMap[name] || 0;
    const completedCount = completedImprovementsMap[name] || 0;
    const inProgressCount = inProgressImprovementsMap[name] || 0;

    const gaps = [];
    const reasons = [];
    const actions = [];
    const tags = [name];
    let priority = "medium";

    if (status.includes("يحتاج") && evidenceCount === 0) {
      gaps.push("لا يوجد له شاهد داعم");
      reasons.push("ضعف التوثيق يقلل من موثوقية تفسير التقدم أو التعثر");
      actions.push("أضف شاهدًا نوعيًا مرتبطًا بالمؤشر");
      tags.push("شاهد ناقص");
      priority = "critical";
    }

    if (status.includes("يحتاج") && improvementsCount === 0) {
      gaps.push("لا توجد له خطة تحسين");
      reasons.push("غياب التحسين المرتبط بالمؤشر يعني أن المعالجة التنفيذية غير مفعلة بالشكل المطلوب");
      actions.push("أنشئ تحسينًا مباشرًا للمؤشر وحدد المسؤول والحالة ونسبة التنفيذ");
      tags.push("تحسين ناقص");
      priority = "critical";
    }

    if (
      improvementsCount > 0 &&
      completedCount === 0 &&
      inProgressCount > 0 &&
      currentValue < (targetValue - 10)
    ) {
      gaps.push("الأثر التنفيذي ما يزال محدودًا");
      reasons.push("وجود تحسينات غير مكتملة أو غير كافية لم ينعكس بعد على قيمة المؤشر");
      actions.push("راجع جودة التنفيذ وارفع شاهد أثر وحدث حالة التحسين");
      tags.push("أثر محدود");
      if (priority !== "critical") priority = "high";
    }

    if (targetValue - currentValue <= 5 && currentValue < targetValue) {
      gaps.push("قريب من المستهدف");
      reasons.push("الفجوة المتبقية صغيرة ويمكن إغلاقها بدعم تنفيذي أو توثيقي محدود");
      actions.push("أضف متابعة قصيرة أو شاهدًا نوعيًا أو استكمل التحسين القائم");
      tags.push("فرصة سريعة");
      if (priority !== "critical" && priority !== "high") priority = "medium";
    }

    if (!gaps.length) return;

    const uniqueTags = [...new Set(tags)];
    const uniqueReasons = [...new Set(reasons)];
    const uniqueActions = [...new Set(actions)];

    let title = `المؤشر ${name} يحتاج معالجة`;
    if (gaps.length >= 2) {
      title = `المؤشر ${name} يحتاج معالجة متعددة`;
    } else if (gaps[0] === "لا يوجد له شاهد داعم") {
      title = `المؤشر ${name} يحتاج شاهدًا داعمًا`;
    } else if (gaps[0] === "لا توجد له خطة تحسين") {
      title = `المؤشر ${name} يحتاج خطة تحسين`;
    } else if (gaps[0] === "الأثر التنفيذي ما يزال محدودًا") {
      title = `المؤشر ${name} يحتاج رفع الأثر التنفيذي`;
    } else if (gaps[0] === "قريب من المستهدف") {
      title = `المؤشر ${name} قريب من المستهدف`;
    }

    const summary =
      gaps.length >= 2
        ? `المؤشر مصنف على أنه يحتاج متابعة، وتوجد عليه عدة فجوات تتطلب معالجة متكاملة داخل المنصة.`
        : `المؤشر مصنف على أنه يحتاج متابعة، وتوجد عليه فجوة رئيسة تحتاج إلى إجراء مباشر.`;

    const reasonText = uniqueReasons.join("، و");
    const actionText = uniqueActions.join("، ثم ");

    alerts.push({
      id: `merged-${name}`,
      title,
      domain,
      priority,
      type: "merged",
      summary,
      notes,
      reason: reasonText,
      action: actionText,
      gaps,
      tags: uniqueTags
    });
  });

  if (!alerts.length) {
    alerts.push({
      id: "stable-platform",
      title: "لا توجد تنبيهات حرجة حاليًا",
      domain: "عام",
      priority: "insight",
      type: "insight",
      summary: "المنصة لا ترصد في الوقت الحالي تنبيهات حرجة وفق القواعد الحالية.",
      reason: "هذا يعني أن المؤشرات المسجلة لا تحتوي على فجوات ظاهرة كبيرة من ناحية الشواهد والتحسينات والمتابعة.",
      action: "استمر في التحديث الدوري ورفع الشواهد وتسجيل التحسينات للحفاظ على استقرار الأداء.",
      tags: ["استقرار", "تحليل عام"]
    });
  }

  return alerts;
}

function updateSmartAlertsCounters(alerts) {
  const critical = alerts.filter(item => item.priority === "critical").length;
  const high = alerts.filter(item => item.priority === "high").length;
  const medium = alerts.filter(item => item.priority === "medium").length;
  const insight = alerts.filter(item => item.priority === "insight").length;

  const criticalEl = document.getElementById("criticalAlertCount");
  const highEl = document.getElementById("highAlertCount");
  const mediumEl = document.getElementById("mediumAlertCount");
  const insightEl = document.getElementById("insightAlertCount");

  if (criticalEl) criticalEl.textContent = critical;
  if (highEl) highEl.textContent = high;
  if (mediumEl) mediumEl.textContent = medium;
  if (insightEl) insightEl.textContent = insight;
}

function renderDomainInsights() {
  const container = document.getElementById("domainInsightsList");
  if (!container) return;

  container.innerHTML = "";

  if (!domainInsightsData.length) {
    container.innerHTML = `<div class="mini-card"><p>لا توجد مجالات متعثرة حاليًا.</p></div>`;
    return;
  }

  domainInsightsData.forEach((item) => {
    const card = document.createElement("div");
    card.className = "domain-insight-card";
    card.innerHTML = `
      <h4>مجال ${item.domain}</h4>
      <p>${item.summary}</p>
      <p><strong>الإجراء المقترح:</strong> ${item.action}</p>
      <div class="domain-insight-meta">
        <span>متوسط المجال: ${item.avg}%</span>
        <span>يحتاج متابعة: ${item.needsFollowUp}</span>
        <span>عدد المؤشرات: ${item.indicatorsCount}</span>
        <span>الأولوية: ${item.priorityText}</span>
      </div>
    `;
    container.appendChild(card);
  });
}

function renderSmartAlerts() {
  const container = document.getElementById("smartAlertsList");
  if (!container) return;

  let filteredAlerts = enrichAlertsWithState(smartAlertsData);

  if (activeAlertFilter !== "all") {
    filteredAlerts = filteredAlerts.filter(item => item.priority === activeAlertFilter);
  }

  if (activeAlertStatusFilter !== "all") {
    filteredAlerts = filteredAlerts.filter(item => item.status === activeAlertStatusFilter);
  }

  updateSmartAlertsCounters(enrichAlertsWithState(smartAlertsData));
  container.innerHTML = "";

  if (!filteredAlerts.length) {
    container.innerHTML = `<div class="mini-card"><p>لا توجد تنبيهات ضمن هذا التصنيف أو الحالة حاليًا.</p></div>`;
    return;
  }

  filteredAlerts.forEach((alertItem) => {
    const card = document.createElement("div");
    card.className = `smart-alert-card ${alertItem.priority}`;
    card.innerHTML = `
      <div class="smart-alert-head">
        <h4>${alertItem.title}</h4>
        <span class="smart-alert-badge ${alertItem.priority}">${getPriorityLabel(alertItem.priority)}</span>
      </div>

      <div class="smart-alert-status-row">
        <span class="smart-alert-domain">${alertItem.domain}</span>
        <span class="smart-alert-status-badge ${alertItem.status}">${getAlertStatusLabel(alertItem.status)}</span>
      </div>

      <p>${alertItem.summary}</p>

      ${alertItem.notes ? `
  <div class="smart-alert-action">
    <strong>ملاحظات المؤشر</strong>
    <span>${alertItem.notes}</span>
  </div>
` : ""}

      ${alertItem.gaps && alertItem.gaps.length ? `
  <div class="smart-alert-reason">
    <strong>الفجوات</strong>
    <span>${alertItem.gaps.join("، ")}</span>
  </div>
` : ""}


      <div class="smart-alert-reason">
        <strong>سبب التنبيه</strong>
        <span>${alertItem.reason}</span>
      </div>

      <div class="smart-alert-action">
        <strong>الإجراء المقترح</strong>
        <span>${alertItem.action}</span>
      </div>

      <div class="smart-alert-meta">
        ${(alertItem.tags || []).map(tag => `<span>${tag}</span>`).join("")}
        <span>ظهر: ${formatUtcPlus3Date(alertItem.createdAt)}</span>
        <span>آخر تحديث: ${formatUtcPlus3Date(alertItem.updatedAt)}</span>
        <span>العمر: ${alertItem.ageDays} يوم</span>
      </div>

      <div class="smart-alert-actions">
  <button
    type="button"
    onclick="window.fillImprovementFromAlert('${String(alertItem.domain).replace(/'/g, "\\'")}', '${String(alertItem.title).replace(/'/g, "\\'")}')">
    إنشاء تحسين
  </button>

  <button
    type="button"
    class="secondary"
    onclick="window.fillUpdateFromAlert('${String(alertItem.domain).replace(/'/g, "\\'")}', '${String(alertItem.title).replace(/'/g, "\\'")}')">
    تسجيل متابعة
  </button>
</div>

      <div style="margin-top:12px;">
        <select class="smart-alert-status-select" onchange="changeAlertStatus('${alertItem.id}', this.value)">
          <option value="new" ${alertItem.status === "new" ? "selected" : ""}>جديد</option>
          <option value="in_progress" ${alertItem.status === "in_progress" ? "selected" : ""}>قيد المعالجة</option>
          <option value="deferred" ${alertItem.status === "deferred" ? "selected" : ""}>مؤجل</option>
          <option value="resolved" ${alertItem.status === "resolved" ? "selected" : ""}>تمت المعالجة</option>
          <option value="leader_action" ${alertItem.status === "leader_action" ? "selected" : ""}>يتطلب تدخلًا مباشرًا من قائد المدرسة</option>
        </select>
      </div>
    `;
    container.appendChild(card);
  });
}

async function loadSmartAlerts() {
  await loadAlertStates();
  smartAlertsData = await buildInitialSmartAlerts();
  renderDomainInsights();
  renderSmartAlerts();
}

window.changeAlertStatus = async function(alertId, status) {
  try {
    await saveAlertState(alertId, status);
    renderSmartAlerts();
  } catch (error) {
    console.error("خطأ في تحديث حالة التنبيه:", error);
  }
};

function initSmartAlertsFilter() {
  const priorityButtons = document.querySelectorAll(".alert-filter-btn");
  priorityButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      priorityButtons.forEach(item => item.classList.remove("active"));
      btn.classList.add("active");
      activeAlertFilter = btn.getAttribute("data-alert-filter") || "all";
      renderSmartAlerts();
    });
  });

  const statusButtons = document.querySelectorAll(".alert-status-btn");
  statusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      statusButtons.forEach(item => item.classList.remove("active"));
      btn.classList.add("active");
      activeAlertStatusFilter = btn.getAttribute("data-alert-status") || "all";
      renderSmartAlerts();
    });
  });
}

function initSmartAlertsActions() {
  if (window.smartAlertsActionsInitialized) return;
  window.smartAlertsActionsInitialized = true;

  document.addEventListener("click", (e) => {
    const improvementBtn = e.target.closest(".create-improvement-btn");
    if (improvementBtn) {
      e.preventDefault();
      e.stopPropagation();

      const domain = improvementBtn.dataset.domain || "";
      const title = improvementBtn.dataset.title || "";

      if (typeof window.fillImprovementFromAlert === "function") {
        window.fillImprovementFromAlert(domain, title);
      } else {
        console.error("fillImprovementFromAlert is not defined");
      }
      return;
    }

    const updateBtn = e.target.closest(".create-update-btn");
    if (updateBtn) {
      e.preventDefault();
      e.stopPropagation();

      const domain = updateBtn.dataset.domain || "";
      const title = updateBtn.dataset.title || "";

      if (typeof window.fillUpdateFromAlert === "function") {
        window.fillUpdateFromAlert(domain, title);
      } else {
        console.error("fillUpdateFromAlert is not defined");
      }
    }
  });
}

window.fillImprovementFromAlert = function(domain, title) {
  const domainEl = document.getElementById("improvementDomain");
  const titleEl = document.getElementById("improvementTitle");

  if (domainEl) domainEl.value = domain;
  if (titleEl) titleEl.value = title;

  const allSections = document.querySelectorAll("[data-page-section]");
  allSections.forEach((section) => {
    section.style.display = "none";
  });

  const homeExtras = [
    document.querySelector(".kpi-grid"),
    document.querySelector(".performance-panel"),
    document.querySelector(".donut-panel")
  ];
  homeExtras.forEach((item) => {
    if (item) item.style.display = "none";
  });

  const improvementsSection = document.getElementById("improvementsSection");
  if (improvementsSection) {
    improvementsSection.style.display = "block";
    improvementsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.querySelectorAll(".sidebar-menu a").forEach((item) => item.classList.remove("active"));
  const targetLink = document.querySelector('.sidebar-menu a[data-section="improvementsSection"]');
  if (targetLink) targetLink.classList.add("active");
};

window.fillUpdateFromAlert = function(domain, title) {
  const domainEl = document.getElementById("updateDomain");
  const titleEl = document.getElementById("updateTitle");
  const relatedTypeEl = document.getElementById("updateRelatedType");

  if (domainEl) domainEl.value = domain;
  if (titleEl) titleEl.value = `متابعة: ${title}`;
  if (relatedTypeEl) relatedTypeEl.value = "متابعة تنفيذ";

  const allSections = document.querySelectorAll("[data-page-section]");
  allSections.forEach((section) => {
    section.style.display = "none";
  });

  const homeExtras = [
    document.querySelector(".kpi-grid"),
    document.querySelector(".performance-panel"),
    document.querySelector(".donut-panel")
  ];
  homeExtras.forEach((item) => {
    if (item) item.style.display = "none";
  });

  const updatesSection = document.getElementById("updatesSection");
  if (updatesSection) {
    updatesSection.style.display = "block";
    updatesSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.querySelectorAll(".sidebar-menu a").forEach((item) => item.classList.remove("active"));
  const targetLink = document.querySelector('.sidebar-menu a[data-section="updatesSection"]');
  if (targetLink) targetLink.classList.add("active");
};

window.printImprovementCard = async function(improvementId) {
  try {
    const snapshot = await getDocs(collection(db, "excellence_improvements"));
    let improvementData = null;

    snapshot.forEach((docItem) => {
      if (docItem.id === improvementId) {
        improvementData = docItem.data();
      }
    });

    if (!improvementData) {
      alert("تعذر العثور على بيانات التحسين");
      return;
    }

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
      <head>
        <meta charset="UTF-8" />
        <title>طباعة التحسين</title>
        <style>
          body{
            font-family: Tahoma, Arial, sans-serif;
            direction: rtl;
            padding: 40px;
            color: #16332b;
            background: #fff;
          }

          .print-card{
            border: 1px solid #dceae5;
            border-radius: 18px;
            padding: 24px;
          }

          h2{
            margin: 0 0 18px;
            color: #0f5c4d;
            font-size: 26px;
          }

          .meta{
            display: grid;
            grid-template-columns: repeat(2, minmax(0,1fr));
            gap: 10px;
            margin-bottom: 18px;
          }

          .meta div{
            background: #f4fbf8;
            border: 1px solid #dceae5;
            border-radius: 12px;
            padding: 10px 12px;
            font-size: 14px;
          }

          p{
            font-size: 15px;
            line-height: 2;
            margin: 10px 0;
          }

          .signatures{
            display: grid;
            grid-template-columns: repeat(2, minmax(0,1fr));
            gap: 20px;
            margin-top: 40px;
          }

          .signature-box{
            border-top: 1px solid #9fb8b0;
            padding-top: 10px;
            font-size: 14px;
            color: #46645c;
          }

          @media print{
            body{
              padding: 0;
            }
          }
        </style>
      </head>
      <body onload="window.print(); window.close();">
        <div class="print-card">
          <h2>نموذج متابعة تحسين</h2>

          <div class="meta">
            <div><strong>عنوان التحسين:</strong> ${improvementData.title || "-"}</div>
            <div><strong>المجال:</strong> ${improvementData.domain || "-"}</div>
            <div><strong>المؤشر المرتبط:</strong> ${improvementData.indicatorName || "-"}</div>
            <div><strong>المسؤول:</strong> ${improvementData.owner || "-"}</div>
            <div><strong>الحالة:</strong> ${improvementData.status || "-"}</div>
            <div><strong>نسبة التنفيذ:</strong> ${improvementData.progress ?? 0}%</div>
            <div><strong>تاريخ البدء:</strong> ${improvementData.startDate || "-"}</div>
            <div><strong>التاريخ المستهدف:</strong> ${improvementData.targetDate || "-"}</div>
          </div>

          <p><strong>وصف التحسين:</strong> ${improvementData.description || "-"}</p>
<p><strong>ملاحظة المتابعة:</strong> ${improvementData.followUpNote || "-"}</p>

<div class="evidence-image-box">
  ${improvementData.evidenceLink
    ? `<img src="${improvementData.evidenceLink}" alt="صورة شاهد التحسين">`
    : `<span>صورة شاهد التحسين</span>`}
</div>

          <div class="signatures">
            <div class="signature-box">منسق التميز / التوقيع</div>
            <div class="signature-box">قائد المدرسة / التوقيع</div>
          </div>
        </div>
      </body>
      </html>
    `);

    printWindow.document.close();
  } catch (error) {
    console.error("خطأ في طباعة التحسين:", error);
    alert("حدث خطأ أثناء تجهيز الطباعة");
  }
};

window.deleteImprovementCard = async function(improvementId) {
  const confirmed = confirm("هل أنت متأكد من حذف هذا التحسين؟");
  if (!confirmed) return;

  try {
    await deleteDoc(doc(db, "excellence_improvements", improvementId));
    await loadImprovements();
    await loadImprovementsStatus();
    await loadLiveDomainsDashboard();
    await loadReports();
    await loadSmartAlerts();
  } catch (error) {
    console.error("خطأ في حذف التحسين:", error);
    alert("حدث خطأ أثناء حذف التحسين");
  }
};

window.printEvidenceCard = async function(evidenceId) {
  try {
    const snapshot = await getDocs(collection(db, "excellence_evidence"));
    let evidenceData = null;

    snapshot.forEach((docItem) => {
      if (docItem.id === evidenceId) {
        evidenceData = docItem.data();
      }
    });

    if (!evidenceData) {
      alert("تعذر العثور على بيانات الشاهد");
      return;
    }

    const printWindow = window.open("", "_blank", "width=900,height=700");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
      <head>
        <meta charset="UTF-8" />
        <title>طباعة الشاهد</title>
        <style>
          body{
            font-family: Tahoma, Arial, sans-serif;
            direction: rtl;
            padding: 40px;
            color: #16332b;
            background: #fff;
          }

          .print-card{
            border: 1px solid #dceae5;
            border-radius: 18px;
            padding: 24px;
          }

          h2{
            margin: 0 0 18px;
            color: #0f5c4d;
            font-size: 26px;
          }

          .meta{
            display: grid;
            grid-template-columns: repeat(2, minmax(0,1fr));
            gap: 10px;
            margin-bottom: 18px;
          }

          .meta div{
            background: #f4fbf8;
            border: 1px solid #dceae5;
            border-radius: 12px;
            padding: 10px 12px;
            font-size: 14px;
          }

          p{
            font-size: 15px;
            line-height: 2;
            margin: 10px 0;
          }

          .signatures{
            display: grid;
            grid-template-columns: repeat(2, minmax(0,1fr));
            gap: 20px;
            margin-top: 40px;
          }

          .signature-box{
            border-top: 1px solid #9fb8b0;
            padding-top: 10px;
            font-size: 14px;
            color: #46645c;
          }

          @media print{
            body{
              padding: 0;
            }
          }
        </style>
      </head>
      <body onload="window.print(); window.close();">
        <div class="print-card">
          <h2>نموذج طباعة شاهد</h2>

          <div class="meta">
            <div><strong>عنوان الشاهد:</strong> ${evidenceData.title || "-"}</div>
            <div><strong>المجال:</strong> ${evidenceData.domain || "-"}</div>
            <div><strong>المؤشر المرتبط:</strong> ${evidenceData.indicatorName || "-"}</div>
            <div><strong>نوع الشاهد:</strong> ${evidenceData.type || "-"}</div>
            <div><strong>المسؤول:</strong> ${evidenceData.owner || "-"}</div>
            <div><strong>التاريخ:</strong> ${evidenceData.date || "-"}</div>
          </div>

          <p><strong>وصف الشاهد:</strong> ${evidenceData.description || "-"}</p>
          <div class="evidence-image-box">
  ${
    evidenceData.link
      ? `<img src="${evidenceData.link}" alt="صورة الشاهد">`
      : `<span>صورة الشاهد</span>`
  }
</div>

          <div class="signatures">
            <div class="signature-box">منسق التميز / التوقيع</div>
            <div class="signature-box">قائد المدرسة / التوقيع</div>
          </div>
        </div>
      </body>
      </html>
    `);

    printWindow.document.close();
  } catch (error) {
    console.error("خطأ في طباعة الشاهد:", error);
    alert("حدث خطأ أثناء تجهيز طباعة الشاهد");
  }
};

window.deleteEvidenceCard = async function(evidenceId) {
  const confirmed = confirm("هل أنت متأكد من حذف هذا الشاهد؟");
  if (!confirmed) return;

  try {
    await deleteDoc(doc(db, "excellence_evidence", evidenceId));
    await loadEvidence();
    await loadEvidenceStatus();
    await loadLiveDomainsDashboard();
    await loadReports();
    await loadSmartAlerts();
  } catch (error) {
    console.error("خطأ في حذف الشاهد:", error);
    alert("حدث خطأ أثناء حذف الشاهد");
  }
};

window.exportImprovementToWord = async function(improvementId) {
  try {
    const docRef = doc(db, "excellence_improvements", improvementId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      alert("تعذر العثور على بيانات التحسين");
      return;
    }

    const improvementData = docSnap.data();

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>تصدير تحسين</title>
        <style>
          body{
            font-family: Tahoma, Arial, sans-serif;
            direction: rtl;
            padding: 30px;
            color: #16332b;
            background: #ffffff;
          }
          .card{
            border: 1px solid #dceae5;
            border-radius: 18px;
            padding: 24px;
          }
          h2{
            color: #0f5c4d;
            margin: 0 0 20px;
            font-size: 26px;
          }
          .meta{
            display: grid;
            grid-template-columns: repeat(2, minmax(0,1fr));
            gap: 10px;
            margin-bottom: 18px;
          }
          .meta div{
            background: #f4fbf8;
            border: 1px solid #dceae5;
            border-radius: 12px;
            padding: 10px 12px;
            font-size: 14px;
          }
          p{
            font-size: 15px;
            line-height: 2;
            margin: 10px 0;
          }
          a{
            color: #1756a9;
            text-decoration: none;
          }
        </style>
      </head>
      <body>
        <div class="card">
          <h2>نموذج متابعة تحسين</h2>

          <div class="meta">
            <div><strong>عنوان التحسين:</strong> ${improvementData.title || "-"}</div>
            <div><strong>المجال:</strong> ${improvementData.domain || "-"}</div>
            <div><strong>المؤشر المرتبط:</strong> ${improvementData.indicatorName || "-"}</div>
            <div><strong>المسؤول:</strong> ${improvementData.owner || "-"}</div>
            <div><strong>الحالة:</strong> ${improvementData.status || "-"}</div>
            <div><strong>نسبة التنفيذ:</strong> ${improvementData.progress ?? 0}%</div>
            <div><strong>تاريخ البدء:</strong> ${improvementData.startDate || "-"}</div>
            <div><strong>التاريخ المستهدف:</strong> ${improvementData.targetDate || "-"}</div>
          </div>

          <p><strong>وصف التحسين:</strong> ${improvementData.description || "-"}</p>
          <p><strong>ملاحظة المتابعة:</strong> ${improvementData.followUpNote || "-"}</p>
          <div class="evidence-image-box">
  ${
    improvementData.evidenceLink
      ? `<img src="${improvementData.evidenceLink}" alt="صورة شاهد التحسين">`
      : `<span>صورة شاهد التحسين</span>`
  }
</div>
    `;

    const blob = new Blob(['\ufeff', htmlContent], {
      type: "application/msword"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `تحسين-${(improvementData.title || "بدون-عنوان").replace(/[\\/:*?"<>|]/g, "-")}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("خطأ في تصدير التحسين إلى Word:", error);
    alert("حدث خطأ أثناء تصدير التحسين");
  }
};

async function exportProjectReportToWord() {
  try {
    const reportAcademicYearHead = document.getElementById("reportAcademicYearHead");
    const academicYear = document.getElementById("academicYearCard")?.textContent?.trim() || "-";
    if (reportAcademicYearHead) {
      reportAcademicYearHead.textContent = academicYear;
    }

    await buildPrintableProjectReport();

    const reportContent =
      document.getElementById("printableProjectReport")?.innerHTML || "";

    const htmlContent = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office"
            xmlns:w="urn:schemas-microsoft-com:office:word"
            xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8">
        <title>تقرير مشروع التميز المدرسي</title>
        <style>
          body{
            font-family: Tahoma, Arial, sans-serif;
            direction: rtl;
            padding: 30px;
            color: #16332b;
            background: #ffffff;
          }
          .print-report-header{
            text-align:center;
            margin-bottom:22px;
            padding-bottom:16px;
            border-bottom:2px solid #e3efeb;
          }
          .print-report-header h2{
            color:#0f5c4d;
            font-size:28px;
            margin-bottom:10px;
          }
          .print-report-header p{
            color:#5c756d;
            font-size:14px;
            line-height:1.9;
          }
          .print-report-section{
            margin-bottom:20px;
          }
          .print-report-section h3{
            color:#0f5c4d;
            font-size:20px;
            margin-bottom:10px;
          }
          .print-report-section p,
          .print-report-section li{
            color:#27453c;
            font-size:15px;
            line-height:2;
          }
          .print-report-list{
            padding-right:20px;
          }
          .print-report-meta{
            display:grid;
            grid-template-columns:repeat(2,minmax(0,1fr));
            gap:12px;
            margin-bottom:20px;
          }
          .print-report-meta .meta-box{
            background:#f4fbf8;
            border:1px solid #dceae5;
            border-radius:16px;
            padding:12px 14px;
          }
          .print-report-meta .meta-box strong{
            display:block;
            color:#0f5c4d;
            margin-bottom:6px;
          }
          .print-report-footer{
            margin-top:24px;
            padding-top:16px;
            border-top:2px solid #e3efeb;
            text-align:center;
            color:#5c756d;
            font-size:13px;
          }
          .report-letterhead{
            display:grid;
            grid-template-columns:1fr 1.2fr 1fr;
            gap:16px;
            align-items:center;
            padding:0 0 18px;
            margin-bottom:20px;
            border-bottom:2px solid #dceae5;
          }
          .report-letterhead-side{
            background:linear-gradient(180deg,#ffffff,#f4fbf8);
            border:1px solid #dceae5;
            border-radius:18px;
            padding:14px;
            text-align:center;
          }
          .report-letterhead-side h4{
            color:#0f5c4d;
            font-size:16px;
            margin-bottom:8px;
          }
          .report-letterhead-side p{
            color:#27453c;
            font-size:13px;
            line-height:1.8;
            margin:0;
          }
          .report-letterhead-center{
            text-align:center;
          }
          .report-letterhead-center h2{
            color:#0f5c4d;
            font-size:30px;
            margin-bottom:8px;
          }
          .report-letterhead-center p{
            color:#5c756d;
            font-size:14px;
            line-height:1.8;
          }
          .print-signatures{
            display:grid;
            grid-template-columns:repeat(3,minmax(0,1fr));
            gap:16px;
            margin-top:28px;
          }
          .print-signature-box{
            border:1px solid #dceae5;
            border-radius:18px;
            padding:18px 14px;
            background:#fafdfc;
            text-align:center;
          }
          .print-signature-box strong{
            display:block;
            color:#0f5c4d;
            margin-bottom:28px;
            font-size:15px;
          }
          .print-signature-line{
            border-top:1.5px solid #9fb8b0;
            margin-top:22px;
            padding-top:10px;
            color:#46645c;
            font-size:13px;
          }
        </style>
      </head>
      <body>
        ${reportContent}
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff', htmlContent], {
      type: "application/msword"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "تقرير-مشروع-التميز-المدرسي.doc";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("خطأ في تصدير التقرير إلى Word:", error);
    alert("حدث خطأ أثناء تصدير التقرير");
  }
}

function renderMainIndicatorsDonuts(indicatorsData) {
  const container = document.getElementById("mainIndicatorsDonutsGrid");
  if (!container || typeof Chart === "undefined") return;

  container.innerHTML = "";

  Object.keys(mainIndicatorDonutInstances).forEach((key) => {
    if (mainIndicatorDonutInstances[key]) {
      mainIndicatorDonutInstances[key].destroy();
      delete mainIndicatorDonutInstances[key];
    }
  });

  indicatorsData.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "main-indicator-donut-card";

    const canvasId = `mainIndicatorDonut${index}`;
    const totalValue = Math.min(100, Number(item.baseCurrent || 0) + Number(item.bonus || 0));

    card.innerHTML = `
      <h4>${item.label || "-"}</h4>
      <div class="main-indicator-donut-wrap">
        <canvas id="${canvasId}"></canvas>
        <div class="main-indicator-donut-center">
          <span>الإجمالي</span>
          <strong>${totalValue}%</strong>
        </div>
      </div>
      <div class="main-indicator-donut-note">زيادة: +${Number(item.bonus || 0)}%</div>
    `;

    container.appendChild(card);

    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const isFollowUp = followUpIndicatorNames.includes(item.label);

const gradient = ctx.createLinearGradient(0, 0, 180, 180);

if (isFollowUp) {
  gradient.addColorStop(0, "#ef6b6b");
  gradient.addColorStop(0.4, "#d64545");
  gradient.addColorStop(1, "#a61e1e");
} else {
  gradient.addColorStop(0, "#7fd7c3");
  gradient.addColorStop(0.4, "#24735f");
  gradient.addColorStop(1, "#0f7a63");
}

    mainIndicatorDonutInstances[canvasId] = new Chart(ctx, {
      type: "doughnut",
      data: {
        datasets: [
          {
            data: [totalValue, 100 - totalValue],
            backgroundColor: [
              gradient,
              "rgba(226,235,232,0.95)"
            ],
            borderWidth: 0,
            hoverOffset: 4,
            spacing: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "72%",
        animation: {
          duration: 1200,
          easing: "easeOutQuart"
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const current = context.dataIndex === 0 ? totalValue : 100 - totalValue;
                return context.dataIndex === 0
                  ? `الإجمالي بعد الزيادة: ${current}%`
                  : `المتبقي: ${current}%`;
              }
            }
          }
        }
      }
    });
  });
}

async function initDashboard() {
  try {
    await loadSettings();
    await loadIndicators();
    await loadImprovements();
    await loadImprovementsStatus();
    await loadEvidence();
    await loadEvidenceStatus();
    await loadUpdates();
    await loadSmartAlerts();
    await loadReports();
    await loadLiveDomainsDashboard();

    initSmartAlertsFilter();

    const saveImprovementBtn = document.getElementById("saveImprovementBtn");
    if (saveImprovementBtn) {
      saveImprovementBtn.addEventListener("click", saveImprovement);
    }

    const saveEvidenceBtn = document.getElementById("saveEvidenceBtn");
    if (saveEvidenceBtn) {
      saveEvidenceBtn.addEventListener("click", saveEvidence);
    }

    const saveUpdateBtn = document.getElementById("saveUpdateBtn");
    if (saveUpdateBtn) {
      saveUpdateBtn.addEventListener("click", saveUpdate);
    }

    const previewProjectReportBtn = document.getElementById("previewProjectReportBtn");
    if (previewProjectReportBtn) {
      previewProjectReportBtn.addEventListener("click", previewProjectReport);
    }

    const printProjectReportBtn = document.getElementById("printProjectReportBtn");
    if (printProjectReportBtn) {
      printProjectReportBtn.addEventListener("click", printProjectReport);
    }

    const exportProjectReportWordBtn = document.getElementById("exportProjectReportWordBtn");
    if (exportProjectReportWordBtn) {
      exportProjectReportWordBtn.addEventListener("click", exportProjectReportToWord);
    }

    const previewTeachingReportBtn = document.getElementById("previewTeachingReportBtn");
    if (previewTeachingReportBtn) {
      previewTeachingReportBtn.addEventListener("click", () => previewDomainReport("teaching"));
    }

    const previewLearningReportBtn = document.getElementById("previewLearningReportBtn");
    if (previewLearningReportBtn) {
      previewLearningReportBtn.addEventListener("click", () => previewDomainReport("learning"));
    }

    const previewStudentGuidanceReportBtn = document.getElementById("previewStudentGuidanceReportBtn");
    if (previewStudentGuidanceReportBtn) {
      previewStudentGuidanceReportBtn.addEventListener("click", () => previewDomainReport("studentGuidance"));
    }

    const previewSchoolActivitiesReportBtn = document.getElementById("previewSchoolActivitiesReportBtn");
    if (previewSchoolActivitiesReportBtn) {
      previewSchoolActivitiesReportBtn.addEventListener("click", () => previewDomainReport("schoolActivities"));
    }

    const previewContinuousDevelopmentReportBtn = document.getElementById("previewContinuousDevelopmentReportBtn");
    if (previewContinuousDevelopmentReportBtn) {
      previewContinuousDevelopmentReportBtn.addEventListener("click", () => previewDomainReport("continuousDevelopment"));
    }

    const printDomainReportBtn = document.getElementById("printDomainReportBtn");
    if (printDomainReportBtn) {
      printDomainReportBtn.addEventListener("click", printCurrentDomainOrProjectReport);
    }

  } catch (error) {
    console.error("خطأ في تحميل بيانات لوحة التميز:", error);
  }
}

function initSidebarNavigation() {
  const links = document.querySelectorAll(".sidebar-menu a");
  const sections = document.querySelectorAll("[data-page-section]");
  const submenuTriggers = document.querySelectorAll(".has-submenu");

  const homeExtras = [
    document.querySelector(".kpi-grid"),
    document.querySelector(".performance-panel"),
    document.querySelector(".donut-panel")
  ];

  function showHomeExtras() {
    homeExtras.forEach((item) => {
      if (item) item.style.display = "";
    });
  }

  function hideHomeExtras() {
    homeExtras.forEach((item) => {
      if (item) item.style.display = "none";
    });
  }

  submenuTriggers.forEach((trigger) => {
    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      const parentGroup = trigger.closest(".sidebar-group");
      if (parentGroup) {
        parentGroup.classList.toggle("open");
      }
    });
  });

  links.forEach((link) => {
    link.addEventListener("click", (e) => {
      if (link.classList.contains("has-submenu")) return;

      e.preventDefault();

      const targetId = link.getAttribute("data-section");
      const targetSection = document.getElementById(targetId);

      links.forEach((item) => item.classList.remove("active"));
      link.classList.add("active");

      sections.forEach((section) => {
        section.style.display = "none";
      });

      hideHomeExtras();

      if (targetSection) {
        targetSection.style.display = "block";

        if (targetId === "topSection") {
          showHomeExtras();
        }

        targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  hideHomeExtras();
  const defaultSection = document.getElementById("topSection");
  if (defaultSection) {
    defaultSection.style.display = "block";
    showHomeExtras();
  }
}

initDashboard();
initSidebarNavigation();
initSmartAlertsFilter();


function renderTeachingBarChart(labels, baseCurrentValues, bonusValues, targetValues) {
  teachingBarChartInstance = renderDomainComparisonBarChart(
    "teachingBarChart",
    teachingBarChartInstance,
    labels,
    baseCurrentValues,
    bonusValues,
    targetValues
  );
}



function renderTeachingSingleDonut(canvasId, valueId, value, colorMain, colorDark) {
  const canvas = document.getElementById(canvasId);
  const valueEl = document.getElementById(valueId);
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (teachingDonutInstances[canvasId]) {
    teachingDonutInstances[canvasId].destroy();
  }

  if (valueEl) {
    valueEl.textContent = `${value}%`;
  }

  const gradient = ctx.createLinearGradient(0, 0, 220, 220);
  gradient.addColorStop(0, colorMain);
  gradient.addColorStop(1, colorDark);

  teachingDonutInstances[canvasId] = new Chart(ctx, {
    type: "doughnut",
    data: {
      datasets: [
        {
          data: [value, 100 - value],
          backgroundColor: [
            gradient,
            "rgba(226,235,232,0.95)"
          ],
          borderWidth: 0,
          hoverOffset: 4,
          spacing: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      animation: {
        duration: 1400,
        easing: "easeOutQuart"
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const current = context.dataIndex === 0 ? value : 100 - value;
              return context.dataIndex === 0
                ? `نسبة التقدم: ${current}%`
                : `المتبقي: ${current}%`;
            }
          }
        }
      }
    }
  });
}

function renderTeachingDashboard() {
  const teachingData = [
    { label: "(2-1-1-1)", value: 70.50, target: 80, canvasId: "teachingDonut1", valueId: "teachingValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
    { label: "(2-1-1-3)", value: 74.25, target: 80, canvasId: "teachingDonut2", valueId: "teachingValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
    { label: "(2-1-1-10)", value: 74.25, target: 80, canvasId: "teachingDonut3", valueId: "teachingValue3", colorMain: "#10b981", colorDark: "#065f46" },
    { label: "(4-1-1-2)", value: 64.25, target: 75, canvasId: "teachingDonut4", valueId: "teachingValue4", colorMain: "#f59e0b", colorDark: "#92400e" },
    { label: "(2-2-1-1)", value: 69.75, target: 75, canvasId: "teachingDonut5", valueId: "teachingValue5", colorMain: "#ef4444", colorDark: "#991b1b" },
    { label: "(2-1-1-7)", value: 69.25, target: 75, canvasId: "teachingDonut6", valueId: "teachingValue6", colorMain: "#8b5cf6", colorDark: "#5b21b6" }
    
  ];

  const labels = teachingData.map(item => item.label);
  const currentValues = teachingData.map(item => item.value);
  const targetValues = teachingData.map(item => item.target);

  renderTeachingBarChart(labels, currentValues, targetValues);

  teachingData.forEach((item) => {
    renderTeachingSingleDonut(
      item.canvasId,
      item.valueId,
      item.value,
      item.colorMain,
      item.colorDark
    );
  });

  const overallValue = Math.round(
    (currentValues.reduce((sum, value) => sum + value, 0) / currentValues.length) * 100
  ) / 100;

  renderTeachingSingleDonut(
    "teachingMainDonut",
    "teachingMainValue",
    overallValue,
    "#7c3aed",
    "#4c1d95"
  );
}

function renderLearningBarChart(labels, currentValues, targetValues, highlightFlags = []) {
  learningBarChartInstance = renderDomainComparisonBarChart(
    "learningBarChart",
    learningBarChartInstance,
    labels,
    currentValues,
    targetValues,
    highlightFlags
  );
}

function renderLearningSingleDonut(canvasId, valueId, value, colorMain, colorDark) {
  const canvas = document.getElementById(canvasId);
  const valueEl = document.getElementById(valueId);
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (learningDonutInstances[canvasId]) {
    learningDonutInstances[canvasId].destroy();
  }

  if (valueEl) {
    valueEl.textContent = `${value}%`;
  }

  const gradient = ctx.createLinearGradient(0, 0, 220, 220);
  gradient.addColorStop(0, colorMain);
  gradient.addColorStop(1, colorDark);

  learningDonutInstances[canvasId] = new Chart(ctx, {
    type: "doughnut",
    data: {
      datasets: [
        {
          data: [value, 100 - value],
          backgroundColor: [
            gradient,
            "rgba(226,235,232,0.95)"
          ],
          borderWidth: 0,
          hoverOffset: 4,
          spacing: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      animation: {
        duration: 1400,
        easing: "easeOutQuart"
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const current = context.dataIndex === 0 ? value : 100 - value;
              return context.dataIndex === 0
                ? `نسبة التقدم: ${current}%`
                : `المتبقي: ${current}%`;
            }
          }
        }
      }
    }
  });
}

function renderLearningDashboard() {
  const learningData = [
    { label: "(3-2-1-6)", value: 69.50, target: 75, canvasId: "learningDonut1", valueId: "learningValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
    { label: "(3-1-1-1)", value: 68.32, target: 75, canvasId: "learningDonut2", valueId: "learningValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
    { label: "(3-1-1-2)", value: 62.95, target: 75, canvasId: "learningDonut3", valueId: "learningValue3", colorMain: "#10b981", colorDark: "#065f46" },
    { label: "(3-1-1-3)", value: 64.39, target: 75, canvasId: "learningDonut4", valueId: "learningValue4", colorMain: "#f59e0b", colorDark: "#92400e" }
  ];

  const labels = learningData.map(item => item.label);
  const currentValues = learningData.map(item => item.value);
  const targetValues = learningData.map(item => item.target);

  renderLearningBarChart(labels, currentValues, targetValues);

  learningData.forEach((item) => {
    renderLearningSingleDonut(
      item.canvasId,
      item.valueId,
      item.value,
      item.colorMain,
      item.colorDark
    );
  });

  const overallValue = Math.round(
    (currentValues.reduce((sum, value) => sum + value, 0) / currentValues.length) * 100
  ) / 100;

  renderLearningSingleDonut(
    "learningMainDonut",
    "learningMainValue",
    overallValue,
    "#7c3aed",
    "#4c1d95"
  );
}


function renderStudentGuidanceBarChart(labels, currentValues, targetValues, highlightFlags = []) {
  studentGuidanceBarChartInstance = renderDomainComparisonBarChart(
    "studentGuidanceBarChart",
    studentGuidanceBarChartInstance,
    labels,
    currentValues,
    targetValues,
    highlightFlags
  );
}

function renderStudentGuidanceSingleDonut(canvasId, valueId, value, colorMain, colorDark) {
  const canvas = document.getElementById(canvasId);
  const valueEl = document.getElementById(valueId);
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (studentGuidanceDonutInstances[canvasId]) {
    studentGuidanceDonutInstances[canvasId].destroy();
  }

  if (valueEl) {
    valueEl.textContent = `${value}%`;
  }

  const gradient = ctx.createLinearGradient(0, 0, 220, 220);
  gradient.addColorStop(0, colorMain);
  gradient.addColorStop(1, colorDark);

  studentGuidanceDonutInstances[canvasId] = new Chart(ctx, {
    type: "doughnut",
    data: {
      datasets: [
        {
          data: [value, 100 - value],
          backgroundColor: [
            gradient,
            "rgba(226,235,232,0.95)"
          ],
          borderWidth: 0,
          hoverOffset: 4,
          spacing: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      animation: {
        duration: 1400,
        easing: "easeOutQuart"
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const current = context.dataIndex === 0 ? value : 100 - value;
              return context.dataIndex === 0
                ? `نسبة التقدم: ${current}%`
                : `المتبقي: ${current}%`;
            }
          }
        }
      }
    }
  });
}

function renderStudentGuidanceDashboard() {
  const studentGuidanceData = [
    { label: "(1-2-1-5)", value: 72.25, target: 80, canvasId: "studentGuidanceDonut1", valueId: "studentGuidanceValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
    { label: "(1-3-1-2)", value: 66.75, target: 75, canvasId: "studentGuidanceDonut2", valueId: "studentGuidanceValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
    { label: "(3-2-1-5)", value: 67.50, target: 75, canvasId: "studentGuidanceDonut3", valueId: "studentGuidanceValue3", colorMain: "#10b981", colorDark: "#065f46" },
    { label: "(4-1-1-3)", value: 62.50, target: 75, canvasId: "studentGuidanceDonut4", valueId: "studentGuidanceValue4", colorMain: "#f59e0b", colorDark: "#92400e" }
  ];

  const labels = studentGuidanceData.map(item => item.label);
  const currentValues = studentGuidanceData.map(item => item.value);
  const targetValues = studentGuidanceData.map(item => item.target);

  renderStudentGuidanceBarChart(labels, currentValues, targetValues);

  studentGuidanceData.forEach((item) => {
    renderStudentGuidanceSingleDonut(
      item.canvasId,
      item.valueId,
      item.value,
      item.colorMain,
      item.colorDark
    );
  });

  const overallValue = Math.round(
    (currentValues.reduce((sum, value) => sum + value, 0) / currentValues.length) * 100
  ) / 100;

  renderStudentGuidanceSingleDonut(
    "studentGuidanceMainDonut",
    "studentGuidanceMainValue",
    overallValue,
    "#7c3aed",
    "#4c1d95"
  );
}

function renderSchoolActivitiesBarChart(labels, currentValues, targetValues, highlightFlags = []) {
  schoolActivitiesBarChartInstance = renderDomainComparisonBarChart(
    "schoolActivitiesBarChart",
    schoolActivitiesBarChartInstance,
    labels,
    currentValues,
    targetValues,
    highlightFlags
  );
}

function renderSchoolActivitiesSingleDonut(canvasId, valueId, value, colorMain, colorDark) {
  const canvas = document.getElementById(canvasId);
  const valueEl = document.getElementById(valueId);
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (schoolActivitiesDonutInstances[canvasId]) {
    schoolActivitiesDonutInstances[canvasId].destroy();
  }

  if (valueEl) {
    valueEl.textContent = `${value}%`;
  }

  const gradient = ctx.createLinearGradient(0, 0, 220, 220);
  gradient.addColorStop(0, colorMain);
  gradient.addColorStop(1, colorDark);

  schoolActivitiesDonutInstances[canvasId] = new Chart(ctx, {
    type: "doughnut",
    data: {
      datasets: [
        {
          data: [value, 100 - value],
          backgroundColor: [
            gradient,
            "rgba(226,235,232,0.95)"
          ],
          borderWidth: 0,
          hoverOffset: 4,
          spacing: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      animation: {
        duration: 1400,
        easing: "easeOutQuart"
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const current = context.dataIndex === 0 ? value : 100 - value;
              return context.dataIndex === 0
                ? `نسبة التقدم: ${current}%`
                : `المتبقي: ${current}%`;
            }
          }
        }
      }
    }
  });
}

function renderSchoolActivitiesDashboard() {
  const schoolActivitiesData = [
    { label: "(1-2-1-6)", value: 71.00, target: 80, canvasId: "schoolActivitiesDonut1", valueId: "schoolActivitiesValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
    { label: "(1-3-1-3)", value: 66.25, target: 75, canvasId: "schoolActivitiesDonut2", valueId: "schoolActivitiesValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
    { label: "(3-2-1-4)", value: 73.00, target: 80, canvasId: "schoolActivitiesDonut3", valueId: "schoolActivitiesValue3", colorMain: "#10b981", colorDark: "#065f46" }
  ];

  const labels = schoolActivitiesData.map(item => item.label);
  const currentValues = schoolActivitiesData.map(item => item.value);
  const targetValues = schoolActivitiesData.map(item => item.target);

  renderSchoolActivitiesBarChart(labels, currentValues, targetValues);

  schoolActivitiesData.forEach((item) => {
    renderSchoolActivitiesSingleDonut(
      item.canvasId,
      item.valueId,
      item.value,
      item.colorMain,
      item.colorDark
    );
  });

  const overallValue = Math.round(
    (currentValues.reduce((sum, value) => sum + value, 0) / currentValues.length) * 100
  ) / 100;

  renderSchoolActivitiesSingleDonut(
    "schoolActivitiesMainDonut",
    "schoolActivitiesMainValue",
    overallValue,
    "#7c3aed",
    "#4c1d95"
  );
}

function renderContinuousDevelopmentBarChart(labels, currentValues, targetValues, highlightFlags = []) {
  continuousDevelopmentBarChartInstance = renderDomainComparisonBarChart(
    "continuousDevelopmentBarChart",
    continuousDevelopmentBarChartInstance,
    labels,
    currentValues,
    targetValues,
    highlightFlags
  );
}

function renderContinuousDevelopmentSingleDonut(canvasId, valueId, value, colorMain, colorDark) {
  const canvas = document.getElementById(canvasId);
  const valueEl = document.getElementById(valueId);
  if (!canvas || typeof Chart === "undefined") return;

  const ctx = canvas.getContext("2d");

  if (continuousDevelopmentDonutInstances[canvasId]) {
    continuousDevelopmentDonutInstances[canvasId].destroy();
  }

  if (valueEl) {
    valueEl.textContent = `${value}%`;
  }

  const gradient = ctx.createLinearGradient(0, 0, 220, 220);
  gradient.addColorStop(0, colorMain);
  gradient.addColorStop(1, colorDark);

  continuousDevelopmentDonutInstances[canvasId] = new Chart(ctx, {
    type: "doughnut",
    data: {
      datasets: [
        {
          data: [value, 100 - value],
          backgroundColor: [
            gradient,
            "rgba(226,235,232,0.95)"
          ],
          borderWidth: 0,
          hoverOffset: 4,
          spacing: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: "72%",
      animation: {
        duration: 1400,
        easing: "easeOutQuart"
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              const current = context.dataIndex === 0 ? value : 100 - value;
              return context.dataIndex === 0
                ? `نسبة التقدم: ${current}%`
                : `المتبقي: ${current}%`;
            }
          }
        }
      }
    }
  });
}

function renderContinuousDevelopmentDashboard() {
  const continuousDevelopmentData = [
    { label: "(1-4-1-1)", value: 62.50, target: 75, canvasId: "continuousDevelopmentDonut1", valueId: "continuousDevelopmentValue1", colorMain: "#4f46e5", colorDark: "#312e81" },
    { label: "(1-4-1-4)", value: 72.50, target: 80, canvasId: "continuousDevelopmentDonut2", valueId: "continuousDevelopmentValue2", colorMain: "#06b6d4", colorDark: "#155e75" },
    { label: "(2-2-1-3)", value: 74.75, target: 80, canvasId: "continuousDevelopmentDonut3", valueId: "continuousDevelopmentValue3", colorMain: "#10b981", colorDark: "#065f46" }
  ];

  const labels = continuousDevelopmentData.map(item => item.label);
  const currentValues = continuousDevelopmentData.map(item => item.value);
  const targetValues = continuousDevelopmentData.map(item => item.target);

  renderContinuousDevelopmentBarChart(labels, currentValues, targetValues);

  continuousDevelopmentData.forEach((item) => {
    renderContinuousDevelopmentSingleDonut(
      item.canvasId,
      item.valueId,
      item.value,
      item.colorMain,
      item.colorDark
    );
  });

  const overallValue = Math.round(
    (currentValues.reduce((sum, value) => sum + value, 0) / currentValues.length) * 100
  ) / 100;

  renderContinuousDevelopmentSingleDonut(
    "continuousDevelopmentMainDonut",
    "continuousDevelopmentMainValue",
    overallValue,
    "#7c3aed",
    "#4c1d95"
  );
}

function renderDomainComparisonBarChart(canvasId, chartInstanceRef, labels, baseCurrentValues, bonusValues, targetValues) {
  const canvas = document.getElementById(canvasId);
  if (!canvas || typeof Chart === "undefined") return chartInstanceRef;

  const ctx = canvas.getContext("2d");

  if (chartInstanceRef) {
    chartInstanceRef.destroy();
  }

  const topHighlightPlugin = {
    id: `${canvasId}TopHighlightPlugin`,
    afterDatasetsDraw(chart) {
      const { ctx } = chart;

      chart.data.datasets.forEach((dataset, datasetIndex) => {
        const meta = chart.getDatasetMeta(datasetIndex);

        meta.data.forEach((bar) => {
          if (!bar) return;

          const props = bar.getProps(["x", "y", "base", "width"], true);
          const left = props.x - props.width / 2;
          const top = props.y;
          const height = props.base - props.y;

          if (height <= 0) return;

          const highlightHeight = Math.min(10, height * 0.18);

          ctx.save();
          ctx.beginPath();
          ctx.roundRect(left + 2, top + 2, props.width - 4, highlightHeight, 8);
          ctx.fillStyle = "rgba(255,255,255,0.18)";
          ctx.fill();
          ctx.restore();
        });
      });
    }
  };

  return new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "الأداء الأساسي",
          data: baseCurrentValues,
          stack: "current",
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return "#c93c3c";

            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, "#ef6b6b");
            gradient.addColorStop(0.45, "#d64545");
            gradient.addColorStop(1, "#a61e1e");
            return gradient;
          },
          borderColor: "#8f1a1a",
          borderWidth: 1,
          borderRadius: {
            topLeft: 0,
            topRight: 0,
            bottomLeft: 10,
            bottomRight: 10
          },
          borderSkipped: false,
          barPercentage: 0.38,
          categoryPercentage: 0.62,
          maxBarThickness: 22
        },
        {
          label: "الزيادة من الشواهد والتحسين",
          data: bonusValues,
          stack: "current",
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return "#e0a400";

            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, "#f7d774");
            gradient.addColorStop(0.45, "#f2bd2f");
            gradient.addColorStop(1, "#d49307");
            return gradient;
          },
          borderColor: "#b7791f",
          borderWidth: 1,
          borderRadius: {
            topLeft: 10,
            topRight: 10,
            bottomLeft: 0,
            bottomRight: 0
          },
          borderSkipped: false,
          barPercentage: 0.38,
          categoryPercentage: 0.62,
          maxBarThickness: 22
        },
        {
          label: "المستهدف",
          data: targetValues,
          stack: "target",
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            if (!chartArea) return "#58b9a4";

            const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, "#b6efe3");
            gradient.addColorStop(0.45, "#7fd7c3");
            gradient.addColorStop(1, "#58b9a4");
            return gradient;
          },
          borderColor: "#4ba592",
          borderWidth: 1,
          borderRadius: 10,
          borderSkipped: false,
          barPercentage: 0.38,
          categoryPercentage: 0.62,
          maxBarThickness: 22
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1200,
        easing: "easeOutQuart"
      },
      plugins: {
        legend: {
          display: true,
          position: "top",
          labels: {
            usePointStyle: true,
            pointStyle: "circle",
            padding: 16,
            font: {
              family: "Tahoma",
              size: 13
            },
            color: "#27453c"
          }
        },
        tooltip: {
          backgroundColor: "rgba(18,38,33,0.92)",
          titleFont: {
            family: "Tahoma",
            size: 13
          },
          bodyFont: {
            family: "Tahoma",
            size: 13
          },
          padding: 12,
          cornerRadius: 12,
          callbacks: {
            label: function(context) {
              return `${context.dataset.label}: ${context.raw}%`;
            }
          }
        }
      },
      scales: {
        x: {
          stacked: false,
          ticks: {
            font: {
              family: "Tahoma",
              size: 12
            },
            color: "#27453c",
            maxRotation: 0,
            minRotation: 0
          },
          grid: {
            display: false,
            drawBorder: false
          },
          border: {
            display: false
          }
        },
        y: {
          stacked: true,
          beginAtZero: true,
          max: 100,
          ticks: {
            stepSize: 20,
            font: {
              family: "Tahoma",
              size: 12
            },
            color: "#557068",
            callback: function(value) {
              return value + "%";
            }
          },
          grid: {
            color: "rgba(16,42,67,0.08)",
            drawBorder: false
          },
          border: {
            display: false
          }
        }
      }
    },
    plugins: [topHighlightPlugin]
  });
}