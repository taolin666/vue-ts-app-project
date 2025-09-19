
import type { MutationTree, ActionTree, GetterTree } from 'vuex'
import type { State } from '../index'
import http from '@/utils/http'
interface NewsInfo {
  [index: string]: unknown
}
export interface NewsState {
  infos: NewsInfo
}

const state: NewsState = {
  infos: {}
};

const mutations: MutationTree<NewsState> = {
  updateNewsInfo(state, payload) {
    state.infos = payload
  }
};
const actions: ActionTree<NewsState, State> = {
  getNewsRemind(state, payload) {
    return http.get('/news/remind', payload)
  },
  putNewsRemind(state, payload) {
    return http.put('/news/remind', payload)
  }
};
const getters: GetterTree<NewsState, State> = {};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
  getters
}