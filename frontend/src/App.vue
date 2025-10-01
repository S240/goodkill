<template>
	<router-view />
</template>

<script setup lang="ts" name="app">
import { watch,onBeforeMount, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
// 定义变量内容
const route = useRoute();

// 监听路由的变化，设置网站标题
watch(
	() => route.path,
);

onBeforeMount(() => {
});
// 页面加载时
onMounted(() => {
});

onUnmounted(() => {
});
</script>