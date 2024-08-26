<script setup>
import Map from "@geoscene/core/Map"
import MapView from "@geoscene/core/views/MapView";
import FeatureLayer from '@geoscene/core/layers/FeatureLayer';
import Legend from "@geoscene/core/widgets/Legend";
import Expand from "@geoscene/core/widgets/Expand";
import Color from "@geoscene/core/Color";
import UniqueValueRenderer from "@geoscene/core/renderers/UniqueValueRenderer";
import TextSymbol from "@geoscene/core/symbols/TextSymbol";
import LabelClass from "@geoscene/core/layers/support/LabelClass";
import {nextTick, onMounted, ref} from "vue";
import { Close, Build, StatsChart } from "@vicons/ionicons5";
import { NFloatButton, NIcon, NButton, NSelect, NList, NListItem, NCascader } from "naive-ui";
import universalRailLines from "@/data/universal-rail-lines/UniversalRailLines.json";
import * as echarts from 'echarts';

const railLinesLayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广佛一体化线路站点要素地图_WFL1/FeatureServer/1'
const railStationsLayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广佛一体化线路站点要素地图_WFL1/FeatureServer/0'

const accessibilityIndexLayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广佛轨道站点可达性指数地图_WFL1/FeatureServer/0'

const map = new Map({
  basemap: "tianditu-vector",
});
let view;
let legend;
const routeIndexSummary = ref({})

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

  addLinesAndStationsToMap()
  loadLineOptions()
})

let railLinesLayer, railStationsLayer
const addLinesAndStationsToMap = async () => {
  // 生成一致颜色的函数，基于线路名称的哈希值
  function generateColor(lineName) {
    const hash = lineName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const r = (hash * 137) % 255;
    const g = (hash * 97) % 255;
    const b = (hash * 53) % 255;
    return new Color([r, g, b]);
  }

  // 创建线要素图层
  railLinesLayer = new FeatureLayer({
    url: railLinesLayerURL
  });

  console.log(railLinesLayer)

  // 等线要素图层加载完成后，查询唯一值并生成渲染器
  await railLinesLayer.load();
  const query = railLinesLayer.createQuery();
  query.returnDistinctValues = true;
  query.outFields = ["name"];

  const results = await railLinesLayer.queryFeatures(query);
  const uniqueValues = results.features.map(feature => feature.attributes.name);
  console.log(results)

  const uniqueValueInfos = uniqueValues.map(lineName => ({
    value: lineName,
    symbol: {
      type: "simple-line",
      color: generateColor(lineName),
      width: 4
    },
    label: lineName
  }));

  railLinesLayer.renderer = new UniqueValueRenderer({
    field: "name",
    uniqueValueInfos: uniqueValueInfos
  });

  railLinesLayer.popupTemplate = {
    title: "{name}"
  };

  railLinesLayer.labelingInfo = [
    new LabelClass({
      labelExpressionInfo: { expression: "$feature.name" },
      symbol: new TextSymbol({
        color: "#000000",
        haloColor: "#FFFFFF",
        haloSize: "2px",
        font: { size: 10, weight: "bold" }
      }),
      labelPlacement: "above-center",
      minScale: 200000
    })
  ];

  map.add(railLinesLayer);

  const pointSymbol = {
    type: "simple-marker",
    size: 10,
    color: "#FFD700",
    outline: {
      color: "#000000",
      width: 2
    }
  };

  // 创建点要素图层
  railStationsLayer = new FeatureLayer({
    url: railStationsLayerURL,
    renderer: {
      type: "simple",
      symbol: pointSymbol
    },
    popupTemplate: {
      title: "{站点名称}",
      content: "线路：{线路名称}"
    }
  });

  railStationsLayer.labelingInfo = [
    new LabelClass({
      labelExpressionInfo: { expression: "$feature.站点名称" },
      symbol: new TextSymbol({
        color: "#000000",
        haloColor: "#FFFFFF",
        haloSize: "1px",
        font: { size: 10, weight: "normal" }
      }),
      labelPlacement: "below-center",
      minScale: 200000
    })
  ];

  await railLinesLayer.when(() => {
    map.add(railStationsLayer);
  });
}

const loadLineOptions = async () => {
  try {
    const stations = universalRailLines;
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

const selectedCity = ref(null);
const selectedLines = ref([]);
const selectedStation = ref(null);
const analysisMode = ref("accessibility-index");

const analysisModeOptions = [
  { label: '综合可达性指数', value: 'accessibility-index' },
  { label: '中心服务水平', value: 'service-index' },
];

const lineOptions = ref([
  { name: '1号线', id: 1 },
  { name: '2号线', id: 2 },
  { name: '3号线', id: 3 },
  // 其他线路选项...
]);

// const stationOptions = ref([]);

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

let accessibilityIndexLayer
const executeAccessibilityAnalysis = async () => {
  let currentFieldName = '中心服务水平';
  if (analysisMode.value === "accessibility-index") {
    currentFieldName = '综合可达性指数'
  }

  const popupTemplate = {
    title: "站点名称：{站点名称}",
    content: [{
      type: "text",
      text: `
        <b>中心服务水平:</b> {中心服务水平}<br/>
        <b>综合可达性指数:</b> {综合可达性指数}<br/><br/>
      `
    }]
  }

  map.remove(accessibilityIndexLayer)
  accessibilityIndexLayer = new FeatureLayer({
    url: accessibilityIndexLayerURL,
    definitionExpression: buildDefinitionExpression(),
    popupTemplate: popupTemplate,
    outFields: ["*"]
  });

  const queryAccessibilityIndex = async () => {
    const query = accessibilityIndexLayer.createQuery();
    query.where = buildDefinitionExpression();
    query.outStatistics = [
      {
        statisticType: "min",
        onStatisticField: currentFieldName,
        outStatisticFieldName: "minIndex"
      },
      {
        statisticType: "max",
        onStatisticField: currentFieldName,
        outStatisticFieldName: "maxIndex"
      }
    ];

    const result = await accessibilityIndexLayer.queryFeatures(query);
    const stats = result.features[0].attributes;
    const minIndex = stats.minIndex;
    const maxIndex = stats.maxIndex;

    return{
      minIndex, maxIndex
    }
  };

  const {minIndex, maxIndex} = await queryAccessibilityIndex()

  console.log(minIndex, maxIndex)

  const interval = (maxIndex - minIndex) / 4;
  // 创建分级渲染器
  accessibilityIndexLayer.renderer = {
    type: "class-breaks",  // 分级渲染器
    field: currentFieldName,
    classBreakInfos: [
      {
        minValue: minIndex,
        maxValue: minIndex + interval,
        symbol: {
          type: "simple-marker",
          color: "rgba(255, 235, 205, 0.9)",  // 浅色符号
          size: 6,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex} - ${minIndex + interval}`
      },
      {
        minValue: minIndex + interval,
        maxValue: minIndex + 2 * interval,
        symbol: {
          type: "simple-marker",
          color: "rgba(255, 222, 173, 0.9)",
          size: 12,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex + interval} - ${minIndex + 2 * interval}`
      },
      {
        minValue: minIndex + 2 * interval,
        maxValue: minIndex + 3 * interval,
        symbol: {
          type: "simple-marker",
          color: "rgba(252, 187, 161, 0.9)",
          size: 18,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex + 2 * interval} - ${minIndex + 3 * interval}`
      },
      {
        minValue: minIndex + 3 * interval,
        maxValue: minIndex + 4 * interval,
        symbol: {
          type: "simple-marker",
          color: "rgba(252, 146, 114, 0.9)",
          size: 24,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex + 3 * interval} - ${minIndex + 4 * interval}`
      },
      {
        minValue: minIndex + 4 * interval,
        maxValue: minIndex + 5 * interval,
        symbol: {
          type: "simple-marker",
          color: "rgba(251, 106, 74, 0.9)",
          size: 30,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex + 4 * interval} - ${minIndex + 5 * interval}`
      },
      {
        minValue: minIndex + 5 * interval,
        maxValue: minIndex + 6 * interval,
        symbol: {
          type: "simple-marker",
          color: "rgba(239, 59, 44, 0.9)",
          size: 36,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex + 5 * interval} - ${minIndex + 6 * interval}`
      },
      {
        minValue: minIndex + 6 * interval,
        maxValue: minIndex + 7 * interval,
        symbol: {
          type: "simple-marker",
          color: "rgba(203, 24, 29, 0.9)",
          size: 42,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex + 6 * interval} - ${minIndex + 7 * interval}`
      },
      {
        minValue: minIndex + 7 * interval,
        maxValue: minIndex + 8 * interval,
        symbol: {
          type: "simple-marker",
          color: "rgba(165, 15, 21, 0.9)",
          size: 48,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex + 7 * interval} - ${minIndex + 8 * interval}`
      },
      {
        minValue: minIndex + 8 * interval,
        maxValue: minIndex + 9 * interval,
        symbol: {
          type: "simple-marker",
          color: "rgba(103, 0, 13, 0.9)",
          size: 54,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex + 8 * interval} - ${minIndex + 9 * interval}`
      },
      {
        minValue: minIndex + 9 * interval,
        maxValue: maxIndex,
        symbol: {
          type: "simple-marker",
          color: "rgba(69, 0, 10, 0.9)",
          size: 60,
          outline: {
            color: "white",
            width: 1
          }
        },
        label: `${minIndex + 9 * interval} - ${maxIndex}`
      }
    ]
  };

  map.add(accessibilityIndexLayer);

  legend.layerInfos = [{
    layer: accessibilityIndexLayer,
    title: '轨道站点服务缓冲区'
  }]

  const features = await accessibilityIndexLayer.queryFeatures().then(result => result.features);

  // 计算汇总数据
  computeRouteIndexSummary(features);
  showProjectWindow.value = true

  // 确保图表容器已经渲染完毕后再初始化图表
  await nextTick(() => {
    initECharts();
  });
};

const buildDefinitionExpression = () => {
  if (selectedLines.value.length > 0) {
    const lineNames = selectedLines.value.map(line => `'${line.name}'`).join(",");
    return `线路名称 IN (${lineNames})`; // 使用中文“线路名称”列名进行筛选
  }
  return "1=0";
};

const computeRouteIndexSummary = (features) => {
  const summary = {};

  features.forEach(feature => {
    const routeName = feature.attributes[`线路名称`];
    const stationName = feature.attributes[`站点名称`];
    const accessibilityIndex = feature.attributes['综合可达性指数'];
    const serviceIndex = feature.attributes['中心服务水平'];

    if (!summary[routeName]) {
      summary[routeName] = {
        accessibilityIndex: 0,
        serviceIndex: 0,
        stationCount: 0
      };
    }

    summary[routeName].accessibilityIndex += accessibilityIndex;
    summary[routeName].serviceIndex += serviceIndex;
    summary[routeName].stationCount += 1;
  });

  routeIndexSummary.value = summary;
};


const accessIndexBarChart = ref(null);
const serviceIndexBarChart = ref(null);

const initECharts = () => {
  // 条形图实例
  const accessChart = echarts.init(accessIndexBarChart.value);
  // 饼图实例
  const serviceChart = echarts.init(serviceIndexBarChart.value);

  // 准备数据
  const routes = Object.keys(routeIndexSummary.value);
  const accessibilityIndex = routes.map(route => (routeIndexSummary.value[route].accessibilityIndex / routeIndexSummary.value[route].stationCount).toFixed(2));
  const serviceIndex = routes.map(route => (routeIndexSummary.value[route].serviceIndex / routeIndexSummary.value[route].stationCount).toFixed(2));

  // 条形图配置项 - 显示各线路覆盖总人口
  const accessIndexBarOption = {
    title: {
      text: '综合可达性指数统计',
      left: 'center'
    },
    tooltip: {},
    xAxis: {
      type: 'category',
      data: routes
    },
    yAxis: {
      type: 'value'
    },
    series: [{
      name: '平均综合可达性指数',
      type: 'bar',
      data: accessibilityIndex
    }]
  };

  const serviceIndexBarOption = {
    title: {
      text: '中心服务水平统计',
      left: 'center'
    },
    tooltip: {},
    xAxis: {
      type: 'category',
      data: routes
    },
    yAxis: {
      type: 'value'
    },
    series: [{
      name: '平均中心服务水平',
      type: 'bar',
      data: serviceIndex
    }]
  };

  // 设置图表配置项
  accessChart.setOption(accessIndexBarOption);
  serviceChart.setOption(serviceIndexBarOption);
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
    <h3>可达分析工具</h3>

    <div class="window-content">
      <!-- 城市选择 -->
<!--      <n-select v-model:value="selectedCity" :options="cityOptions" label="选择城市" style="margin-bottom: 16px;" />-->

      <!-- 线路选择 -->
      <h4>请选择要分析的线路：</h4>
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

      <div class="option-item">
        分析模式：
        <n-select class="option-select" v-model:value="analysisMode" :options="analysisModeOptions" label="渲染模式" />
      </div>

      <!-- 执行可达性等级分析 -->
      <n-button type="primary" @click="executeAccessibilityAnalysis" style="margin: 16px 0;">
        执行可达性指数分析
      </n-button>

      <!-- 线路和站点选择 -->
<!--      <h4>请选择要分析的站点：</h4>-->
<!--      <n-cascader v-model:value="selectedStation" :options="stationOptions" placeholder="选择线路和站点" />-->

      <!-- 执行站点可达性分析 -->
<!--      <n-button type="primary" @click="executeStationAccessibilityAnalysis" style="margin-top: 16px;">-->
<!--        执行站点可达性分析-->
<!--      </n-button>-->
    </div>
  </div>

  <div v-if="showProjectWindow" class="action-window project-window">
    <n-button ghost circle type="error" size="small" @click="closeProjectWindow" class="close-button">
      <n-icon>
        <Close />
      </n-icon>
    </n-button>
    <h3>数据统计</h3>

    <div ref="accessIndexBarChart" style="width: 100%; height: 40%; margin-top: 20px;"></div>
    <div ref="serviceIndexBarChart" style="width: 100%; height: 50%; margin-top: 10px;"></div>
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

.option-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.option-select{
  width: 180px;
}
</style>
