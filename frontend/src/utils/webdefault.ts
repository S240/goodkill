// import { nextTick,  } from 'vue';
// import router from '/@/router/index';
// import pinia from '/@/stores/index';
// import { storeToRefs } from 'pinia';
// import { useThemeConfig } from '/@/config/baseconfig';


// /**
//  * 设置浏览器标题
//  * @method const title = useTitle(); ==> title()
//  */
// export function useTitle() {
// 	const stores = useThemeConfig(pinia);
// 	const { themeConfig } = storeToRefs(stores);
// 	nextTick(() => {
// 		let webTitle = '';
// 		let globalTitle: string = themeConfig.value.globalTitle;
// 		const { path, meta } = router.currentRoute.value;
// 		if (path === '/login') {
// 			webTitle = meta.title as string;
// 		} else {
// 			webTitle = (meta.title as string) || 'Page';
// 		}
// 		document.title = `${webTitle} - ${globalTitle}` || globalTitle;
// 	});
// }