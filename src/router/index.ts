import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import store from '@/stores'
import type { StateAll } from '@/stores'
import _ from 'loadsh'
import { isEmpty } from 'loadsh'
const Home = () => import('@/views/Home/Home.vue')
const Login = () => import ("@/views/Login/Login.vue")
const Apply = () => import ("@/views/Apply/Apply.vue")
const Check = () => import ("@/views/Check/Check.vue")
const Signs = () => import ("@/views/Signs/Signs.vue")
const Exception = () => import ("@/views/Exception/Exception.vue")
const NotFound = () => import ("@/views/NotFound/NotFound.vue")
const NotAuth = () => import ("@/views/NotAuth/NotAuth.vue")
const NotServer = () => import ("@/views/NotServer/NotServer.vue")
// createRouter
// history: createWebHistory(import.meta.env.BASE_URL),

declare module 'vue-router' {
  interface RouterMeta {
    menu ?: boolean
    title ?: string
    icon ?: string
    auth ?: boolean
  }
}

const routes: Array<RouteRecordRaw>=[
  {
    path:'/',
    name: 'home',
    component: Home,
    redirect: {
      path: 'sign'
    },
    meta: {
      menu: true,
      title: '考勤管理',
      icon: 'document-copy',
      auth: true
    },
    children: [
      {
        path:'sign',
        name: 'sign',
        component: Signs,
        meta: {
          menu: true,
          title: '在线打卡签到',
          icon: 'calendar',
          auth: true
        },
        async beforeEnter(to, from, next) {
          const usersInfo = (store.state as StateAll).users.infos;
          const signsInfo = (store.state as StateAll).signs.infos;
          if (_.isEmpty(signsInfo)) {
            const res = await store.dispatch('signs/getTimes',{userid: usersInfo._id});
            if (res.data.errcode == 0) {
              store.commit('signs/updateInfos', res.data.infos)
            } else {
              return
            }
            const newsRemindRes = await store.dispatch('news/getNewsRemind',{userid: usersInfo._id});
            if (newsRemindRes.data.errcode == 0) {
              // newsRemindRes.data.info.applicant = true
              // newsRemindRes.data.info.approver = true
              console.log('newsRemindRes', newsRemindRes)
              store.commit('news/updateNewsInfo', newsRemindRes.data.info)
            }
            next()
          } else {
            next()
          }
        }
      },
      {
        path:'apply',
        name: 'apply',
        component: Apply,
        meta: {
          menu: true,
          title: '添加考勤审批',
          icon: 'document-add',
          auth: true,
        },
        async beforeEnter(to, from, next) {
          const usersInfo = (store.state as StateAll).users.infos;
          const checkApplyList = (store.state as StateAll).checks.applyList;
          const newInfo = (store.state as StateAll).news.infos;
          if (_.isEmpty(checkApplyList)) {
            const res = await store.dispatch('checks/getApply',{applicantid: usersInfo._id})
            if (res.data.errcode == 0) {
              store.commit('checks/updateApplyList', res.data.rets)
            }
            if (newInfo.applicant) {
              const res = await store.dispatch('news/putNewsRemind',{userid: usersInfo._id, applicant: false})
              if (res.data.errcode == 0) {
                store.commit('news/updateNewsInfo', res.data.info)
              }
            }
            next()
          } else {
            next()
          }
        }
      },
      {
        path:'check',
        name: 'check',
        component: Check,
        meta: {
          menu: true,
          title: '我的考勤审批',
          icon: 'finished',
          auth: true,
        },
        async beforeEnter(to, from, next) {
          const usersInfo = (store.state as StateAll).users.infos;
          const checkList = (store.state as StateAll).checks.checkList;
          const newInfo = (store.state as StateAll).news.infos;
          if (_.isEmpty(checkList)) {
            const res = await store.dispatch('checks/getApply',{approverid: usersInfo._id})
            if (res.data.errcode == 0) {
              store.commit('checks/updateCheckList', res.data.rets)
            }
            const newsRemindRes = await store.dispatch('news/getNewsRemind',{userid: usersInfo._id});
            console.log('newsRemindRes', newsRemindRes)
            if (newsRemindRes.data.errcode == 0) {
              newsRemindRes.data.info.applicant = true
              newsRemindRes.data.info.approver = true
              console.log('newsRemindRes', newsRemindRes)
              store.commit('news/updateNewsInfo', newsRemindRes.data.info)
            }
            if (newInfo.approver) {
              const res = await store.dispatch('news/putNewsRemind',{userid: usersInfo._id, approver: false})
              if (res.data.errcode == 0) {
                store.commit('news/updateNewsInfo', res.data.info)
              }
            }
            next()
          } else {
            next()
          }
        }
      },
      {
        path:'exception',
        name: 'exception',
        component: Exception,
        meta: {
          menu: true,
          title: '异常考勤查询',
          icon: 'warning',
          auth: true,
        },
        async beforeEnter(to, from, next) {
          const usersInfo = (store.state as StateAll).users.infos;
          const signsInfo = (store.state as StateAll).signs.infos;
          const checkApplyList = (store.state as StateAll).checks.applyList;
          if (_.isEmpty(signsInfo)) {
            const res = await store.dispatch('signs/getTimes',{userid: usersInfo._id})
            if (res.data.errcode == 0) {
              store.commit('signs/updateInfos', res.data.infos)
            } else {
              return
            }
            next()
          } else {
            next()
          }
          if (_.isEmpty(checkApplyList)) {
            const res = await store.dispatch('checks/getApply',{applicantid: usersInfo._id})
              if (res.data.errcode == 0) {
                store.commit('checks/updateApplyList', res.data.rets)
              }
              next()
          } else {
            next()
          }
        }
      },
    ]
  },
  {
    path:'/login',
    name: 'LoginView',
    component: Login
  },
  {
    path:'/:pathMatch(.*)*',
    name: 'notFound',
    component: NotFound
  },
  {
    path:'/notAuth',
    name: 'notAuth',
    component: NotAuth
  },
  {
    path:'/notServer',
    name: 'notServer',
    component: NotServer
  },
]
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

router.beforeEach((to, from, next) => {
  const token = (store.state as StateAll).users.token
  const info = (store.state as StateAll).users.infos
  if (to.meta.auth && _.isEmpty(info)) {
    if (token) {
      store.dispatch('users/getInfo').then((res) => {
        if (res.data.errcode == 0) {
          store.commit('users/updateInfo', res.data.infos)
          console.log('res.data.infos', res.data.infos)
          if (!res.data.infos.permission.includes(to.name)) {
            next('/notAuth')
          }
          next()
        }
      })
    } else {
      next('/login')
    }
  } else {
    if (token && to.path == '/login') {
      next('/')
    }
    next()
  }
})

export default router

// import { createRouter, createWebHistory } from 'vue-router'

// const router = createRouter({
//   history: createWebHistory(import.meta.env.BASE_URL),
//   routes: [],
// })

// export default router
