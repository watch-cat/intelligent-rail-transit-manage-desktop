<script setup>
import Map from "@geoscene/core/Map"
import MapView from "@geoscene/core/views/MapView";
import FeatureLayer from "@geoscene/core/layers/FeatureLayer";
import Legend from "@geoscene/core/widgets/Legend";
import Expand from "@geoscene/core/widgets/Expand";
import {onMounted, ref, watch} from "vue";
import { Close, Build, StatsChart } from "@vicons/ionicons5";
import { NFloatButton, NIcon, NButton, NSelect, NList, NListItem, NCheckbox, NSwitch } from "naive-ui";
import TileLayer from "@geoscene/core/layers/TileLayer";

// 缓冲区要素服务URL
const buffer200LayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广州佛山缓冲区综合地图__WFL1/FeatureServer/2'
const buffer500LayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广州佛山缓冲区综合地图__WFL1/FeatureServer/1'
const buffer1000LayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广州佛山缓冲区综合地图__WFL1/FeatureServer/0'

// 地图和view定义
const map = new Map({
  basemap: "tianditu-vector",
});
let view;
let legend;

onMounted(() => {
  view = new MapView({
    map: map,
    center: [113.260181, 23.131425], // 经度，纬度
    zoom: 13,
    constraints: {
      minZoom: 8,
      maxZoom: 18
    },
    container: "main-map"
  });

  legend = new Legend({
    view: view,  // 这应该是你地图的视图变量名
    layerInfos: []
  });

  const legendExpand = new Expand({
    view: view,
    content: legend,
    expanded: false  // 根据需要设置为true或false
  });

  view.ui.add(legendExpand, "bottom-right");

  // let railAndStationsLayer = new FeatureLayer({
  //   url: buffer200LayerURL
  // })
  //
  // map.add(railAndStationsLayer)

  loadLineOptions()
})

const loadLineOptions = async () => {
  try {
    const response = await fetch("/src/data/service-analysis/BufferStations.json");
    const stations = await response.json();
    lineOptions.value = Object.keys(stations).map((key) => ({
      id: key, // 将key作为id
      name: stations[key], // 将value作为name
    }));
  } catch (error) {
    console.error("Failed to load station data:", error);
  }
};


const showAnalysisWindow = ref(true);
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
const renderMode = ref("simple-fill");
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
  { label: '单一符号', value: 'simple-fill' },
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

let populationGridLayer;
// 监听 showPopulationGrid 的变化
watch(showPopulationGrid, (newValue) => {
  if (newValue) {
    if (!populationGridLayer) {
      // 如果图层未初始化，初始化图层并添加到地图
      populationGridLayer = new TileLayer({
        url: 'https://116.196.70.192/server/rest/services/Hosted/广州佛山人口栅格_WTL1/MapServer'
      });
      map.add(populationGridLayer);
    } else {
      // 如果图层已存在，使其可见
      populationGridLayer.visible = true;
    }
  } else {
    // 如果切换为 false，则隐藏图层
    if (populationGridLayer) {
      populationGridLayer.visible = false;
    }
  }
});

let serviceBufferFeatureLayer
const executeAnalysis = async () => {
  let currentBufferLayerURL;
  if (bufferRange.value === 1000) {
    currentBufferLayerURL = buffer1000LayerURL
  } else if (bufferRange.value === 500) {
    currentBufferLayerURL = buffer500LayerURL
  } else {
    currentBufferLayerURL = buffer200LayerURL
  }

  map.remove(serviceBufferFeatureLayer)
  serviceBufferFeatureLayer = new FeatureLayer({
    url: currentBufferLayerURL,
    definitionExpression: buildDefinitionExpression(),
  });

  if (renderMode.value === "simple-fill") {
    serviceBufferFeatureLayer.renderer = {
      type: "simple",
      symbol: {
        type: "simple-fill",
        color: "rgba(173, 216, 230, 0.6)",  // 浅蓝色，60%透明度
        outline: {
          color: "#007BFF",
          width: 1
        }
      }
    };
  } else if (renderMode.value === "people-gradual") {
    const { min, max } = await queryPopulationStatistics();

    serviceBufferFeatureLayer.renderer = {
      type: "simple",
      symbol: {
        type: "simple-fill",
        color: "rgba(200, 200, 200, 0.6)",  // 白色，60%透明度，作为渐变的基础色
        outline: {
          color: "#000000",
          width: 0.5
        }
      },
      visualVariables: [{
        type: "color",
        field: `广州${bufferRange.value}人口_sum`,
        stops: [
          { value: min, color: "rgba(255, 255, 255, 0.6)" },  // 最小值白色，60%透明度
          { value: max, color: "rgba(255, 0, 0, 0.6)" }  // 最大值红色，60%透明度
        ]
      }]
    };
  } else if (renderMode.value === "people-classify") {
    const { min, max } = await queryPopulationStatistics();  // 获取最大值和最小值

    const interval = (max - min) / 4;  // 将范围划分为4个等级
    serviceBufferFeatureLayer.renderer = {
      type: "class-breaks",
      field: `广州${bufferRange.value}人口_sum`,
      defaultSymbol: {  // 为无数据项添加默认符号
        type: "simple-fill",
        color: "rgba(200, 200, 200, 0.6)",  // 灰色，60%透明度
        outline: {
          color: "#000000",
          width: 0.5
        }
      },
      classBreakInfos: [
        {
          minValue: min,
          maxValue: min + interval,
          symbol: {
            type: "simple-fill",
            color: "rgba(255, 255, 204, 0.6)",  // 浅黄色，60%透明度
            outline: {
              color: "#000000",
              width: 0.5
            }
          },
          label: `${min.toFixed(2)} - ${(min + interval).toFixed(2)}`
        },
        {
          minValue: min + interval,
          maxValue: min + 2 * interval,
          symbol: {
            type: "simple-fill",
            color: "rgba(255, 237, 160, 0.6)",  // 浅橙色，60%透明度
            outline: {
              color: "#000000",
              width: 0.5
            }
          },
          label: `${(min + interval).toFixed(2)} - ${(min + 2 * interval).toFixed(2)}`
        },
        {
          minValue: min + 2 * interval,
          maxValue: min + 3 * interval,
          symbol: {
            type: "simple-fill",
            color: "rgba(254, 178, 76, 0.6)",  // 橙色，60%透明度
            outline: {
              color: "#000000",
              width: 0.5
            }
          },
          label: `${(min + 2 * interval).toFixed(2)} - ${(min + 3 * interval).toFixed(2)}`
        },
        {
          minValue: min + 3 * interval,
          maxValue: max,
          symbol: {
            type: "simple-fill",
            color: "rgba(240, 59, 32, 0.6)",  // 红色，60%透明度
            outline: {
              color: "#000000",
              width: 0.5
            }
          },
          label: `${(min + 3 * interval).toFixed(2)} - ${max.toFixed(2)}`
        }
      ]
    };
  }


  map.add(serviceBufferFeatureLayer)

  legend.layerInfos = [{
    layer: serviceBufferFeatureLayer,
    title: '轨道站点服务缓冲区'
  }]
};

const buildDefinitionExpression = () => {
  if (selectedLines.value.length > 0) {
    const lineNames = selectedLines.value.map(line => `'${line.name}'`).join(",");
    return `广州${bufferRange.value}缓冲区_线路名称 IN (${lineNames})`; // 使用中文“线路名称”列名进行筛选
  }
  return "1=0";
};

const queryPopulationStatistics = async () => {
  const query = serviceBufferFeatureLayer.createQuery();
  query.outStatistics = [
    {
      statisticType: "min",
      onStatisticField: `广州${bufferRange.value}人口_sum`,
      outStatisticFieldName: "minPopulation"
    },
    {
      statisticType: "max",
      onStatisticField: `广州${bufferRange.value}人口_sum`,
      outStatisticFieldName: "maxPopulation"
    }
  ];

  const response = await serviceBufferFeatureLayer.queryFeatures(query);
  const stats = response.features[0].attributes;
  console.log(stats)
  return {
    min: stats.minPopulation,
    max: stats.maxPopulation
  };
};
</script>

<template>
  <div id="main-map" />

  <n-float-button :width="80" :left="60" :top="80" shape="circle" @click="openAnalysisWindow">
    <n-icon>
      <Build  />
    </n-icon>
    <template #description>
      分析窗口
    </template>
  </n-float-button>

  <n-float-button :width="80" :right="60" :top="80" shape="circle" @click="openProjectWindow">
    <n-icon>
      <StatsChart  />
    </n-icon>
    <template #description>
      数据统计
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
        <n-list bordered class="scrollable-list">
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
        显示人口栅格：<n-switch v-model:value="showPopulationGrid" />
        显示POI要素：<n-switch v-model:value="showPOIFeatures" />
      </div>
    </div>
  </div>

  <div v-if="showProjectWindow" class="action-window project-window">
    <n-button ghost circle type="error" size="small" @click="closeProjectWindow" class="close-button">
      <n-icon>
        <Close />
      </n-icon>
    </n-button>
    <h3>数据统计</h3>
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
  background-color: #007BFF;
}

.scrollable-list {
  max-height: 200px;
  overflow-y: auto; /* 启用垂直滚动 */
}

.selected {
  background-color: #007BFF; /* 选中项的背景色 */
  color: white; /* 选中项的文字颜色 */
  border-radius: 4px; /* 选中项的边框圆角 */
  padding: 5px; /* 内边距，增加清晰度 */
  font-weight: bold; /* 加粗文字 */
}

.selected:hover {
  background-color: #0056b3; /* 选中项的悬停颜色 */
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

.layer-options-label{
  margin-top: 10px;
}
</style>
