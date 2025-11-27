const store = {
  forgot: {
    errors: null,
    status: {
      isForgot: false
    }
  },
  user: {
    errors: null,
    status: {
      isChangePass: false,
      isGetAssignUser: false,
      isUserInfo: false,
      isUserInfoAruze: false,
      isLogin: false,
      isLogout: false,
      isDeleteToken: false,
      isForgotPassword: false,
      isGetInfoAruze: false,
      isGetUserMenu: false,
      isRefreshToken: false,
      isGetListApplication: false,
      loading: false
    },
    dataAssignUser: [],
    dataInfoAruze: null,
    userMenu: [],
    dataUserInfo: [],
    dataListApplication: []
  },
  dashboard: {
    errors: null,
    status: {
      isGetAmountOfWork: false,
      isGetConfigInfo: false,
      isListCreated: false,
      isGetListReceiveWork: false,
      isGetWorkStatistical: false,
      isGetListEmployee: false,
      isLoadingEmployee: false,
      isGetWorkDepartment: false,
      isGetStatisticalQuality: false,
      isGetStatisticalAttitude: false,
      isGetStatisticalProcess: false
    },
    dataAmountOfWork: {},
    dataConfigInfo: [],
    dataListCreated: [],
    dataListReceiveWork: [],
    countCreatedWork: false,
    countReceivedWork: false,
    totalStaff: 1,
    dataWorkStatistical: {},
    dataWorkDepartment: {},
    dataListEmployee: [],
    dataListWaitingRate: [],
    dataStatisticalQuality: {},
    dataStatisticalAttitude: {}
  },
  personnel: {
    errors: null,
    status: {
      isListPersonnel: false,
      isListAttitudeRating: false,
      isGetDefaultAssign: false
    },
    dataListPersonnel: []
  },
  work: {
    errors: null,
    status: {
      isCreateWork: false,
      isCloneWork: false,
      isListCreated: false,
      isGetWorkDetail: false,
      isWorkEvaluate: false,
      isWorkDetailContent: false,
      isWorkStart: false,
      isWorkReassign: false,
      isWorkCancel: false,
      isUpdateWorkResult: false,
      isUploadFileWorkResult: false,
      isWorkRefuse: false,
      isUpdateWorkList: false,
      isWaitRate: false,
      isGetListWaitingRate: false,
      isStatisticalRatingDetail: false,
      isInviteRateTask: false,
      isLoadingDepartment: false,
      isLoadingSla: false,
      isCalling: false,
      isReload: false,
      isActionDoneSuccess: false,
      isGetProcessInfo: false,
      isRequestInfo: false,
      isRequestExtend: false,
      isStartNoNoti: false,
      isGetListNewSubTask: false,
      isRejectWork: false,
      isGetListDepartment: false,
      isLoadingListFile: false,
      isGetListFile: false,
      isGetListFund: false,
      isLoadingGetListFund: false,
      isLoadingSearchFundCode: false,
      isEditProfileSuccess: false,
      isGetEvaluationByDepartment: false,
      isGetListEvalution: false,
      isLoadingGetListEvalution: false,
      isLoadingBypassRejection: false,
      isLoading: false,
      isSearchFundCodeSuccess: false,
      isBypassSuccess: false,
      isLoadingReassign: false,
      isLoadingClone: false
    },
    dataCreateWork: {},
    dataCloneWork: {},
    dataListCreated: [],
    dataListReceive: [],
    dataWorkDetail: {},
    dataWorkEvaluate: {},
    dataWorkDetailContent: {},
    dataListWaitingRate: [],
    dataInviteRateTask: {},
    dateDetailSla: {},
    dataWorkList: [],
    dataSLARequest: [],
    dataDetailApprovedInfo: {},
    dataNewListSubtask: [],
    dataRejectWork: {},
    dataWorkDetailV2: {},
    dataViewDetail: [],
    dataWorkDetailNewV2: {},
    dataRequestListDeparment: {},
    listFiles: [],
    listFundCode: [],
    dataSearchFundCode: [],
    dataEdit: null,
    dataContent: '',
    detailEvalution: [],
    listEvalution: [],
    dataCreateDoneFile: null,
    listFileDone: [],
    dataParentDetail: {},
    fundReasons: {},
    dataSearchReason: []
  },
  config: {
    errors: null,
    status: {
      isGetConfigInfo: false,
      isGetUrgencyConfig: false,
      isGetImpactConfig: false,
      isGetAttributeConfig: false,
      isGetDeadline: false,
      isGetServiceInfo: false,
      isLoadingGetServiceInfo: false
    },
    dataUrgencyConfig: [],
    dataImpactConfig: [],
    dataAttributeConfig: [],
    dataServiceConfig: []
  },
  category: {
    errors: null,
    status: {
      isGetList: false,
      isGetListCategory: false
    },
    dataListCategory: []
  },
  theme: {
    errors: null,
    status: {
      isGetList: false,
      isGetSearch: false,
      isLoading: false
    },
    dataListTheme: [],
    dataSearch: []
  },
  file: {
    errors: null,
    status: {
      isUploadFile: false,
      isUploading: false,
      isComplete: false
    }
  },
  SLA: {
    errors: null,
    status: {
      isCreatSLA: false,
      isInfoSLA: false,
      isApproveSLA: false,
      isLoading: false,
      isReloadDetail: false,
      isChangeDeadline: false
    },
    dataInfoSLA: {}
  },
  task: {
    errors: null,
    status: {
      isCreateTask: false,
      isListTask: false,
      isListSubTask: false,
      isLoading: false,
      isListTaskByRequestId: false
    },
    dataListTask: []
  },
  department: {
    errors: null,
    status: {
      isGetList: false,
      isGetListByServiceId: false,
      isAssignDepartmentInfo: false,
      isListUserDepartment: false,
      isGetConcurrentlyDepartment: false,
      isPostConcurrentlyDepartment: false,
      isLoading: false
    },
    dataAssignDepartmentInfo: [],
    dataAssignRuleDepartment: false,
    dataListUser: [],
    listWorkReceivedDepartment: [],
    listWorkCreatedDepartment: [],
    getConcurentltDepartment: [],
    listDocumentType: []
  },
  project: {
    errors: null,
    status: {
      isGetList: false,
      isListEmployee: false,
      isGetListProjectTask: false,
      isGetListProjectInfo: false,
      isLoading: false,
      isGetingList: false,
      isUploadFile: false,
      isLoadingProject: false,
      isDeleteProject: false,
      isLoadingSearch: false
    },
    dataListProjectDepartment: [],
    dataListProjectType: [],
    dataListProjectUser: []
  },
  reason: {
    errors: null,
    status: {
      isGetList: false
    }
  },
  commitment: {
    errors: null,
    status: {
      isGetList: false
    }
  },
  fundCenter: {
    errors: null,
    status: {
      isGetList: false
    }
  },
  comment: {
    errors: null,
    status: {
      isGetListComment: false,
      isCreateComment: false,
      isReload: false,
      isLoadingComment: false
    },
    dataComment: []
  },
  chat: {
    errors: null,
    status: {
      isGetListChatChannel: false,
      isCreateChatChannel: false,
      isGetListChatMember: false,
      isGetMessageReceive: false,
      isMessageSend: false,
      isCreatedChannel: false,
      isLogoutRocket: false,
      isGetAllChannelRocket: false,
      isGetChannelJoin: false,
      isDuplicateNameChannel: false
    },
    dataListChannelJoin: [],
    dataListChatChannel: [],
    dataMessageReceive: [],
    dataListChatMember: [],
    dataListFileShared: [],
    dataLogin: {},
    dataCreateChannel: {},
    countTotalChannelRocket: false,
    listMemberRocket: [],
    dataSearchMemberRocket: [],
    dataListFileShareRocket: [],
    listChannelsSelected: [],
    listAllChannelRocket: [],
    countAllChannelRocket: false,
    isMaximizeWidget: false,
    listChannelByWork: [],
    totalChannelByWork: false
  },
  notiFireBase: {
    errors: null,
    status: {
      isPushToken: false
    }
  },
  uploadFile: {
    errors: null,
    status: {
      isUploadFile: false,
      isUploading: false,
      isComplete: false
    }
  },
  search: {
    errors: null,
    status: {
      isSearch: false,
      isLoading: false,
      isSearchUser: false,
      iSearchService: false,
      iSearchTheme: false,
      iSearchCategory: false,
      iSearchDepartment: false,
      isSearchWork: false,
      isLoadingStaff: false
    },
    dataSearch: [],
    dataStaffSearch: [],
    dataRequest: []
  },
  notification: {
    errors: null,
    totalRecorddataListNoti: 0,
    dataListNoti: [],
    dataList3ItemNoti: [],
    dataReadNoti: [],
    dataUnread: 0,
    status: {
      isListNotificaltion: false,
      isReadNotificaltion: false,
      isList3ItemNotificaltion: false,
      isLoading: false,
      isLoadingList: false,
      isCountNotification: false,
      isUpdateNoti: false
    }
  },
  report: {
    errors: null,
    status: {
      isLoading: false
    },
    dataReport: [],
    totalRecord: false
  },
  socket: {
    dataListSocket: {
      list: [],
      count: 0
    },
    dataNewMess: {},
    dataRoomList: []
  },
  unitCode: {
    errors: null,
    status: {
      isGetListUnitCode: false,
      isLoading: false
    },
    dataListUnitCode: []
  },
  workFlow: {
    errors: null,
    status: {
      isGetListWorkFlow: false,
      isCreateWorkFlow: false,
      isDeleteWorkFlow: false,
      isLoadingGetListWorkFlow: false,
      isLoadingCreateWorkflow: false,
      isLoading: false,
      isComplete: false,
      isGetListStage: false,
      isLoadingGetListStage: false,
      isGetListCategory: false,
      isGetListAttributeByType: false,
      isUpdateActive: false
    },
    listWorkFlow: [],
    listStage: [],
    listCategoryVersion2: [],
    listAttributeByType: [],
    dataUpdateWorkFlow: null
  },
  configTopic: {
    errors: null,
    status: {
      isGetListRequestTypes: false,
      isGetList: false,
      isListEmployee: false,
      isGetListProjectTask: false,
      isGetListProjectInfo: false,
      isLoading: false,
      isGetingList: false,
      isUploadFile: false,
      isSearchUser: false,
      isLoadingTopicName: false,
      isUpdateRequestType: false,
      isGetDetailRequestType: false,
      isGetListAttribute: false,
      isSearchRequestType: false
    },
    listConfigurationTopic: [],
    dataUpdateRequestType: null,
    listAttributes: [],
    totalRecord: 0,
    dataDetailConfigurationTopic: null,
    dataSearchRequestType: []
  },
  mapping: {
    errors: null,
    status: {
      isUploadFile: false,
      isUploading: false,
      isComplete: false,
      isUpdateActive: false,
      isDeleteMapping: false
    },
    dataListMapping: [],
    dataSuccessUpdateActive: []
  },
  assignCode: {
    errors: null,
    status: {
      isGetListDepartment: false,
      isGetListEmployee: false,
      isGetListCode: false,
      isDeleteAssignCode: false,
      isLoadingGetListDepartment: false,
      isLoadingGetListCode: false,
      isLoadingGetListEmployee: false,
      isLoading: false,
      isLoadingSearch: false,
      isComplete: false,
      isSearchCode: false,
      isSearchDepartment: false
    },
    ListDepartment: [],
    ListEmployee: [],
    listCode: [],
    dataSearchCode: [],
    dataSearchDepartment: [],
    dataDepartmentInStage: []
  },
  scheduleRequest: {
    errors: null,
    status: {
      isComplete: false,
      isUpdateActive: false,
      isSearch: false,
      isLoading: false,
      isUpdate: false,
      isUploadFileSuccess: false,
      isGetDetail: false,
      isCloneSchedule: false
    },
    dataListScheduleRequest: [],
    dataListRequestCategory: [],
    detailSchedule: {},
    updateSchedule: {},
    dataCloneSchedule: {}
  },
  common: {
    errors: null,
    status: {
      isLoading: false,
      isGetCommon: false,
      isGetSearch: false,
      isGetUser: false,
      isGetDepartment: false,
      isGetDetail: false,
      isAction: false
    },
    dataCommon: [],
    dataSearch: [],
    dataUser: [],
    dataDepartment: [],
    dataNewWaitingRate: [],
    dataDetail: {},
    dataAction: {},
    dataOpenRating: [],
    dataSearchApplication: [],
    statusMenu: false
  },
  projectDashboard: {
    error: null,
    status: {
      isLoadingListDepartment: false,
      isLoadingDashBoard: false
    },
    listDepartment: [],
    dashboard: {}
  },
  history: {
    errors: null,
    status: {
      isLoading: false,
      isAction: false,
      isSaveHistory: false,
      isBackHistory: false,
      isScrollTop: false
    },
    dataHistory: {
      news: {
        data: [],
        dataBlock: [],
        ids: [],
        filter: {}
      }
    }
  },
  settingCommon: {
    breadcrumb: {
      items: [
        {
          label: 'EWH',
          path: '/home-page'
        },
        {
          label: 'Bảng giao chỉ tiêu',
          path: '/request/request-assign-config'
        },
        {
          label: 'Giao việc chi tiết'
        }
      ]
    },
    isShowIconBack: false,
    theme: 'light',
    language: 'vi'
  },
  news: {
    errors: null,
    status: {
      isLoading: false,
      isLoadingSearch: false
    },
    hotNews: [],
    normalNews: [],
    videoNews: [],
    searchNewsData: [],
    totalSearchNews: 0
  },
  newsDetail: {
    errors: null,
    status: {
      isLoading: false
    },
    relateData: []
  },
  videos: {
    errors: null,
    status: {
      isLoading: false
    },
    listVideos: [],
    totalVideos: 0
  },
  targetList: {
    errors: {
      RESULT: 'ERROR',
      MESSAGE: [
        'check_create() got an unexpected keyword argument \'monthly_period_id\''
      ],
      STATUS_CODE: '03'
    },
    status: {
      isLoading: false,
      isLoadingDetail: false,
      isLoadingChild: false,
      isLoadingClone: false,
      isLoadingGetList: false,
      isLoadingMission: false,
      isLoadingCreateTarget: false
    },
    unitData: [],
    totalData: 1,
    possitionData: [],
    targetList: [
      {
        id: 1,
        version: 'GV2525',
        state: 'draft',
        name: 'GV2525',
        code: 'GV2525',
        active_date: '',
        inactive_date: '',
        monthly_period_id: {
          id: 37,
          sequence: 7,
          code: '2025.00.07',
          start_date: '2025-07-01',
          to_date: '2025-07-31',
          description: 'Kỳ tháng 7',
          modify_deadline: '2025-07-31'
        },
        yearly_period_id: {
          id: 1,
          sequence: 1,
          code: '2025',
          start_date: '2025-01-01',
          to_date: '2025-12-31',
          description: 'Năm 2025',
          year: 2025,
          modify_deadline: ''
        },
        create_date: '2025-11-25 03:39:41',
        create_uid: {
          id: 2,
          name: 'Administrator',
          email: 'admin',
          avatar: 'https://myewh-api-dev.eurowindow-holding.com/api/image/user_avatar/2'
        },
        department_id: {
          id: 2525,
          name: 'Bộ phận Vận hành EWH',
          code: '80000267'
        },
        kpi_employee_id: 0,
        kpi_plan_id: 276
      }
    ],
    detailData: [],
    listMissionFunction: [],
    childData: [],
    targetObjectCaseAdd: {},
    targetMonthList: [],
    cloneData: {}
  },
  planList: {
    errors: null,
    status: {
      isLoading: false,
      isLoadingDetail: false,
      isLoadingChild: false,
      isLoadingTree: false,
      isLoadingSecondFloor: false,
      isLoadingWork: false,
      isLoadingAfterAddWork: false,
      isLoadingAddPlan: false
    },
    totalData: 0,
    planList: [],
    childData: [],
    planId: null,
    file: null,
    objectiveMonthItemDetail: {},
    detailData: {},
    treeData: [],
    kpiListPlan: [],
    kpiFollow: [],
    workList: [],
    countUpdateJobs: 0
  },
  kpiList: {
    errors: null,
    status: {
      isLoading: false,
      isLoadingDetail: false,
      isLoadingChild: false,
      isLoadingGetList: true
    },
    totalData: 0,
    kpiList: [],
    childData: [],
    kpiGroupList: [],
    planId: null,
    file: null,
    detailData: null,
    idCreateAssignmentTableObject: {},
    personnel: [],
    unitData: [],
    detailKPI: {},
    type: '',
    updateDetail: {}
  },
  teamLeader: {
    errors: null,
    status: {
      isLoadingList: false,
      isLoadingDetail: false,
      isLoadingMainLeft: false,
      isLoadingListEmployee: false,
      isLoadingTrinhHieuLuc: false,
      isLoadingCreate: false
    },
    totalData: 0,
    teamLeadList: [],
    detailTeamLead: {},
    mainLeftData: [],
    listEmployee: []
  },
  employeeAssignConfig: {
    errors: null,
    status: {
      isLoading: false
    },
    totalData: 0,
    employeeAssignList: [],
    unitData: []
  }
}
