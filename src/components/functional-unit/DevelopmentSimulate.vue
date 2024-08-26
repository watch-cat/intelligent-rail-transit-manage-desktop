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
import { onMounted, ref } from "vue";
import { Document, Close, EllipsisHorizontal, Pencil } from "@vicons/ionicons5";
import { NFloatButton, NIcon, NButton, NDropdown, NSelect, NList, NListItem, NTabs, NTabPane, NInput,  NDivider } from "naive-ui";

const railLinesLayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广佛一体化线路站点要素地图_WFL1/FeatureServer/1'
const railStationsLayerURL = 'https://116.196.70.192/server/rest/services/Hosted/广佛一体化线路站点要素地图_WFL1/FeatureServer/0'

const map = new Map({
  basemap: "tianditu-vector",
});

onMounted(() => {
  let view;
  view = new MapView({
    map: map,
    center: [113.260181, 23.131425], // 经度，纬度
    zoom: 14,
    constraints: {
      minZoom: 7,
      maxZoom: 18
    },
    container: "main-map"
  });

  addLinesAndStationsToMap()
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

const activeTab = ref("existing");
const selectedCity = ref(null);
const newLineName = ref("");
const selectedLine = ref(null);
const startStation = ref(null);
const endStation = ref(null);

const cityOptions = [
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
  { label: '珠海', value: 'zhuhai' },
  { label: '佛山', value: 'foshan' },
  { label: '东莞', value: 'dongguan' },
  // 其他城市选项...
];

const existingLines = ref([
  { name: '1号线', id: 1 },
  { name: '2号线', id: 2 },
  // 其他已有线路...
]);

const userLines = ref([
  { name: '用户线路A', id: 'A' },
  { name: '用户线路B', id: 'B' },
  // 其他用户线路...
]);

const stations = ref([
  { label: '站点1', value: 'station1' },
  { label: '站点2', value: 'station2' },
  // 其他站点选项...
]);

const createNewLine = () => {
  // 新建用户线路的逻辑
};

const selectLine = (line) => {
  selectedLine.value = line;
};

const handleDropdownSelect = (key) => {
  if (key === 'delete') {
    // 删除线路的逻辑
  } else if (key === 'clear') {
    // 清空修改的逻辑
  }
};

const extendFromStart = () => {
  // 从首站延伸的逻辑
};

const extendFromEnd = () => {
  // 从末站延伸的逻辑
};

const insertStation = () => {
  // 在两站间插入站点的逻辑
};

const currentProject = ref(null);
const newProjectName = ref("");
const projectList = ref([
  { name: '项目A', id: 'A' },
  { name: '项目B', id: 'B' },
  { name: '项目C', id: 'C' },
]);

const selectProject = (project) => {
  currentProject.value = project.name;
};

const deleteProject = (project) => {
  projectList.value = projectList.value.filter(p => p.id !== project.id);
  if (currentProject.value === project.name) {
    currentProject.value = null;
  }
};

const createProject = () => {
  if (newProjectName.value) {
    projectList.value.push({ name: newProjectName.value, id: new Date().getTime().toString() });
    newProjectName.value = "";
  }
};

</script>

<template>
  <div id="main-map" />

  <n-float-button :width="80" :left="60" :top="80" shape="circle" @click="openAnalysisWindow">
    <n-icon>
      <Pencil  />
    </n-icon>
    <template #description>
      线路编辑
    </template>
  </n-float-button>

  <n-float-button :width="80" :right="60" :top="80" shape="circle" @click="openProjectWindow">
    <n-icon>
      <Document  />
    </n-icon>
    <template #description>
      项目管理
    </template>
  </n-float-button>

  <div v-if="showAnalysisWindow" class="action-window analysis-window">
    <n-button ghost circle type="error" size="small" @click="closeAnalysisWindow" class="close-button">
      <n-icon>
        <Close />
      </n-icon>
    </n-button>
    <h3>轨道线路编辑工具</h3>

    <div class="window-content">
      <!-- 线路选择区域 -->
      <n-tabs type="line" v-model:value="activeTab">
        <n-tab-pane name="existing" tab="已有线路">
          <n-select v-model:value="selectedCity" :options="cityOptions" placeholder="选择城市" style="margin-bottom: 16px;" />
          <n-list>
            <n-list-item v-for="line in existingLines" :key="line.name">
              <div class="list-item-content">
                <span>{{ line.name }}</span>
                <n-button size="small" @click="selectLine(line)">选择</n-button>
              </div>
              <template #suffix>
                <n-dropdown trigger="click" @select="handleDropdownSelect">
                  <n-button size="small" circle>
                    <template #icon>
                      <EllipsisHorizontal />
                    </template>
                  </n-button>
                </n-dropdown>
              </template>
            </n-list-item>
          </n-list>
        </n-tab-pane>

        <n-tab-pane name="user" tab="用户线路">
          <n-input class="in-window-n-input" v-model:value="newLineName" placeholder="输入新线路名称" />
          <n-button type="primary" @click="createNewLine">新建线路</n-button>
          <n-list style="margin-top: 16px;">
            <n-list-item v-for="line in userLines" :key="line.name">
              <div class="list-item-content">
                <span>{{ line.name }}</span>
                <n-button size="small" @click="selectLine(line)">选择</n-button>
                <n-dropdown trigger="click" @select="handleDropdownSelect">
                  <n-button size="small" type="default">更多</n-button>
                </n-dropdown>
              </div>
            </n-list-item>
          </n-list>
        </n-tab-pane>
      </n-tabs>

      <n-divider style="margin: 10px;" />

      <!-- 编辑操作区域 -->
      <div v-if="selectedLine" class="editor-section">
        <h4>线路编辑</h4>
        <n-list>
          <n-list-item v-for="station in stations" :key="station.label">
            <div class="list-item-content">
              <span>{{ station.label }}</span>
<!--              <n-button size="small" @click="selectLine(line)">删除</n-button>-->
              <n-dropdown trigger="click" @select="handleDropdownSelect">
                <n-button size="small" type="default">删除</n-button>
              </n-dropdown>
            </div>
          </n-list-item>
        </n-list>
        <n-button type="primary" @click="extendFromStart">从首站延伸</n-button>
        <n-button type="primary" @click="extendFromEnd">从末站延伸</n-button>
        <n-select v-model:value="startStation" :options="stations" label="选择起始站" style="margin-top: 16px;" />
        <n-select v-model:value="endStation" :options="stations" label="选择终点站" style="margin-top: 8px;" />
        <n-button type="primary" @click="insertStation">在两站间插入站点</n-button>
      </div>
      <div v-else class="editor-section">
        <p>请选择线路进行编辑</p>
      </div>
    </div>
  </div>

  <div v-if="showProjectWindow" class="action-window project-window">
    <n-button ghost circle type="error" size="small" @click="closeProjectWindow" class="close-button">
      <n-icon>
        <Close />
      </n-icon>
    </n-button>
    <h3>项目管理窗口</h3>

    <div class="window-content">
      <!-- 当前项目名称显示 -->
      <div v-if="currentProject" class="current-project">
        <n-tag type="info">当前项目: {{ currentProject }}</n-tag>
      </div>

      <!-- 项目列表 -->
      <n-list>
        <n-list-item v-for="project in projectList" :key="project.name">
          <div class="list-item-content">
            <span>{{ project.name }}</span>
            <div class="list-item-actions">
              <n-button size="small" @click="selectProject(project)">选择</n-button>
              <n-button size="small" type="error" @click="deleteProject(project)">删除</n-button>
            </div>
          </div>
        </n-list-item>
      </n-list>

      <!-- 新建项目 -->
      <div class="new-project">
        <n-input v-model:value="newProjectName" placeholder="输入新项目名称" style="margin-right: 8px;" />
        <n-button type="primary" @click="createProject">新建项目</n-button>
      </div>
    </div>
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
  padding: 0 10px;
}

h3 {
  margin: 0 0 10px;
  font-size: 18px;
}

h4{
  margin: 0;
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

.list-item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.editor-section {
  display: flex;
  flex-direction: column;
  margin-top: 16px;
  gap: 10px;
}

.current-project {
  margin-bottom: 20px;
}

.list-item-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.list-item-actions {
  display: flex;
  gap: 8px;
}

.new-project {
  display: flex;
  align-items: center;
}

.in-window-n-input{
  width: 60%;
  margin-right: 15px;
}
</style>
