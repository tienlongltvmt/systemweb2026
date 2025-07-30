import React,{useState,useEffect, memo} from 'react';
import {
    Divider, Grid, Typography,
    Tabs,Tab,Box
} from '@material-ui/core';
import PaperBusiness from '../PaperBusiness';
import {
    TableContainer,TableCellComponent,
    TableCellDetail,TableCellIcon,ProcessLoading
} from '@helpers';
import { useHistory } from 'react-router';
import useStyles from './styles';
import { PATH_ROUTE } from '@constants/pathRoute';
import {calculateSLA,renderIconLevel,showStatusWork,showTypeWork,convertDatetimeToDateMinutes, textProcessWork, getUserLoginForUrl} from '@commons/utils';
import { addWorkOptions,optionsSelectFieldDashboard, optionsFilterWork,typeWork } from '@constants/defaultValue';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import SLAPersonal from '../SLAPersonal';
import {colors} from '@constants/colors';
import {images} from '@assets/index';
import {useSelector} from 'react-redux';
import { AddWorkPopover,ButtonActions } from '@helpers/index';
import {ApproveSLADialog} from '@helpers/CommonDialog';
import {calculateProcessLeft,isOverDueDate,renderModelByKey} from '@commons/utils';
import { InputSearchComponent } from '@helpers';
import SearchButton from '@helpers/GroupButton/SearchButton';
import {mappingData} from '../../WorkCompletedComponent/contants'
import { useTranslation } from 'react-i18next';

function BusinessPersonal(props) {
    const {
        ChangePageDetail,handleChangeFilterWork,
        filterWork,
        handleCloneWork,getInfoSLA,
        submitChangeSLA,handleSearchData,handleSearch
    } = props;
    const [listSelectColumn,setListSelectColumn] = useState({
        received:[],
        created:[]
    });

    // translate lang
        const {t} = useTranslation();
    // 
    const dataSLARequest = useSelector(state=>state?.work?.dataSLARequest);
    const [listColumn,setListColumn] =useState([]);
    const [userInfo,setUserInfo] = useState(false);
    const classes = useStyles();
    let changePage = useHistory();
    const dataSearchApi = useSelector(state=>state?.search?.dataStaffSearch);
    const dataSearch = useSelector(state=>state?.search?.dataSearch);
    const isLoadingSearch = useSelector(state=>state?.search?.status?.isLoading);
    const [stateSearch,setStateSearch]=useState({
        key:'',
        model:'',
        key_word:''
    });

    const [listSelectFilter, setListSelectFilter] = useState({
        received:[
            optionsSelectFieldDashboard[0],
            optionsSelectFieldDashboard[1]
        ],
        created:[
            optionsSelectFieldDashboard[0],
            optionsSelectFieldDashboard[1]
        ]
    });
    const keyTab = filterWork?.filter_domain_request;
    const listStaff = useSelector(state=>state?.personnel?.dataListPersonnel);
    const dataAmountOfWork = useSelector(state=>state?.dashboard?.dataAmountOfWork);

    const [dataStaff,setDataStaff] = useState([]);

    useEffect(() => {
        if(listStaff && listStaff.length>0){
            handleDataStaff();
        }
    }, [listStaff]);

    const handleDataStaff =()=>{
        const dataTmp = [];
        listStaff.map(item=>{
            dataTmp.push({
                label:item?.name,
                value:item?.id
            });
        });
        setDataStaff(dataTmp);
    };

    const handleChangePage = (event) => {
        if (event === 'createProfile') {
            changePage.push(PATH_ROUTE.createProfile);
        }
        if (event === 'createBusiness') {
            changePage.push(PATH_ROUTE.createBusiness);
        }
        if (event === 'createServices') {
            changePage.push(PATH_ROUTE.createServices);
        }
    };

    useEffect(() => {
        const userData= getUserInfoAruze();
        const dataColumn = [];
        columns.map(item => {
            if (item?.Header) {
                dataColumn.push({
                    label: item?.Header,
                    value: item?.accessor,
                    key:item?.accessor,
                });
            }
        });
        setListSelectColumn({
            received:dataColumn,
            created:dataColumn
        });
        setListColumn(dataColumn);
        setUserInfo(userData);
    }, []);
    
    const handleChooseOptions =(value) => () => {
        const listKeyTab = listSelectColumn[keyTab];
        const currentIndex = listKeyTab.findIndex((item=>item?.key == value?.key));
        const newChecked = [...listKeyTab];
        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }
        newChecked.sort(function (a, b) { return a?.id - b?.id; });
        setListSelectColumn({
            ...listSelectColumn,
            [keyTab]:newChecked
        });
    };

    const handleChooseVisibleFilter = (value) => () => {
        const listKeyTab=listSelectFilter[keyTab];
        const currentIndex = listKeyTab.findIndex((item=>item?.key == value?.key));
        let newChecked = [...listKeyTab];
        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }
        newChecked.sort(function (a, b) { return a?.id - b?.id; });
        setListSelectFilter({
            ...listSelectFilter,
            [keyTab]:newChecked
        });
    };

    //choose 
    const handleChooseOptionsFilter =(key,value)=>{
        if(value?.value){
            if(key=='filter_domain_user_id' || key=='filter_domain_created_by_id'){
                const checkUnique = dataStaff.findIndex(item=>item?.value ==value?.value);
                if(checkUnique==-1){
                    const dataTmp = dataStaff;
                    dataTmp.push(value);
                    setDataStaff(dataTmp);
                }
            }
        }
        return handleChangeFilterWork(key,value);
    };

    const columns = React.useMemo(() => [
        {
            Header: 'Loại',
            accessor: 'type_menu',
            Cell: (value) => {
                const typeWorkObj = showTypeWork(value.cell.row.original?.type);
                return(
                    <TableCellIcon
                        isTypeWorkCell
                        contentCell={typeWorkObj?.label}
                        iconCell={typeWorkObj?.icon}
                    />);
            },
            minWidth: 200
        },
        {
            Header: 'Mã công việc',
            accessor: 'name',
            Cell: (value) => (
                <TableCellDetail
                    content={value.cell.row.original.name}
                    onClickDetail={() => ChangePageDetail(
                        value?.cell?.row.original?.id,
                        value?.cell?.row.original?.flag_approved,
                        )}
                />
            ),
        },
        {
            Header: 'Tên công việc',
            accessor: 'name_request',
            Cell: (value) => (
                <TableCellDetail
                    detailText={value.cell.row.original.name}
                    content={value.cell.row.original.name_request}
                    onClickDetail={() => ChangePageDetail(
                        value?.cell?.row.original?.id,
                        value?.cell?.row.original?.flag_approved,
                        )}
                />
            ),
            minWidth: 200,
            maxWidth: 250,
        },
        {
            Header: 'Trạng thái',
            accessor: 'state',
            Cell: (value) => (
                <TableCellIcon
                    isStatusCell
                    contentCell="Trạng thái"
                    propsStatus={{
                        ...value.cell.row.original,
                        userLogged:userInfo?.uid
                    }}
                />
            )
        },
        {
            Header: 'Deadline',
            accessor: 'deadline_date',
            Cell: (value) => {
                const isOverDue =isOverDueDate(value.cell.row.original.deadline_date);
                return(
                    <Typography
                        style={{color:isOverDue ? colors?.red : colors?.black}}
                    >{convertDatetimeToDateMinutes(value.cell.row.original.deadline_date)}</Typography>
                );
            },
        },
        {
            Header: 'SLA',
            accessor: 'bas_limit_time',
            Cell: (value) => (
                <Typography>{calculateSLA(value.cell.row.original.bas_limit_time)}</Typography>
            ),
        },
        {
            Header: 'Tiến độ',
            accessor: 'process',
            Cell: (value) => (
                <Typography>{textProcessWork(value.cell.row.original.process)}</Typography>
            ),
        },
        {
            Header: keyTab ==='received' ? 'Người gửi' : 'Người nhận',
            accessor:keyTab ==='received' ?  'create_by_name' : 'user_name',
            Cell: (value) => (
                <React.Fragment>
                    {
                        keyTab ==='received' ?
                            <>
                                <TableCellIcon
                                    isAvatarCell
                                    departmentName={value.cell.row.original.author_department_name}
                                    email={ value.cell.row.original.work_email_create }
                                    contentCell={value.cell.row.original.create_by_name}
                                    iconCell={ value.cell.row.original.create_uid && value.cell.row.original.create_uid.avatar ? `${value.cell.row.original.create_uid.avatar}` : null }
                                />
                                <Typography className={classes.statusUser} style={mappingData(value?.cell.row?.original?.created_by_id)?.style}>{mappingData(value?.cell.row?.original?.created_by_id)?.label}</Typography>
                            </>
                            :
                            <>
                                <TableCellIcon
                                    isAvatarCell
                                    departmentName={ value.cell.row.original.assign_department_name }
                                    email={value.cell.row.original.work_email_user}
                                    contentCell={value.cell.row.original.user_name }
                                    iconCell={ value.cell.row.original.user && value.cell.row.original.user.avatar? `${value.cell.row.original.user.avatar}` : null }
                                />
                                <Typography className={classes.statusUser} style={mappingData(value?.cell.row?.original?.user_id_status)?.style}>{mappingData(value?.cell.row?.original?.user_id_status)?.label}</Typography>
                            </>
                    }
                </React.Fragment>
            )
        },
        {
            Header: 'Mức độ',
            accessor: 'levels',
            Cell: (value) => (
                <TableCellIcon
                    isLevelWorkCell
                    iconStyles={styles?.iconStyles}
                    listIconCell = {renderIconLevel(value?.cell.row?.original)}
                />
            )
        },
        {
            Header : 'Nhân bản',
            accessor : 'actions',
            Cell: (value) => (
                <React.Fragment>
                    <TableCellComponent
                        isShowAction
                        txtTooltip="Sao chép"
                        onClickDetail={() => handleCloneWork(value.row.original) }
                    />
                </React.Fragment>
            ),
            width:150,
            minWidth:150,
        }
    ]);

    const handleBlur = (event) =>{
    handleChangeFilterWork('key_word',String(event.target.value))
    }
    
    return (
        <PaperBusiness 
            fontSize='24px'
            title={t('cong_viec_cua_toi')}>
            <div style={{marginBottom:23}}>
                <div className={classes.tabStyles}>
                    <Tabs
                        value={keyTab==='received'?0:1}
                        onChange={(event,value)=>handleChangeFilterWork('tabWork',value)}
                        className={classes.TabsStyles}
                    >
                        <Tab label="Nhận việc" name="received"
                            className={classes.buttonTabStyles}/>
                        <Tab label="Giao việc" name="created"
                            className={classes.buttonTabStyles}/>
                    </Tabs>
                </div>
                <Divider/>
            </div>
            {dataSLARequest && Array.isArray(dataSLARequest) && dataSLARequest.length>0 &&
                            filterWork?.filter_domain_request === 'received' &&
                        <SLAPersonal
                            filterWork={filterWork}
                            getInfoSLA={getInfoSLA}
                            submitChangeSLA={submitChangeSLA}
                            ChangePageDetail={ChangePageDetail}
                        />
            }
            <div style={{
                marginTop: dataSLARequest && Array.isArray(dataSLARequest) && dataSLARequest.length>0 &&
                            filterWork?.filter_domain_request === 'received' ? 60 : 0,
                paddingBottom:60}}>
                <div className={classes.rootSearch}>
                    <div style={{ width: 220 }}>
                                <Box className={classes.BoxSearchInput}>
                                    <InputSearchComponent placeholder="Nhập nội dung tìm kiếm" isShowIconSearch={false} onBlur={(event) => handleBlur(event)}/>
                                </Box>
                    </div>
                    <div  className={classes.boxSearchButton}>
                            <SearchButton onClick={()=>handleSearch()}/>
                    </div>
                </div>    
                <TableContainer
                    columns={columns} 
                    hiddenActionSearch
                    disableResizeAll
                    dataStaff={dataStaff}
                    disableDraggable
                    rowsPerPage={null}
                    // showActionsPaginate
                    showOverDue={keyTab =='received' ?
                        dataAmountOfWork?.count_received_rq_not_done_over_due :
                        dataAmountOfWork?.count_created_rq_not_done_over_due }
                    hiddenCollapse={false}
                    pagination={{
                        page:filterWork?.page,
                        limit:filterWork?.limit,
                        total:Array.isArray(dataSearch) && dataSearch.length > 0 ? dataSearch[0]?.count_request : 0
                    }}
                    listColumn={listColumn}
                    checkListItem={listSelectColumn[keyTab]}
                    listHideColumns={listSelectColumn[keyTab]}
                    dataList={Array.isArray(dataSearch) ? dataSearch : []}
                    addWorkOptions={addWorkOptions}
                    handleChangePage={handleChangePage}
                    optionsFilterWork={optionsFilterWork}
                    handleChooseOptions={handleChooseOptions}
                    handleChangeFilterWork={handleChooseOptionsFilter}
                    handleChooseVisibleFilter={handleChooseVisibleFilter}
                    listOptionsFilter={listSelectFilter[keyTab]}
                    defaultSelectCollapse ={filterWork}
                    ChangePageDetail={ChangePageDetail}
                    handleSearchData={handleSearchData}
                />
            </div>
        </PaperBusiness>
    );
}
export default memo(BusinessPersonal);

const styles={
    iconStyles:{
        width:20,height:20,marginRight:15
    }
};