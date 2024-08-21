<template>
  <div v-if="!isForgotPassword">
    <n-card title="用户登录">
      <n-form class="form">
        <n-form-item label="用户名或邮箱">
          <n-input v-model="usernameOrEmail" placeholder="请输入用户名或邮箱" />
        </n-form-item>
        <n-form-item label="密码">
          <n-input v-model="password" type="password" placeholder="请输入密码" />
        </n-form-item>
        <div class="inline-options">
          <n-checkbox v-model="autoLogin">自动登录</n-checkbox>
          <a @click="toggleForgotPassword">忘记密码?</a>
        </div>
        <n-form-item class="center-button-container">
          <n-button class="button" type="primary" @click="login">登录</n-button>
        </n-form-item>
      </n-form>
    </n-card>
  </div>

  <div v-else>
    <n-card title="找回密码">
      <n-form class="form">
        <n-form-item label="邮箱">
          <div class="email-verification">
            <n-input v-model="email" placeholder="请输入注册邮箱" />
            <n-button class="button verify-button" type="primary" @click="sendVerificationCode">发送验证码</n-button>
          </div>
        </n-form-item>
        <n-form-item label="验证码">
          <n-input v-model="verificationCode" placeholder="请输入验证码" />
        </n-form-item>
        <n-form-item label="新密码">
          <n-input v-model="newPassword" type="password" placeholder="请输入新密码" />
        </n-form-item>
        <n-form-item label="确认新密码">
          <n-input v-model="confirmNewPassword" type="password" placeholder="请再次输入新密码" />
        </n-form-item>
        <n-form-item class="center-button">
          <n-button type="primary" @click="resetPassword">找回密码</n-button>
        </n-form-item>
<!--        <n-form-item>-->
<!--          <h3>您也可以联系客服邮箱：watchcats202004@outlook.com</h3>-->
<!--        </n-form-item>-->
        <n-form-item class="center-button">
          <n-button @click="toggleForgotPassword">返回登录</n-button>
        </n-form-item>
      </n-form>
    </n-card>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { NCard, NForm, NFormItem, NButton, NInput, NCheckbox } from 'naive-ui'

const isForgotPassword = ref(false);
const usernameOrEmail = ref('');
const password = ref('');
const autoLogin = ref(false);

const email = ref('');
const verificationCode = ref('');
const newPassword = ref('');
const confirmNewPassword = ref('');

const toggleForgotPassword = () => {
  isForgotPassword.value = !isForgotPassword.value;
};

const login = () => {
  // 登录逻辑
};

const sendVerificationCode = () => {
  // 发送验证码逻辑
};

const resetPassword = () => {
  // 找回密码逻辑
};
</script>

<style scoped>
.form {
  line-height: 1.6; /* 缩小表单内各行的间距 */
}

.inline-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  margin-top: -16px; /* 将自动登录和忘记密码紧挨密码输入框 */
}

.email-verification {
  width: 100%;
  display: flex;
  align-items: center;
}

.email-verification n-input {
  flex-grow: 1;
  margin-right: 8px; /* 让发送验证码按钮和邮箱输入框之间有一点距离 */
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

h3{
  line-height: 1;
}
</style>
