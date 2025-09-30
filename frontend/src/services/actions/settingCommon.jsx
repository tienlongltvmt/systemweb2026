export const SET_BREADCRUMB = 'SET_BREADCRUMB';
export const CLEAR_BREADCRUMB = 'CLEAR_BREADCRUMB';
export const SET_SETTING_COMMON = 'SET_SETTING_COMMON';
export const SET_SHOW_ICON_BACK = 'SET_SHOW_ICON_BACK';

export const setBreadcrumb = (items) => ({
  type: SET_BREADCRUMB,
  payload: items
});

export const clearBreadcrumb = () => ({
  type: CLEAR_BREADCRUMB
});

export const setSettingCommon = (settings) => ({
  type: SET_SETTING_COMMON,
  payload: settings
});

export const setShowIconBack = (isShow) => ({
  type: SET_SHOW_ICON_BACK,
  payload: isShow
});
