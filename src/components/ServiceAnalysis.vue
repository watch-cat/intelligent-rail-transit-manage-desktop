<script setup>
import Map from "@geoscene/core/Map"
import MapView from "@geoscene/core/views/MapView";
import FeatureLayer from "@geoscene/core/layers/FeatureLayer";
import { onMounted, ref } from "vue";
import { Document, Close } from "@vicons/ionicons5";
import { NFloatButton, NIcon, NButton, NSelect, NList, NListItem, NCheckbox } from "naive-ui";

const map = new Map({
  basemap: "tianditu-vector", // 底图图层服务
});

onMounted(() => {
  const view = new MapView({
    map: map,
    center: [113.260181, 23.131425], // 经度，纬度
    zoom: 13,
    constraints: {
      minZoom: 8,
      maxZoom: 18
    },
    container: "main-map"
  });

  let railAndStationsLayer = new FeatureLayer({
    url: 'https://116.196.70.192/server/rest/services/Hosted/广州佛山缓冲区综合地图__WFL1/FeatureServer/2'
  })

  map.add(railAndStationsLayer)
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

// const selectedCity = ref(null);
const selectedLines = ref([]);
const bufferRange = ref(200);
// const customBufferRange = ref(false);
const renderMode = ref("simple-marker");
// const showRoadNetwork = ref(true);
const coverPopulationStatistics = ref(true);
const showPopulationGrid = ref(false);
const coverPOIStatistics = ref(true);
const showPOIFeatures = ref(false);

const lineOptions = ref([
  { name: '1号线', id: 1 },
  { name: '2号线', id: 2 },
  { name: '3号线', id: 3 },
  // 其他线路选项...
]);

const bufferRangeOptions = [
  { label: '200米', value: 200 },
  { label: '500米', value: 500 },
  { label: '1000米', value: 1000 },
];

const renderModeOptions = [
  { label: '单一符号', value: 'simple-marker' },
  { label: '基于覆盖人口渐变', value: 'people-gradual' },
  { label: '基于覆盖POI渐变', value: 'poi-gradual' },
  { label: '基于覆盖人口分级', value: 'people-classify' },
  { label: '基于覆盖POI分级', value: 'poi-classify' },
];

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

const executeAnalysis = () => {
  // 执行分析的逻辑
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
    <h3>综合服务分析工具</h3>

    <div class="window-content">
      <!-- 城市选择 -->
<!--      <n-select v-model:value="selectedCity" :options="cityOptions" label="选择城市" style="margin-bottom: 16px;" />-->

      <h4>请选择要分析的线路：</h4>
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

      <!-- 缓冲区范围和自定义数值 -->
      <div class="option-item">
        缓冲区范围：
        <n-select class="option-select" v-model:value="bufferRange" :options="bufferRangeOptions" label="缓冲区范围"/>
<!--        <n-checkbox v-model:checked="customBufferRange">自定义数值</n-checkbox>-->
      </div>

      <!-- 缓冲区模式选择 -->
      <div class="option-item">
        渲染模式：
        <n-select class="option-select" v-model:value="renderMode" :options="renderModeOptions" label="渲染模式" />
      </div>

      <!-- 显示路网 -->
<!--      <n-checkbox v-model:checked="showRoadNetwork">显示路网</n-checkbox>-->

      <div class="statistics-options">
        <n-checkbox v-model:checked="coverPopulationStatistics">覆盖人口统计</n-checkbox>
        <n-checkbox v-model:checked="coverPOIStatistics">覆盖POI统计</n-checkbox>
      </div>

      <!-- 执行分析按钮 -->
      <n-button type="primary" @click="executeAnalysis">执行分析</n-button>

      <h4 class="layer-options-label">附加图层显示：</h4>
      <div class="layer-options">
        <n-checkbox v-model:checked="showPopulationGrid">显示人口栅格</n-checkbox>
        <n-checkbox v-model:checked="showPOIFeatures">显示POI要素</n-checkbox>
      </div>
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

h4 {
  margin: 0 0 5px;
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

.option-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.option-select{
  width: 180px;
}

.statistics-options{
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
}

.layer-options{
  display: flex;
  justify-content: space-between;
}

.layer-options-label{
  margin-top: 10px;
}
</style>
