<script setup>
import Map from "@geoscene/core/Map";
import MapView from "@geoscene/core/views/MapView";
import { onMounted } from "vue";
import * as echarts from "echarts";

// Initialize the map
const map = new Map({
  basemap: "tianditu-vector", // 底图图层服务
});

onMounted(() => {
  const view = new MapView({
    map: map,
    center: [113.36597563622988, 23.126151227182664], // 经度，纬度
    zoom: 11,
    constraints: {
      minZoom: 10,
      maxZoom: 13,
    },
    container: "main-map",
  });

  // Initialize the ECharts instances
  const chart1 = echarts.init(document.getElementById("chart1"));
  const chart2 = echarts.init(document.getElementById("chart2"));
  const chart3 = echarts.init(document.getElementById("chart3"));
  const chart4 = echarts.init(document.getElementById("chart4"));

  // Set up the charts (sample options provided)
  chart1.setOption({
    title: { text: "广州佛山各区地铁线路数量柱状图" },
    tooltip: {
      trigger: 'axis',
      formatter: '{b0}: {c0}'
    },
    xAxis: { type: "category", data: ["区1", "区2", "区3"] },
    yAxis: { type: "value" },
    series: [{ type: "bar", data: [5, 20, 36] }],
  });

  chart2.setOption({
    title: { text: "广州佛山各区地铁里程饼状图" },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} ({d}%)'
    },
    series: [
      {
        type: "pie",
        data: [
          { value: 40, name: "区1" },
          { value: 30, name: "区2" },
          { value: 20, name: "区3" },
        ],
      },
    ],
  });

  chart3.setOption({
    title: { text: "广州地铁近15天客流量折线图" },
    tooltip: {
      trigger: 'axis',
      formatter: '{b0}: {c0}'
    },
    xAxis: { type: "category", data: Array.from({ length: 15 }, (_, i) => `Day ${i + 1}`) },
    yAxis: { type: "value" },
    series: [{ type: "line", data: [120, 200, 150, 180, 260, 300, 220, 230, 210, 250, 270, 290, 310, 330, 340] }],
  });

  chart4.setOption({
    title: { text: "广州地铁近7年日均客流量柱状图" },
    tooltip: {
      trigger: 'axis',
      formatter: '{b0}: {c0}'
    },
    xAxis: { type: "category", data: ["Year 1", "Year 2", "Year 3"] },
    yAxis: { type: "value" },
    series: [{ type: "bar", data: [500, 700, 900] }],
  });
});
</script>

<template>
  <div id="main-map" />
  <div id="chart1" class="chart top-left-chart"></div>
  <div id="chart2" class="chart bottom-left-chart"></div>
  <div id="chart3" class="chart top-right-chart"></div>
  <div id="chart4" class="chart bottom-right-chart"></div>
</template>

<style scoped>
@import "https://js.geoscene.cn/4.27/@geoscene/core/assets/geoscene/themes/light/main.css";

#main-map {
  width: 100%;
  height: 100%;
}

.chart {
  position: absolute;
  width: 450px; /* 调整窗口宽度 */
  height: 40%; /* 调整窗口高度 */
  padding: 10px; /* 内边距 */
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  background: white;
  border-radius: 8px;
}

.chart > div {
  width: 100%;
  height: 100%;
}

.top-left-chart {
  top: 80px;
  left: 60px;
}

.bottom-left-chart {
  bottom: 30px;
  left: 60px;
}

.top-right-chart {
  top: 80px;
  right: 60px;
}

.bottom-right-chart {
  bottom: 30px;
  right: 60px;
}
</style>
