import {PATH_ROUTE} from '@constants/pathRoute';
import { ActivityIcon,Category,Chart,Document,Work } from '@assets/icon/index';
import {icons} from '@assets/index';
import {LIST_MENU} from './listMenuHeader';
export const LIST_MENU_NEW = [
    {
        id: '999',
        pathRoute: PATH_ROUTE.userContacts,
        textPrimary: 'Danh bạ',
        iconLight: icons.CategoryLight,
        iconDark: icons.CategoryDark,
        key: 'user-contacts',
        type:'normal',
    },
    {
        id: '1',
        pathRoute: PATH_ROUTE.dashboard,
        textPrimary: 'Thống kê chung',
        iconLight: icons.CategoryLight,
        iconDark: icons.CategoryDark,
        key: 'dashboard',
        type:'normal',
    },
    {
        id: '2',
        pathRoute: PATH_ROUTE.businessCompleted,
        textPrimary: 'Tra cứu công việc',
        iconLight: icons.WorkLight,
        iconDark: icons.WorkDark,
        key:'bussines',
        type:'normal'
    },
    {
        id: '3',
        pathRoute: '#',
        textPrimary: 'Danh mục công việc',
        iconLight: icons.PlusLight,
        iconDark: icons.PlusDark,
        key: 'jobs',
        type: 'tree',
        children: [
            {
                key:'list-business-department',
                pathName:PATH_ROUTE.listWorkViewCEO,
                primary:'Danh mục công việc',
                lastItem:false
            },
            {
                key:'list-common-job',
                pathName:PATH_ROUTE.commonJobs,
                primary:'Công việc chung',
                lastItem:true
            },
            
        ]
    },
    {
        id: '4',
        pathRoute: '#',
        textPrimary: 'Tạo mới',
        iconLight: icons.PlusLight,
        iconDark: icons.PlusDark,
        key: 'create',
        type: 'tree',
        children: [
            {
                key:'new-create-profile',
                pathName:PATH_ROUTE.newCreateProfile,
                primary:'Tạo mới hồ sơ',
                lastItem:false
            },
            // {
            //     key:'create-profile',
            //     pathName:PATH_ROUTE.createProfile,
            //     primary:'Tạo mới hồ sơ',
            //     lastItem:false
            // },
            {
                key:'create-business',
                pathName:PATH_ROUTE.createBusiness,
                primary:'Tạo mới công việc',
                lastItem:false
            },
            {
                key:'create-services',
                pathName:PATH_ROUTE.createServices,
                primary: 'Tạo mới dịch vụ nội bộ',
                lastItem:true,
            },
           
        ]
    },
    {
        id: '5',
        pathRoute: PATH_ROUTE.listScheduleRequest,
        textPrimary: 'Công việc định kỳ',
        iconLight: icons.ChartLight,
        iconDark: icons.ChartDark,
        key:'schedule-request',
        type:'normal'
    },
    {
        id: '6',
        pathRoute: PATH_ROUTE.businessAwaitReview,
        textPrimary: 'Công việc chờ đánh giá',
        // labelInfo: '04',
        iconLight: icons.ChartLight,
        iconDark: icons.ChartDark,
        key:'bussinesWait',
        type:'normal'
    },
    {
        id: '7',
        pathRoute: PATH_ROUTE.joinProject,
        textPrimary: 'Dự án tham gia',
        iconLight: icons.ActivityLight,
        iconDark: icons.ActivityDark,
        key:'project',
        type:'project'
    },
    // {
    //     id: '8',
    //     pathRoute: '#',
    //     textPrimary: 'Thống kê, báo cáo',
    //     iconLight: icons.DocumentLight,
    //     iconDark: icons.DocumentDark,
    //     key:'report',
    //     type: 'tree',
    //     children: [
    //         {
    //             key:'report-profile',
    //             pathName:PATH_ROUTE.reportProfile,
    //             primary:'Hồ sơ',
    //             lastItem:false
    //         },
    //         {
    //             key:'report-business',
    //             pathName:PATH_ROUTE.reportBusiness,
    //             primary:'Công việc',
    //             lastItem:false
    //         },
    //         {
    //             key:'report-service',
    //             pathName:PATH_ROUTE.reportService,
    //             primary: 'Dịch vụ nội bộ',
    //             lastItem:true
    //         }
    //     ]
    // },
    {
        id: '9',
        pathRoute: PATH_ROUTE.rocketChat,
        textPrimary: 'Nhóm trao đổi',
        iconLight: icons.ActivityLight,
        iconDark: icons.ActivityDark,
        key: 'chatWork',
        type: 'normal'
    },
    {
        id: '10',
        pathRoute: '#',
        textPrimary: 'Cấu hình',
        iconLight: LIST_MENU[6].iconLight,
        iconDark: LIST_MENU[6].iconDark,
        key: 'configuration',
        type: 'tree',
        children: [
            {
                key: 'configuration-topic',
                pathName: PATH_ROUTE.configurationTopic,
                primary: 'Chức năng nhiệm vụ',
                lastItem: false
            },
            {
                key: 'mapping',
                pathName: PATH_ROUTE.mapping,
                primary: 'Quy tắc giao việc và SLA',
                lastItem: false
            },
            {
                key: 'work-flow-declaration',
                pathName: PATH_ROUTE.workFlowDeclaration,
                primary: 'Khai báo Luồng quy trình',
                lastItem: false
            },
            {
                key: 'list-work-assign',
                pathName: PATH_ROUTE.listWorkAssignCode,
                primary: 'Mã giao việc',
                lastItem: true
            }
        ]
    },
    {
        id: '11',
        pathRoute: PATH_ROUTE.budget,
        textPrimary: 'Phê duyệt ngân sách',
        iconLight: icons.ActivityLight,
        iconDark: icons.ActivityDark,
        key: 'budget',
        type: 'normal'  
    },
    {
        id: '12',
        pathRoute: PATH_ROUTE.helpOnline,
        textPrimary: 'Hướng dẫn sử dụng',
        iconLight: icons.ActivityLight,
        iconDark: icons.ActivityDark,
        key: 'helpOnline',
        type: 'help'  
    },
    {
        id: '13',
        pathRoute: '#',
        textPrimary: 'Dự án',
        iconLight: LIST_MENU[6].iconLight,
        iconDark: LIST_MENU[6].iconDark,
        key: 'group_project',
        type: 'tree',
        children: [
            {
                key: 'list-project',
                pathName: PATH_ROUTE.listProject,
                primary: 'Danh mục dự án',
                lastItem: false
            }
            ,
            {
                key: 'project-dashboard',
                pathName: PATH_ROUTE.projectDashboard,
                primary: 'Dashboard',
                lastItem: true
            }
        ]  
    },
];
const listCreateKey=['create-profile','create-business','create-services','new-create-profile'];
const listProjectKey = ['report-profile', 'report-business', 'report-service'];
const listConfiguration = ['configuration-topic', 'mapping', 'work-flow-declaration', 'list-work-assign'];
const listJobs = ['list-business-department', 'list-common-job'];
const listProject = ['list-project','project-dashboard']

const listStatusNews = {
  PUBLIC: 'Công khai',
  REMOVE_PUBLIC: 'Bỏ công khai',
};

const ACTION_TABLE_NEWS = {
  APPROVED: 'approved',
  EDIT: 'edit',
  DELETE: 'delete',
  PUBLIC: 'public',
  UN_PUBLIC: 'un_public',
}

export {listCreateKey, listProjectKey, listConfiguration, listJobs ,listProject, listStatusNews, ACTION_TABLE_NEWS};
