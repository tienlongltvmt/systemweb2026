import React, { useState,useEffect,useRef }from 'react';

import {
    PageComponent, TableCellComponent,
    TableContainer ,TableCellDetail,
    TableCellIcon,ProcessLoading
} from '@helpers';
import { Box,  Typography } from '@material-ui/core';
import HeaderSearchComponent from './HeaderSearch';
import { icons,images } from '@assets/index';
import { addWorkOptions } from '@constants/defaultValue';
import { useHistory } from 'react-router';
import {PATH_ROUTE} from '@constants/pathRoute';
import {
    showTypeWork,convertDatetimeToDateMinutes,calculateSLA,
    renderIconLevel,isOverDueDate
} from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import ExportExcel from './ExportExcel';

const ReportProfileComponent = (props) => {
    const {handleChangeFilterWork,dataSearch,filterWork,
        ChangePageDetail,handleSearch
    } =props;
    const [listSelect, setListSelect] = useState([]);
    const [listColumn, setListColumn] = useState([]);
    const [userInfo,setUserInfo] = useState(false);
    const dataReport = useSelector(state=>state?.report?.dataReport);
    const totalRecord = useSelector(state=>state?.report?.totalRecord);
    const isLoading = useSelector(state=>state?.report?.status?.isLoading);
    const history = useHistory();

    useEffect(() => {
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
        setListSelect(dataColumn);
        setListColumn(dataColumn);
    }, []);
    
    useEffect(()=>{
        const dataUser = getUserInfoAruze();
        setUserInfo(dataUser);
    },[]);

    const handleChooseOptions = (value) => () => {
        const currentIndex = listSelect.findIndex((item=>item?.key == value?.key));
        const newChecked = [...listSelect];
        if (currentIndex === -1) {
            newChecked.push(value);
        } else {
            newChecked.splice(currentIndex, 1);
        }
        newChecked.sort(function (a, b) { return a?.id - b?.id; });
        setListSelect(newChecked);
    };

    const handleChangePage = (event) => {
        if (event === 'createProfile') {
            history.push(PATH_ROUTE.createProfile);
        }
        if (event === 'createBusiness') {
            history.push(PATH_ROUTE.createBusiness);
        }
        if (event === 'createServices') {
            history.push(PATH_ROUTE.createServices);
        }
    };

    const columns =  React.useMemo( () =>[
        {
            Header: 'STT',
            accessor: 'stt',
        },
        {
            Header: 'Mã công việc',
            accessor: 'name_code',
            Cell: (value) => {
                return(
                    <Typography
                        style={{color: colors?.black}}
                    >{value.cell.row.original.name}</Typography>
                );
            },
        },
        {
            Header: 'Tiêu đề công việc',
            accessor: 'name_request',
            Cell: (value) => (
                <TableCellDetail
                    content={value.cell.row.original.name_request}
                />
            ),
        },
        {
            Header: 'Nội dung công việc',
            accessor: 'request_text',
            Cell: (value) => (
                <TableCellDetail
                    content={value.cell.row.original.request_text}
                />
            ),
        },
        {
            Header: 'Phòng ban tạo yêu cầu',
            accessor: 'author_department',
        },
        {
            Header: 'Người tạo yêu cầu',
            accessor: 'created_by_user',
        },
        {
            Header: 'Phòng ban chủ trì',
            accessor: 'partner_department',
        },
        {
            Header: 'Người chủ trì',
            accessor: 's_user_id',
        },
        {
            Header: 'Phòng ban thực hiện',
            accessor: 'assign_department',
        },
        {
            Header: 'Người thực hiện',
            accessor: 'user',
        },
        {
            Header: 'Ngày tạo',
            accessor: 'date_created',
            Cell: (value) => {
                const isOverDue = isOverDueDate(value.cell.row.original.date_created);
                return(
                    <Typography
                        style={{color:isOverDue ? colors?.red : colors?.black}}
                    >{convertDatetimeToDateMinutes(value.cell.row.original.date_created)}</Typography>
                );
            },// minWidth: 500,
        },
        {
            Header: 'Ngày phê duyệt',
            accessor: 'approved_date',
            Cell: (value) => {
                const isOverDue = isOverDueDate(value.cell.row.original.approved_date);
                return(
                    <Typography
                        style={{color:isOverDue ? colors?.red : colors?.black}}
                    >{convertDatetimeToDateMinutes(value.cell.row.original.approved_date)}</Typography>
                );
            },// minWidth: 500,
        },
        {
            Header: 'Người phê duyệt',
            accessor: 'approved_user',
        },
        {
            Header: 'Deadline theo yêu cầu',
            accessor: 'deadline_date',
            Cell: (value) => {
                const isOverDue = isOverDueDate(value.cell.row.original.deadline_date);
                return(
                    <Typography
                        style={{color:isOverDue ? colors?.red : colors?.black}}
                    >{convertDatetimeToDateMinutes(value.cell.row.original.deadline_date)}</Typography>
                );
            },// minWidth: 500,
        },
        {
            Header: 'Deadline theo thực tế',
            accessor: 'actual_completion_date',
            Cell: (value) => {
                const isOverDue = isOverDueDate(value.cell.row.original.actual_completion_date);
                return(
                    <Typography
                        style={{color:isOverDue ? colors?.red : colors?.black}}
                    >{convertDatetimeToDateMinutes(value.cell.row.original.actual_completion_date)}</Typography>
                );
            },// minWidth: 500,
        },
        {
            Header: 'Trạng thái',
            accessor: 'stage',
        },
        {
            Header: 'Trạng thái hồ sơ',
            accessor: 'state',
        },
        {
            Header: 'SLA theo kế hoạch',
            accessor: 'sla_schedule',
            Cell: (value) => (
                <Typography>{calculateSLA(value.cell.row.original.bas_limit_time)}</Typography>
            ),
        },
        {
            Header: 'SLA theo thực tế',
            accessor: 'sla_actual',
            Cell: (value) => (
                <Typography>{calculateSLA(value.cell.row.original.bas_limit_time)}</Typography>
            ),
        },
        {
            Header: 'Nhóm chức năng',
            accessor: 'service',
            
        },
        {
            Header: 'Chức năng nhiệm vụ',
            accessor: 'type',
            
        },
        {
            Header: 'Trạng thái SLA',
            accessor: 'sla_state',
            
        },
        {
            Header: 'Chất lượng công việc',
            accessor: 'quality_of_work',
            
        },
        {
            Header: 'Thái độ nhân sự',
            accessor: 'personal_attitude',
            
        },
        {
            Header: 'Loại hồ sơ',
            accessor: 'document_type',
            
        },
        {
            Header: 'Đối tác',
            accessor: 'partner',
            
        },
        {
            Header: 'Đơn vị ký hợp đồng',
            accessor: 'contract_unit',
        },
        {
            Header: 'Giá trị đơn vị trình phê duyệt',
            accessor: 'total_budget_amount',
        },
        {
            Header: 'Giá trị ngân sách được phê duyệt',
            accessor: 'total_approved_amount',
        },
        {
            Header: 'Thuộc tính',
            accessor: 'attribute',
        },
        {
            Header: 'Giá trị thuộc tính',
            accessor: 'attribute_value',
        }
    ]);
    return (
        <PageComponent showAll >
            <HeaderSearchComponent 
                handleChangeFilterWork={handleChangeFilterWork} 
                filterWork={filterWork}
                handleSearchData={handleSearch}
            />
            <TableContainer
                disableResizeAll
                showExportActions
                hiddenFilter
                hiddenActionSearch
                hiddenCollapse
                disableDraggable
                columns={columns}
                pagination={{
                    page:filterWork?.page,
                    limit:filterWork?.limit,
                    total:totalRecord
                }}
                listColumn={listColumn}
                dataList={dataReport} 
                rowsPerPage={null}
                listHideColumns={listSelect}
                checkListItem={listSelect}
                handleChangePage={handleChangePage}
                handleChooseOptions={handleChooseOptions}
                addWorkOptions={addWorkOptions}
                defaultSelectCollapse={filterWork}
                handleChangeFilterWork={handleChangeFilterWork}
                ChangePageDetail={ChangePageDetail}
                customBackground="#ffffff"
                childrenExport={<ExportExcel
                    filterWork={filterWork}
                />}
            />
        </PageComponent>
    );    
};

export default ReportProfileComponent;

const styles={
    iconStyles:{
        width:10,height:20
    }
};

