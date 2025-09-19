<template>
  <div class="apply-title">
    <el-space>
      <el-input v-model="searchWord" placeholder="请输入搜索关键词" />
      <el-button type="primary" icon="search">搜索</el-button>
      <el-divider direction="vertical"></el-divider>
      <el-radio-group v-model="approverType">
        <el-radio-button label="全部" />
        <el-radio-button label="待审批" />
        <el-radio-button label="已通过" />
        <el-radio-button label="未通过" />
      </el-radio-group>
    </el-space>
    <div class="apply-table">
      <el-table :data="pageCheckList" border>
        <el-table-column prop="applicantname" label="申请人" width="180" />
        <el-table-column prop="reason" label="审批事由" width="180" />
        <el-table-column prop="time" label="时间">
          <template #default="scope">
            {{ scope.row.time.join(" - ") }}
          </template>
        </el-table-column>
        <el-table-column prop="note" label="备注" />
        <el-table-column prop="approvername" label="审批人" width="180">
          <template #default="scope">
            <el-button
              @click="handlePutApply(scope.row._id, '已通过', scope.row.applicantid)"
              type="success"
              icon="check"
              size="small"
              circle
            ></el-button>
            <el-button
              @click="handlePutApply(scope.row._id, '未通过', scope.row.applicantid)"
              type="danger"
              icon="close"
              size="small"
              circle
            ></el-button>
          </template>
        </el-table-column>
        <el-table-column prop="state" label="状态" width="180" />
      </el-table>
      <el-pagination
        small
        background
        layout="prev, pager, next"
        :total="checkList.length"
        :page-size="pageSize"
        @current-change="handleChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, ref, computed } from "vue";
import { useStore } from "@/stores";
import { ElMessage } from "element-plus";
defineComponent({
  name: "CheckViwe",
});
const store = useStore();
const searchWord = ref("");
const defaultType = "全部";
const approverType = ref(defaultType);
const pageSize = ref(2);
const pageCurrent = ref(1);
const usersInfo = computed(() => store.state.users.infos);

const checkList = computed(() =>
  store.state.checks.checkList.filter(
    (v) =>
      (v.state == approverType.value || approverType.value == defaultType) &&
      (v.note as string).includes(searchWord.value)
  )
);
const pageCheckList = computed(() =>
  checkList.value.slice(
    (pageCurrent.value - 1) * pageSize.value,
    pageSize.value * pageCurrent.value
  )
);

const handleChange = (v: number) => {
  pageCurrent.value = v;
};
const handlePutApply = (id: string, state: "已通过" | "未通过", applicantid: string) => {
  store.dispatch("checks/putApply", { _id: id, state }).then((res) => {
    if (res.data.errcode == 0) {
      store
        .dispatch("checks/getApply", { approverid: usersInfo.value._id })
        .then((res) => {
          console.log("res", res);
          if (res.data.errcode == 0) {
            store.commit("checks/updateCheckList", res.data.rets);
            console.log("pageCheckList", pageCheckList.value);
          }
        });
      store.dispatch("news/putNewsRemind", { userid: applicantid, applicant: true });
      ElMessage.success("操作成功");
    } else {
      ElMessage.error("操作失败");
    }
  });
};
</script>

<style lang="scss" scoped></style>
