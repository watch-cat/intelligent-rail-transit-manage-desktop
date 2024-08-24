<template>
  <div>
    <n-card title="用户注册">
      <n-form class="form">
        <div v-if="false"> <!--暂时隐藏邮箱验证码功能，未来可以绑定变量-->
          <n-form-item label="邮箱">
            <div class="email-verification">
              <n-input v-model="email" placeholder="请输入注册邮箱" />
              <n-button class="button verify-button" type="primary" @click="sendVerificationCode">获取验证码</n-button>
            </div>
          </n-form-item>
          <n-form-item label="验证码">
            <n-input v-model="verificationCode" placeholder="请输入验证码" />
          </n-form-item>
        </div>
        <n-form-item label="用户名">
          <n-input v-model="username" placeholder="请输入用户名" />
        </n-form-item>
        <n-form-item label="密码">
          <n-input v-model="password" type="password" placeholder="请输入密码" />
        </n-form-item>
        <n-form-item label="确认密码">
          <n-input v-model="confirmPassword" type="password" placeholder="请再次输入密码" />
        </n-form-item>
        <n-form-item class="center-button-container">
          <n-button class="button" type="primary" @click="register">注册</n-button>
        </n-form-item>
      </n-form>
    </n-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { NCard, NForm, NFormItem, NInput, NButton } from 'naive-ui';

const email = ref('');
const verificationCode = ref('');
const username = ref('');
const password = ref('');
const confirmPassword = ref('');

const sendVerificationCode = () => {
  // 发送验证码逻辑
};

const register = () => {
  // 注册逻辑
};
</script>

<style scoped>
.form {
  line-height: 1.6; /* 缩小表单内各行的间距 */
}

.email-verification {
  width: 100%;
  display: flex;
  align-items: center;
}

.email-verification n-input {
  flex-grow: 1;
  margin-right: 8px; /* 让获取验证码按钮和邮箱输入框之间有一点距离 */
}

.center-button-container {
  display: flex;
  justify-content: center;
  margin-top: -8px; /* 缩小按钮和上一个表单项之间的距离 */
}

.button{
  width: 100px;
}

.verify-button{
  margin-left: 8px;
}
</style>
