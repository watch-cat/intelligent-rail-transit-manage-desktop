<script setup>
import Map from "@geoscene/core/Map"
import MapView from "@geoscene/core/views/MapView";
import { onMounted, ref } from "vue";
import { Document, Close } from "@vicons/ionicons5";
import { NFloatButton, NIcon, NButton, NRadioGroup, NRadio, NCascader, NAutoComplete, NTabs, NTabPane, NTimeline, NTimelineItem } from "naive-ui";

const map = new Map({
  basemap: "tianditu-vector", // 底图图层服务
});

onMounted(() => {
  const view = new MapView({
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

const showNaviWindow = ref(true);
const activeTab = ref("station-navi");

const startMode = ref("cascader");
const endMode = ref("cascader");
const startPoint = ref(null);
const endPoint = ref(null);

const routePlanned = ref(false);
const routeTimeline = ref([]);

const stationOptions = [
  {
    label: '广州',
    value: 'guangzhou',
    children: [
      {
        label: '1号线',
        value: 'line1',
        children: [
          { label: '西朗', value: 'xilang' },
          { label: '坑口', value: 'kengkou' },
          // 其他站点...
        ],
      },
      // 其他线路...
    ],
  },
  // 其他城市...
];

const stationNames = ['西朗', '坑口', '花地湾', '芳村', '黄沙', '长寿路', '陈家祠'];

const poiStartPoint = ref(null);
const poiEndPoint = ref(null);

const poiRoutePlanned = ref(false);
const poiRouteTimeline = ref([]);

const poiNames = ['天河城', '广州塔', '白云山', '越秀公园', '珠江新城'];

const planRoute = () => {
  routePlanned.value = true;
  routeTimeline.value = [
    `起始站: ${startPoint.value}`,
    '中间站 3 个',
    '换乘站 1 个',
    `终点站: ${endPoint.value}`
  ];
};

const planPoiRoute = () => {
  poiRoutePlanned.value = true;
  poiRouteTimeline.value = [
    `起始点: ${poiStartPoint.value}`,
    '行驶路径 2 公里',
    `终点: ${poiEndPoint.value}`
  ];
};

const openNaviWindow = () => {
  showNaviWindow.value = true;
}

const closeNaviWindow = () => {
  showNaviWindow.value = false;
};

// const showProjectWindow = ref(false);
//
// const openProjectWindow = () => {
//   showProjectWindow.value = true;
// }
//
// const closeProjectWindow = () => {
//   showProjectWindow.value = false;
// }

</script>

<template>
  <div id="main-map" />

  <n-float-button :width="80" :left="60" :top="80" shape="circle" @click="openNaviWindow">
    <n-icon>
      <Document  />
    </n-icon>
    <template #description>
      ↓分析窗口
    </template>
  </n-float-button>

<!--  <n-float-button :width="80" :right="60" :top="80" shape="circle" @click="openProjectWindow">-->
<!--    <n-icon>-->
<!--      <Document  />-->
<!--    </n-icon>-->
<!--    <template #description>-->
<!--      ↓项目窗口-->
<!--    </template>-->
<!--  </n-float-button>-->

  <div v-if="showNaviWindow" class="action-window navi-window">
    <n-button ghost circle type="error" size="small" @click="closeNaviWindow" class="close-button">
      <n-icon>
        <Close />
      </n-icon>
    </n-button>
    <h3>轨道导航工具</h3>

    <n-tabs v-model:value="activeTab">
      <n-tab-pane name="station-navi" tab="站点导航">
        <div class="station-navi">
          <!-- 起点选择 -->
          <div class="navi-section">
            <n-radio-group v-model:value="startMode" name="startMode">
              <n-radio value="cascader">下拉选择</n-radio>
              <n-radio value="autocomplete">文本输入</n-radio>
            </n-radio-group>

            <div v-if="startMode === 'cascader'">
              <n-cascader v-model:value="startPoint" :options="stationOptions" placeholder="选择起点" />
            </div>
            <div v-else>
              <n-auto-complete v-model:value="startPoint" :options="stationNames" placeholder="输入起点" />
            </div>
          </div>

          <!-- 终点选择 -->
          <div class="navi-section">
            <n-radio-group v-model:value="endMode" name="endMode">
              <n-radio value="cascader">下拉选择</n-radio>
              <n-radio value="autocomplete">文本输入</n-radio>
            </n-radio-group>

            <div v-if="endMode === 'cascader'">
              <n-cascader v-model:value="endPoint" :options="stationOptions" placeholder="选择终点" />
            </div>
            <div v-else>
              <n-auto-complete v-model:value="endPoint" :options="stationNames" placeholder="输入终点" />
            </div>
          </div>

          <!-- 路线规划按钮 -->
          <n-button type="primary" @click="planRoute">路线规划</n-button>

          <!-- 路线信息显示 -->
          <div class="route-info">
            <n-timeline v-if="routePlanned">
              <n-timeline-item v-for="(point, index) in routeTimeline" :key="index">
                {{ point }}
              </n-timeline-item>
            </n-timeline>
            <p v-else>尚未规划路线</p>
          </div>
        </div>
      </n-tab-pane>

      <n-tab-pane name="poi-navi" tab="POI导航">
        <div class="poi-navi">
          <!-- 起点输入 -->
          <n-auto-complete v-model:value="poiStartPoint" :options="poiNames" placeholder="输入起点" style="margin-bottom: 16px;" />

          <!-- 终点输入 -->
          <n-auto-complete v-model:value="poiEndPoint" :options="poiNames" placeholder="输入终点" style="margin-bottom: 16px;" />

          <!-- 路线规划按钮 -->
          <n-button type="primary" @click="planPoiRoute">路线规划</n-button>

          <!-- 路线信息显示 -->
          <div class="route-info">
            <n-timeline v-if="poiRoutePlanned">
              <n-timeline-item v-for="(point, index) in poiRouteTimeline" :key="index">
                {{ point }}
              </n-timeline-item>
            </n-timeline>
            <p v-else>尚未规划路线</p>
          </div>
        </div>
      </n-tab-pane>
    </n-tabs>
  </div>

<!--  <div v-if="showProjectWindow" class="action-window project-window">-->
<!--    <n-button ghost circle type="error" size="small" @click="closeProjectWindow" class="close-button">-->
<!--      <n-icon>-->
<!--        <Close />-->
<!--      </n-icon>-->
<!--    </n-button>-->
<!--    <h3>项目窗口</h3>-->
<!--  </div>-->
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

.navi-window {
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
  justify-content: space-between; /* 在内容之间保持空间 */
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

.navi-section {
  margin-bottom: 16px;
}

.route-info {
  margin-top: 16px;
}
</style>
