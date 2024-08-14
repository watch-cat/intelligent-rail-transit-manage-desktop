<script setup>
import {NTabs, NTab, NSelect, NIcon, NButton, NAvatar, NFloatButton} from "naive-ui";
import {SettingsOutline, Person, Document} from "@vicons/ionicons5";
import {ref} from "vue";
import {RouterView, useRouter} from "vue-router";

const selectedCity = ref('Guangzhou')
const options = ref([
  {
    label: '广州',
    value: 'Guangzhou'
  },
  {
    label: '佛山',
    value: 'Foshan'
  },
  {
    label: '东莞',
    value: 'Dongguan'
  },
  {
    label: '深圳',
    value: 'Shenzhen'
  },
  {
    label: '香港',
    value: 'HongKong'
  },
  {
    label: '澳门',
    value: 'Macau'
  },
  {
    label: '珠海',
    value: 'Zhuhai'
  },
])

const router = useRouter()

const handleTabChange = (tabName) => {
  console.log(tabName)
  router.push(`/${tabName}`)
}

</script>

<template>
  <header>
    <div>
      <h2>大湾区智慧轨道交通系统</h2>
    </div>

    <n-tabs class="main-tab" type="bar" size="large" animated @update:value="handleTabChange">
      <n-tab name="dashboard">
        全盘一张图
      </n-tab>
      <n-tab name="operation-monitor">
        运行监控
      </n-tab>
      <n-tab name="rail-navi">
        轨道导航
      </n-tab>
      <n-tab name="service-analysis">
        服务分析
      </n-tab>
      <n-tab name="accessibility-analysis">
        可达分析
      </n-tab>
      <n-tab name="development-simulate">
        轨道建设模拟
      </n-tab>
    </n-tabs>

    <div class="top-right-bar">
      <n-select class="city-select" v-model:value="selectedCity" :options="options" />
      <n-button strong secondary circle>
        <template #icon>
          <n-icon><SettingsOutline /></n-icon>
        </template>
      </n-button>
      <n-avatar class="avatar-class" round>
        <n-icon>
          <Person />
        </n-icon>
      </n-avatar>
    </div>

  </header>

  <main>
<!--    <keep-alive>-->
<!--      <router-view></router-view>-->
<!--    </keep-alive>-->
    <router-view></router-view>

<!--    <n-float-button style="z-index: 1000;" :width="80" :left="60" :top="80" shape="circle">-->
<!--      <n-icon>-->
<!--        <Document  />-->
<!--      </n-icon>-->
<!--      <template #description>-->
<!--        ↓分析窗口-->
<!--      </template>-->
<!--    </n-float-button>-->

<!--    <n-float-button style="z-index: 1000;" :width="80" :right="60" :top="80" shape="circle">-->
<!--      <n-icon>-->
<!--        <Document  />-->
<!--      </n-icon>-->
<!--      <template #description>-->
<!--        ↓文件窗口-->
<!--      </template>-->
<!--    </n-float-button>-->
  </main>
</template>

<style scoped>
header{
  height: 60px;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0 20px;
  gap: 20px;
}

main{
  height: calc(100vh - 60px);
  flex-grow: 1;
}

.main-tab{
  max-width: 650px;
}

.city-select{
  width: 80px;
}

.top-right-bar{
  position: absolute;
  right: 50px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap:20px;
}

</style>
