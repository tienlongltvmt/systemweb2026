import React,{useState,useEffect} from 'react';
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
import {calculateSLA,isOverDueDate,showStatusWork,showTypeWork,convertDatetimeToDateMinutes, getUserLoginForUrl} from '@commons/utils';
import { addWorkOptions,optionsSelectFieldDashboard, optionsFilterWork,typeWork } from '@constants/defaultValue';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import {colors} from '@constants/colors';
import {images} from '@assets/index';
import {useSelector} from 'react-redux';
import {ApproveSLADialog} from '@helpers/CommonDialog';

function SLAPersonal(props) {
    const {ChangePageDetail ,getInfoSLA,submitChangeSLA } = props;
    const dataSLARequest = useSelector(state=>state?.work?.dataSLARequest);
    const [listSelectColumn,setListSelectColumn] = useState([]);
    const [listColumn,setListColumn] =useState([]);
    const [userInfo,setUserInfo] = useState(false);
    const classes = useStyles();
    const [visible, setVisible] = useState(false);
    const InfoSLA = useSelector(state => state.SLA.dataInfoSLA);
   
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
        setListSelectColumn(dataColumn);
        setListColumn(dataColumn);
        setUserInfo(userData);
    }, []);
    
    const openDialog=(request_id)=>{
        getInfoSLA(request_id);
        setVisible(true);
    };

    const closeDialog=()=>{
        setVisible(false);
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
            accessor: 'status',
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
                const isOverDue = isOverDueDate(value.cell.row.original.deadline_date);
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
            Header: 'Người gửi',
            accessor:'user_name',
            Cell: (value) => (
                <React.Fragment>
                    {
                        <TableCellIcon
                            isAvatarCell
                            departmentName={value.cell.row.original.assign_department_name}
                            email={value.cell.row.original.work_email_user}
                            contentCell={value.cell.row.original.user_name }
                            iconCell={ value.cell.row.original.user ? `${value.cell.row.original.user.avatar}` : null }
                        />
                    }
                </React.Fragment>
            )
        },
        {
            Header: 'Phòng ban',
            accessor: 'departmentName',
            Cell: (value) => (
                <React.Fragment>
                    <Typography style={{fontSize:14,fontWeight:'400'}}>
                        {value.cell.row.original.assign_department_name}</Typography>
                </React.Fragment>
            ),
        },
        {
            Header : 'Phê duyệt',
            accessor : 'actions',
            Cell: (value) => (
                <React.Fragment>
                    <TableCellComponent
                        isShowAction
                        txtTooltip="Phê duyệt nhanh"
                        iconAction='SlaIcon'
                        onClickDetail={() => openDialog(value.cell.row.original?.id) }
                    />
                </React.Fragment>
            ),
            width:150,
            minWidth:150,
        }
    ]);
    return (
        <React.Fragment>
            {
                <div>
                    <Typography style={{
                        fontSize:14,fontWeight:'500', color:colors?.black,
                        paddingBottom:20
                    }}>
                        Phê duyệt SLA
                    </Typography>
                    <TableContainer
                        columns={columns} 
                        hiddenActionSearch
                        hiddenCollapseContainer
                        disableResizeAll
                        disableDraggable
                        rowsPerPage={null}
                        hiddenPaginate
                        listColumn={listColumn}
                        checkListItem={listSelectColumn}
                        listHideColumns={listSelectColumn}
                        dataList={Array.isArray(dataSLARequest) ? dataSLARequest : []}
                        customBackground="#fff9e7"
                    />
                    <ApproveSLADialog
                        openDialog={visible}
                        submitChangeSLA={submitChangeSLA}
                        onCloseDialog={closeDialog}
                        InfoSLA={InfoSLA}
                    />
                </div>
            }
            
        </React.Fragment>
    );
}
export default SLAPersonal;