import {PATH_ROUTE} from '@constants/pathRoute';
import { ActivityIcon,Category,Chart,Document,Work } from '@assets/icon/index';
import {icons} from '@assets/index';
export const LIST_MENU = [
    {
        id: '1',
        pathRoute: PATH_ROUTE.dashboard,
        textPrimary: 'Thống kê chung',
        iconLight: icons.CategoryLight,
        iconDark: icons.CategoryDark,
    },
    {
        id: '2',
        pathRoute: PATH_ROUTE.businessCompleted,
        textPrimary: 'Tra cứu công việc',
        iconLight: icons.WorkLight,
        iconDark: icons.WorkDark,
    },
    {
        id: '3',
        pathRoute: '#',
        textPrimary: 'Tạo mới',
        iconLight: icons.PlusLight,
        iconDark: icons.PlusDark,
    },
    {
        id: '4',
        pathRoute: PATH_ROUTE.businessAwaitReview,
        textPrimary: 'Công việc chờ đánh giá',
        labelInfo: '04',
        iconLight: icons.ChartLight,
        iconDark: icons.ChartDark,
    },
    {
        id: '5',
        pathRoute: PATH_ROUTE.joinProject,
        textPrimary: 'Dự án tham gia',
        iconLight: icons.ActivityLight,
        iconDark: icons.ActivityDark,
    },
    {
        id: '6',
        pathRoute: PATH_ROUTE.reportProfile,
        textPrimary: 'Thống kê, báo cáo',
        iconLight: icons.DocumentLight,
        iconDark: icons.DocumentDark,
    },
    {
        id: '7',
        pathRoute: PATH_ROUTE.rocketChat,
        textPrimary: 'Cấu hình',
        iconLight: icons.ActivityLight,
        iconDark: icons.ActivityDark,
    },
    {
        id: "8",
        pathRoute: PATH_ROUTE.assignmentRule,
        textPrimary: "Cấu hình",
        iconLight: icons.ActivityLight,
        iconDark: icons.ActivityDark,
    },
    {
        id: '9',
        pathRoute: '#',
        textPrimary: 'Danh mục công việc',
        iconLight: icons.PlusLight,
        iconDark: icons.PlusDark,
    },
    {
        id: '10',
        pathRoute: PATH_ROUTE.listScheduleRequest,
        textPrimary: 'Công việc định kỳ',
        iconLight: icons.PlusLight,
        iconDark: icons.PlusDark,
    },
    {
        id: '10',
        pathRoute: PATH_ROUTE.listScheduleRequest,
        textPrimary: 'Công việc định kỳ',
        iconLight: icons.PlusLight,
        iconDark: icons.PlusDark,
    },
    {
        id: '11',
        pathRoute: PATH_ROUTE.projectDashboard,
        textPrimary: '',
        iconLight: icons.PlusLight,
        iconDark: icons.PlusDark,
    }
];