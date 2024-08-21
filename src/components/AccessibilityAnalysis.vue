<script setup>
import Map from "@geoscene/core/Map"
import MapView from "@geoscene/core/views/MapView";
import { onMounted, ref } from "vue";
import { Document, Close } from "@vicons/ionicons5";
import { NFloatButton, NIcon, NButton, NSelect, NList, NListItem, NCascader } from "naive-ui";

const map = new Map({
  basemap: "tianditu-vector", // 底图图层服务
});
var view;

onMounted(() => {
  view = new MapView({
    map: map,
    center: [117.199518, 39.125969], // 经度，纬度
    zoom: 15,
    constraints: {
      minZoom: 7,
      maxZoom: 18
    },
    container: "main-map"
  });
})

const showAnalysisWindow = ref(false);
const showProjectWindow = ref(false);

const openProjectWindow = () => {
  showProjectWindow.value = true;
}

const openAnalysisWindow = () => {
  showAnalysisWindow.value = true;
}

const closeAnalysisWindow = () => {
  showAnalysisWindow.value = false;
}

const closeProjectWindow = () => {
  showProjectWindow.value = false;
}

const selectedCity = ref(null);
const selectedLines = ref([]);
const selectedStation = ref(null);

const cityOptions = [
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
  { label: '珠海', value: 'zhuhai' },
  { label: '佛山', value: 'foshan' },
  { label: '东莞', value: 'dongguan' },
  // 其他城市选项...
];

const lineOptions = ref([
  { name: '1号线', id: 1 },
  { name: '2号线', id: 2 },
  { name: '3号线', id: 3 },
  // 其他线路选项...
]);

const stationOptions = ref([
  {
    label: '1号线',
    value: 'line1',
    children: [
      { label: '西朗', value: 'xilang' },
      { label: '坑口', value: 'kengkou' },
      // 其他站点...
    ],
  },
  {
    label: '2号线',
    value: 'line2',
    children: [
      { label: '江南西', value: 'jiangnanxi' },
      { label: '昌岗', value: 'changgang' },
      // 其他站点...
    ],
  },
  // 其他线路...
]);

const toggleLineSelection = (line) => {
  if (selectedLines.value.includes(line)) {
    selectedLines.value = selectedLines.value.filter(l => l !== line);
  } else {
    selectedLines.value.push(line);
  }
};

const selectAllLines = () => {
  selectedLines.value = [...lineOptions.value];
};

const deselectAllLines = () => {
  selectedLines.value = [];
};

const executeAccessibilityAnalysis = () => {
  // 执行可达性等级分析的逻辑
  console.log(view.center)
};

const executeStationAccessibilityAnalysis = () => {
  // 执行站点可达性分析的逻辑
};

</script>

<template>
  <div id="main-map" />

  <n-float-button :width="80" :left="60" :top="80" shape="circle" @click="openAnalysisWindow">
    <n-icon>
      <Document  />
    </n-icon>
    <template #description>
      ↓分析窗口
    </template>
  </n-float-button>

  <n-float-button :width="80" :right="60" :top="80" shape="circle" @click="openProjectWindow">
    <n-icon>
      <Document  />
    </n-icon>
    <template #description>
      ↓数据统计
    </template>
  </n-float-button>

  <div v-if="showAnalysisWindow" class="action-window analysis-window">
    <n-button ghost circle type="error" size="small" @click="closeAnalysisWindow" class="close-button">
      <n-icon>
        <Close />
      </n-icon>
    </n-button>
    <h3>可达分析工具</h3>

    <div class="window-content">
      <!-- 城市选择 -->
      <n-select v-model:value="selectedCity" :options="cityOptions" label="选择城市" style="margin-bottom: 16px;" />

      <!-- 线路选择 -->
      <div class="line-selection">
        <div class="line-selection-actions">
          <n-button size="small" @click="selectAllLines">全选</n-button>
          <n-button size="small" @click="deselectAllLines">全部取消</n-button>
        </div>
        <n-list bordered>
          <n-list-item
              v-for="line in lineOptions"
              :key="line.id"
              @click="toggleLineSelection(line)"
              :class="{ 'selected': selectedLines.includes(line) }"
          >
            {{ line.name }}
          </n-list-item>
        </n-list>
      </div>

      <!-- 执行可达性等级分析 -->
      <n-button type="primary" @click="executeAccessibilityAnalysis" style="margin: 16px 0;">
        执行可达性等级分析
      </n-button>

      <!-- 线路和站点选择 -->
      <n-cascader v-model:value="selectedStation" :options="stationOptions" placeholder="选择线路和站点" />

      <!-- 执行站点可达性分析 -->
      <n-button type="primary" @click="executeStationAccessibilityAnalysis" style="margin-top: 16px;">
        执行站点可达性分析
      </n-button>
    </div>
  </div>

  <div v-if="showProjectWindow" class="action-window project-window">
    <n-button ghost circle type="error" size="small" @click="closeProjectWindow" class="close-button">
      <n-icon>
        <Close />
      </n-icon>
    </n-button>
    <h3>项目窗口</h3>
  </div>
</template>

<style scoped>
@import "https://js.geoscene.cn/4.27/@geoscene/core/assets/geoscene/themes/light/main.css";

#main-map {
  width: 100%;
  height: 100%;
}

.action-window {
  position: absolute;
  width: 280px;
  height: 80%;
  background: #fff;
  z-index: 100;
  border-radius: 10px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease-in-out;

  padding: 10px;
  display: flex;
  flex-direction: column;
}

.analysis-window {
  top: 80px;
  left: 60px;
  transform: translateX(0);
}

.project-window {
  top: 80px;
  right: 60px;
  transform: translateX(0);
}

.window-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

h3 {
  margin: 0 0 10px;
  font-size: 18px;
}


.action-window-enter-active,
.action-window-leave-active {
  transition: transform 0.3s ease-in-out;
}

.action-window-enter-from,
.action-window-leave-to {
  transform: translateX(-100%);
}

.project-window-enter-from,
.project-window-leave-to {
  transform: translateX(100%);
}

.close-button {
  position: absolute;
  top: 10px;
  right: 10px;
  cursor: pointer;
}

.line-selection {
  margin-bottom: 16px;
}

.line-selection-actions {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.line-selection .selected {
  background-color: #e6f7ff;
}
</style>
