<script setup>
import { ref } from 'vue';
import { NTabs, NTab, NSelect, NIcon, NButton, NAvatar, NDropdown } from "naive-ui";
import { SettingsOutline, Person } from "@vicons/ionicons5";
import { useRouter } from 'vue-router';
import ModalWindow from './components/ModalWindow.vue';

const selectedCity = ref('Guangzhou');
const cityOptions = ref([
  { label: '广州', value: 'Guangzhou' },
  { label: '佛山', value: 'Foshan' },
  { label: '东莞', value: 'Dongguan' },
  { label: '深圳', value: 'Shenzhen' },
  { label: '香港', value: 'HongKong'},
  {label: '澳门', value: 'Macau'},
  {label: '珠海', value: 'Zhuhai'},
]);

const userName = ref('未登录');
const router = useRouter();
const accountOptions = ref([
  {label: '登录', key: 'login'},
  {label: '注册', key: 'register'},
]);

const isModalVisible = ref(false); // 控制模态窗口的显示
const modalTitle = ref('');
const modalComponentName = ref('');

const handleAccountFunction = (key) => {
  modalTitle.value = key === 'login' ? '登录' : key === 'register' ? '注册' : '设置';
  modalComponentName.value = key;
  isModalVisible.value = true;
};

const handleTabChange = (tabName) => {
  router.push(`/${tabName}`);
};

const closeModal = () => {
  isModalVisible.value = false;
};
</script>

<template>
  <header>
    <div>
      <h2>广州佛山智慧轨道交通系统</h2>
    </div>

    <n-tabs class="main-tab" type="bar" size="large" animated @update:value="handleTabChange">
      <n-tab name="dashboard">全盘一张图</n-tab>
<!--      <n-tab name="operation-monitor">运行监控</n-tab>-->
      <n-tab name="rail-navi">轨道导航</n-tab>
      <n-tab name="service-analysis">服务分析</n-tab>
      <n-tab name="accessibility-analysis">可达分析</n-tab>
      <n-tab name="development-simulate">轨道建设模拟</n-tab>
    </n-tabs>

    <div class="top-right-bar">
<!--      <n-select class="city-select" v-model:value="selectedCity" :options="cityOptions"/>-->
      <n-button strong secondary circle @click="handleAccountFunction('settings')">
        <template #icon>
          <n-icon>
            <SettingsOutline/>
          </n-icon>
        </template>
      </n-button>
      <n-dropdown trigger="hover" :options="accountOptions" @select="handleAccountFunction">
        <div class="account-info">
          <n-avatar round>
            <n-icon>
              <Person/>
            </n-icon>
          </n-avatar>
          <span>{{ userName }}</span>
        </div>
      </n-dropdown>
    </div>
  </header>

  <main>
    <router-view></router-view>
  </main>

  <!-- 模态窗口 -->
  <ModalWindow
      v-if="isModalVisible"
      :title="modalTitle"
      :componentName="modalComponentName"
      @close="closeModal"
  />
</template>

<style scoped>
header {
  height: 60px;
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0 20px;
  gap: 20px;
}

main {
  height: calc(100vh - 60px);
  flex-grow: 1;
}

.main-tab {
  max-width: 650px;
}

.city-select {
  width: 80px;
}

.top-right-bar {
  position: absolute;
  right: 50px;
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 20px;
}

.account-info {
  display: flex;
  align-items: center;
  gap: 10px;
}
</style>
