<script setup>
import Map from "@geoscene/core/Map"
import MapView from "@geoscene/core/views/MapView";
import FeatureLayer from "@geoscene/core/layers/FeatureLayer";
import Legend from "@geoscene/core/widgets/Legend";
import Expand from "@geoscene/core/widgets/Expand";
import Color from "@geoscene/core/Color";
import UniqueValueRenderer from "@geoscene/core/renderers/UniqueValueRenderer";
import TextSymbol from "@geoscene/core/symbols/TextSymbol";
import LabelClass from "@geoscene/core/layers/support/LabelClass";
import {nextTick, onMounted, ref, watch} from "vue";
import { Close, Build, StatsChart } from "@vicons/ionicons5";
import { NFloatButton, NIcon, NButton, NSelect, NList, NListItem, NCheckbox, NSwitch } from "naive-ui";
import TileLayer from "@geoscene/core/layers/TileLayer";
import bufferRailLines from "@/data/service-analysis/BufferRailLines.json";
import * as echarts from 'echarts';

const railLinesLayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广佛一体化线路站点要素地图_WFL1/FeatureServer/1'
const railStationsLayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广佛一体化线路站点要素地图_WFL1/FeatureServer/0'
// 缓冲区要素服务URL
const buffer200LayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广州佛山缓冲区综合地图v2_WFL1/FeatureServer/2'
const buffer500LayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广州佛山缓冲区综合地图v2_WFL1/FeatureServer/1'
const buffer1000LayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广州佛山缓冲区综合地图v2_WFL1/FeatureServer/0'

// 地图和view定义
const map = new Map({
  basemap: "tianditu-vector",
});
let view;
let legend;
let populationGridLayer;
let poiHeatTileLayer;
const routePoiSummary = ref({});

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

  addLinesAndStationsToMap()
  loadLineOptions()

  populationGridLayer = new TileLayer({
    url: 'https://116.196.70.192/server/rest/services/Hosted/广州佛山人口栅格_WTL1/MapServer'
  });
  map.add(populationGridLayer);
  populationGridLayer.visible = false

  poiHeatTileLayer = new TileLayer({
    url: 'https://116.196.70.192/server/rest/services/Hosted/广州佛山POI核密度栅格_WTL1/MapServer',
    opacity: 0.5
  });
  map.add(poiHeatTileLayer);
  poiHeatTileLayer.visible = false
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
    const stations = bufferRailLines;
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
const showPOIHeatMap = ref(false);
const showRailAndStationFeature = ref(true); /*显示轨道要素*/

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

// 监听 showPopulationGrid 的变化
watch(showPopulationGrid, (newValue) => {
  if (newValue) {
    if (populationGridLayer) {
      populationGridLayer.visible = true;
    }
  } else {
    // 如果切换为 false，则隐藏图层
    if (populationGridLayer) {
      populationGridLayer.visible = false;
    }
  }
});

watch(showPOIHeatMap, (newValue) => {
  if (newValue) {
    if (poiHeatTileLayer) {
      poiHeatTileLayer.visible = true;
    }
  } else {
    // 如果切换为 false，则隐藏图层
    if (poiHeatTileLayer) {
      poiHeatTileLayer.visible = false;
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

  let inFieldText = '_已处理_tabletoexcel__'
  if (bufferRange.value === 1000){
    inFieldText = '_已处理_tabletoexcel_1__'
  }

  const popupTemplate = {
    title: "站点名称: {广州" + bufferRange.value + "缓冲区_站点名称}",
    content: [
      {
        type: "text",
        text: `
        <b>覆盖人口:</b> {广州${bufferRange.value}人口_sum}<br/>
        <b>覆盖POI总数:</b> {poi总数}<br/><br/>
        <b>各类POI数量:</b><br/>
      `
      },
      {
        type: "media",
        mediaInfos: [
          {
            title: "<b>各类POI数量分布</b>",
            type: "pie-chart",
            caption: "基于各类POI数量的分布",
            value: {
              fields: [
                `广州${bufferRange.value}缓冲区${inFieldText}餐饮美食`,
                `广州${bufferRange.value}缓冲区${inFieldText}公司企业`,
                `广州${bufferRange.value}缓冲区${inFieldText}购物消费`,
                `广州${bufferRange.value}缓冲区${inFieldText}交通设施`,
                `广州${bufferRange.value}缓冲区${inFieldText}金融机构`,
                `广州${bufferRange.value}缓冲区${inFieldText}旅游景点`,
                `广州${bufferRange.value}缓冲区${inFieldText}汽车相关`,
                `广州${bufferRange.value}缓冲区${inFieldText}商务住宅`,
                `广州${bufferRange.value}缓冲区${inFieldText}生活服务`,
                `广州${bufferRange.value}缓冲区${inFieldText}休闲娱乐`,
                `广州${bufferRange.value}缓冲区${inFieldText}医疗保健`,
                `广州${bufferRange.value}缓冲区${inFieldText}运动健身`
              ],
              tooltipField: "{name}",
              chartTitle: [
                "餐饮美食",
                "公司企业",
                "购物消费",
                "交通设施",
                "金融机构",
                "旅游景点",
                "汽车相关",
                "商务住宅",
                "生活服务",
                "休闲娱乐",
                "医疗保健",
                "运动健身"
              ]
            }
          }
        ]
      }
    ]
  };

  map.remove(serviceBufferFeatureLayer)
  serviceBufferFeatureLayer = new FeatureLayer({
    url: currentBufferLayerURL,
    definitionExpression: buildDefinitionExpression(),
    popupTemplate: popupTemplate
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
    const { min, max } = await queryPopulationStatistics();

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
  }else if (renderMode.value === "poi-gradual") {
    const { min, max } = await queryPOIStatistics();

    serviceBufferFeatureLayer.renderer = {
      type: "simple",
      symbol: {
        type: "simple-fill",
        color: "rgba(255, 255, 255, 0.6)",  // 白色，60%透明度，作为渐变的基础色
        outline: {
          color: "#000000",
          width: 0.5
        }
      },
      visualVariables: [{
        type: "color",
        field: `poi总数`,
        stops: [
          { value: min, color: "rgba(255, 255, 255, 0.6)" },  // 最小值白色，60%透明度
          { value: max, color: "rgba(0, 0, 255, 0.6)" }  // 最大值蓝色，60%透明度
        ]
      }]
    };
  }else if (renderMode.value === "poi-classify") {
    const { min, max } = await queryPOIStatistics();

    const interval = (max - min) / 4;  // 将范围划分为4个等级
    serviceBufferFeatureLayer.renderer = {
      type: "class-breaks",
      field: `poi总数`,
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
            color: "rgba(240, 240, 255, 0.6)",  // 浅蓝色，60%透明度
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
            color: "rgba(189, 215, 231, 0.6)",  // 中蓝色，60%透明度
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
            color: "rgba(107, 174, 214, 0.6)",  // 蓝色，60%透明度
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
            color: "rgba(33, 113, 181, 0.6)",  // 深蓝色，60%透明度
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

  const features = await serviceBufferFeatureLayer.queryFeatures().then(result => result.features);

  // 计算汇总数据
  computeRoutePoiSummary(features);
  showProjectWindow.value = true

  // 确保图表容器已经渲染完毕后再初始化图表
  await nextTick(() => {
    initECharts();
  });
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

const queryPOIStatistics = async () => {
  const query = serviceBufferFeatureLayer.createQuery();
  query.outStatistics = [
    {
      statisticType: "min",
      onStatisticField: `poi总数`,
      outStatisticFieldName: "minPOICount"
    },
    {
      statisticType: "max",
      onStatisticField: `poi总数`,
      outStatisticFieldName: "maxPOICount"
    }
  ];

  const response = await serviceBufferFeatureLayer.queryFeatures(query);
  const stats = response.features[0].attributes;
  console.log(stats)
  return {
    min: stats.minPOICount,
    max: stats.maxPOICount
  };
};

// 计算各线路的POI总数和人口数量汇总
const computeRoutePoiSummary = (features) => {
  const summary = {};

  features.forEach(feature => {
    const routeName = feature.attributes[`广州${bufferRange.value}缓冲区_线路名称`]; // 线路名称字段
    const stationName = feature.attributes[`广州${bufferRange.value}缓冲区_站点名称`]; // 站点名称字段
    const population = feature.attributes[`广州${bufferRange.value}人口_sum`]; // 人口数量字段
    const poiCount = feature.attributes['poi总数']; // POI总数字段

    if (!summary[routeName]) {
      summary[routeName] = {
        population: 0,
        poiCount: 0,
      };
    }

    summary[routeName].population += population;
    summary[routeName].poiCount += poiCount;
  });

  routePoiSummary.value = summary;
};

// 初始化 ECharts 图表
const initECharts = () => {
  // 条形图实例
  const barChart = echarts.init(routePoiBarChart.value);
  // 饼图实例
  const pieChart = echarts.init(routePoiPieChart.value);

  // 准备数据
  const routes = Object.keys(routePoiSummary.value);
  const populations = routes.map(route => routePoiSummary.value[route].population);
  const poiCounts = routes.map(route => routePoiSummary.value[route].poiCount);

  // 条形图配置项 - 显示各线路覆盖总人口
  const barOption = {
    title: {
      text: '各线路覆盖总人口统计',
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
      name: '覆盖人口',
      type: 'bar',
      data: populations
    }]
  };

  // 饼图配置项 - 显示各线路覆盖POI总数分布
  const pieOption = {
    title: {
      text: '各线路覆盖POI总数分布',
      left: 'center'
    },
    tooltip: {
      trigger: 'item'
    },
    // legend: {
    //   orient: 'vertical',
    //   left: 'left'
    // },
    series: [{
      name: 'POI总数',
      type: 'pie',
      radius: '50%',
      data: routes.map(route => ({
        value: poiCounts,
        name: route
      })),
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  };

  // 设置图表配置项
  barChart.setOption(barOption);
  pieChart.setOption(pieOption);
};


// 定义ECharts的ref
const routePoiBarChart = ref(null);
const routePoiPieChart = ref(null);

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
        <span>显示人口栅格：<n-switch v-model:value="showPopulationGrid" /></span>
        <span>显示POI热力图：<n-switch v-model:value="showPOIHeatMap" /></span>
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

    <div ref="routePoiBarChart" style="width: 100%; height: 40%; margin-top: 20px;"></div>
    <div ref="routePoiPieChart" style="width: 100%; height: 50%; margin-top: 10px;"></div>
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

.layer-options{
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.layer-options-label{
  margin-top: 10px;
}
</style>
