<template>
  <!-- <el-breadcrumb separator="/">
    <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.path">{{ item.meta?.title }}</el-breadcrumb-item>
  </el-breadcrumb> -->
  <el-breadcrumb separator="/">
  <!--  :to="{ path: item.path }" -->
    <el-breadcrumb-item v-for="item in breadCrumbs" :key="item.path">{{item.name}}</el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup lang="ts">
// import { computed } from 'vue';
// import { useRoute } from 'vue-router'
// const route = useRoute()
// const breadcrumbs = computed(()=> route.matched)
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute()
console.log(route)
const breadCrumbs = computed(() => route.matched)
</script>

<style scoped lang="scss">
.el-breadcrumb {
    background: #fff;
    height: 40px;
    display: flex;
    align-items: center;
    padding-left: 30px;
}
</style>