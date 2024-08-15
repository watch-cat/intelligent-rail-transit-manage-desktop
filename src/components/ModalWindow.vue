<!-- ModalWindow.vue -->
<template>
  <div class="modal-overlay">
    <div class="modal-content" @click.stop>
      <div class="modal-header">
        <h2>{{ title }}</h2>
        <n-button strong secondary circle @click="closeModal">
          <template #icon>
            <n-icon><Close /></n-icon>
          </template>
        </n-button>
      </div>
      <div class="modal-body">
        <component :is="currentComponent" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { Close } from '@vicons/ionicons5';
import { NButton, NIcon } from "naive-ui";
import Login from '../components/Login.vue';
import Register from '../components/Register.vue';
import Settings from '../components/Settings.vue';

const emit = defineEmits(['close']);
const props = defineProps({
  title: String,
  componentName: String,
});

const componentsMap = {
  login: Login,
  register: Register,
  settings: Settings,
};

const currentComponent = ref(componentsMap[props.componentName]);

const closeModal = () => {
  emit('close');
};
</script>

<style scoped>
h2{
  line-height: 10px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  width: 80%;
  height: 80%;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  border-bottom: 1px solid #ddd;
}

.modal-body {
  flex-grow: 1;
  padding: 20px;
  overflow-y: auto;
}
</style>
