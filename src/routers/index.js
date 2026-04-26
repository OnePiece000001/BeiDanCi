import { createRouter, createWebHistory } from "vue-router";

let routes = [
    {
        path: '/',
        name: 'home',
        redirect: '/shouye',
        //使用路由懒加载，解决太多组件一起加载会造成白屏问题
        component: () => import('../view/HomeVue.vue'),
        children: [
            {
                path: '/myBean',
                name: 'myBean',
                component: () => import('../components/MyBean.vue')
            },
            {
                path: '/shouye',
                name: 'shouye',
                component: () => import('../components/ShouYe.vue')
            },
            {
                path: '/learning',
                name: 'learning',
                component: () => import('../components/LearningVue.vue')
            },
            {
                path: '/review',
                name: 'review',
                component: () => import('../components/ReviewVue.vue')
            }
        ]
    },
    {
        path: '/:catchAll(.*)',
        name: '404',
        component: () => import('../view/NotFound.vue'),
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})
// 导出
export default router