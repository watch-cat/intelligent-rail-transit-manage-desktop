<script setup>
import Map from "@geoscene/core/Map";
import MapView from "@geoscene/core/views/MapView";
import WebMap from "@geoscene/core/WebMap";
import config from "@geoscene/core/config"
import { onMounted } from "vue";
import * as echarts from "echarts";
import DistrictRailStatistics from "@/data/dashboard/DistrictRailStatistics.json";
import AnnualAverageDailyPassenger from "@/data/dashboard/AnnualAverageDailyPassenger.json"
import Sample15DaysDailyPassenger from "@/data/dashboard/Sample15DaysDailyPassenger.json"

// Initialize the map
const map = new Map({
  basemap: "tianditu-vector", // 底图图层服务
});

const webMap = new WebMap({
  portalItem: {
    id: "4c61233783e24409998cc32565b3439a"
  }
});

onMounted(() => {
  config.portalUrl = 'https://116.196.70.192/geoscene'

  const view = new MapView({
    map: webMap,
    center: [113.36597563622988, 23.126151227182664], // 经度，纬度
    zoom: 10,
    constraints: {
      minZoom: 9,
      maxZoom: 13,
    },
    container: "main-map",
  });

  // Initialize the ECharts instances
  const chart1 = echarts.init(document.getElementById("chart1"));
  const chart2 = echarts.init(document.getElementById("chart2"));
  const chart3 = echarts.init(document.getElementById("chart3"));
  const chart4 = echarts.init(document.getElementById("chart4"));

  // Extract data from the JSON for charts
  const districtNames = DistrictRailStatistics.map(d => d.Name);
  const railLengths = DistrictRailStatistics.map(d => parseFloat(d.Rail_Length_KILOMETERS.toFixed(2)));
  const lineCounts = DistrictRailStatistics.map(d => d.Line_Count);

  // Set up the charts with data from JSON
  chart1.setOption({
    title: { text: "各行政区轨道交通线路数量" },
    tooltip: {
      trigger: 'axis',
      formatter: '{b0}: {c0} 条线'
    },
    xAxis: { type: "category", data: districtNames },
    yAxis: { type: "value" },
    series: [{ type: "bar", data: lineCounts }],
  });

  chart2.setOption({
    title: { text: "各行政区轨道交通里程" },
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c} km ({d}%)'
    },
    series: [
      {
        type: "pie",
        data: districtNames.map((name, index) => ({
          value: railLengths[index],
          name: name,
        })),
      },
    ],
  });

  const dates15Days = Sample15DaysDailyPassenger.data.map(item => item.date);
  const total15Days = Sample15DaysDailyPassenger.data.map(item => item.Total);

  chart3.setOption({
    title: { text: "近15日客流量" },
    tooltip: {
      trigger: 'axis',
      formatter: '{b0}: {c0} 万人次'
    },
    xAxis: { type: "category", data: dates15Days },
    yAxis: { type: "value" },
    series: [
      { name: "Total", type: "line", data: total15Days }
    ]
  });

  const years = AnnualAverageDailyPassenger.years.map(item => item.year);
  const totalAnnual = AnnualAverageDailyPassenger.years.map(item => item.Total);

  chart4.setOption({
    title: { text: "近7年日均客流量" },
    tooltip: {
      trigger: 'axis',
      formatter: '{b0}: {c0} 万人次'
    },
    xAxis: { type: "category", data: years },
    yAxis: { type: "value" },
    series: [
      { name: "Total", type: "bar", data: totalAnnual }
    ]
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
  width: 400px;
  height: 39vh;
  padding: 10px;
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
  right: 20px;
}

.bottom-right-chart {
  bottom: 30px;
  right: 20px;
}
</style>
