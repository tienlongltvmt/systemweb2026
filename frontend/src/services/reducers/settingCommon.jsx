import { SET_BREADCRUMB, CLEAR_BREADCRUMB, SET_SETTING_COMMON, SET_SHOW_ICON_BACK } from '../actions/settingCommon';

const initialState = {
  breadcrumb: {
    items: []
  },
  isShowIconBack: false, // Mặc định hiển thị icon back
  // Có thể thêm các setting khác ở đây
  theme: 'light',
  language: 'vi',
  // ... các setting khác
};

const settingCommonReducer = (state = initialState, action) => {
  switch (action.type) {
    case SET_BREADCRUMB:
      return {
        ...state,
        breadcrumb: {
          ...state.breadcrumb,
          items: action.payload
        }
      };
    case CLEAR_BREADCRUMB:
      return {
        ...state,
        breadcrumb: {
          ...state.breadcrumb,
          items: []
        }
      };
    case SET_SETTING_COMMON:
      return {
        ...state,
        ...action.payload
      };
    case SET_SHOW_ICON_BACK:
      return {
        ...state,
        isShowIconBack: action.payload
      };
    default:
      return state;
  }
};

export default settingCommonReducer;
