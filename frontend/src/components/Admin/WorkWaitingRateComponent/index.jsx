import React,{memo, useEffect,useState} from 'react';
import * as workActions from '../../../services/actions/work';
import {
    PageComponent ,TableCellComponent,ProcessLoading,
    TableContainer,TableCellDetail,TableCellIcon, LoadingHelper,
} from '@helpers/index';
import {Typography,Box, TableRow} from '@material-ui/core';
import HeaderSearchComponent from './HeaderSearch';
import { useForm } from 'react-hook-form';

import { addWorkOptions } from '@constants/defaultValue';
import { useHistory } from 'react-router';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import {useDispatch, useSelector} from 'react-redux';
import {
    WorkRateDialog,ApproveSLADialog
} from '@helpers/CommonDialog/index';
import TableConfiguration from '../configuration/TableConfiGuration';
import { columsWorkWaitingRate, nameColumns } from './columns';

const WorkCompletedComponent = (props) => {
    const [listSelect, setListSelect] = useState([]);
    const [listColumn, setListColumn] = useState([]);
    const [userInfo,setUserInfo] = useState(false);
    const statusWork = useSelector(state=>state?.work?.status);
    const [pagination,setPagination] = useState(false);
    const [department,setDepartment] = React.useState([])
    const dispatch = useDispatch()
    const history =useHistory();
    const {
        visibleDialog, closeDialog, dialogTitle, openWaitingRating, dialogAction, handleTypeActions,
        ChangePageDetail,onClickSave,filterWork,handleActionsWork,
        callRatingWork,dataListPersonnel,handleChangeFilterWork,typeDialog,
        handleSearchDataStaff,onClickSearch,
    } = props;
    const [request_id, setRequest_id] = React.useState(null);
    const dataRequest = useSelector((state) => state.common?.dataNewWaitingRate?.DATA?.data) || [];
    const totalRecordWaitingRate = useSelector((state) => state.common.dataNewWaitingRate?.DATA?.total_record);
    const isLoading = useSelector((state) => state.common.status.isLoading);
    const [dataPersonal, setDataPersonal] = React.useState(null)
    const {values, errors, handleSubmit,control,
        watch,
        register,reset, methods, // setValue,
    } = useForm();

    useEffect(()=>{
        const dataUser = getUserInfoAruze();
        setUserInfo(dataUser);
    },[]);

    useEffect(() => {
        setListColumn(columsWorkWaitingRate);
        setListSelect(columsWorkWaitingRate);
    }, []);
    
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

    const tableRow = (item, isItemSelected, labelId, handleClick) => {
        return (
          <TableRow hover role="checkbox" aria-checked={isItemSelected} tabIndex={-1}>
            {listSelect.map((column) => {
              return column.render({ item, handleClick, ChangePageDetail, userInfo },handleClickRate);
            })}
          </TableRow>
        );
      };

    const handleClickRate = (data) => {
        setRequest_id(data?.id);
        if(data?.buttons[0].key == 'personal_reviews') {
            setDataPersonal(data);
            handleActionsWork('personal_reviews');
        }
        if(data?.buttons[0].key == 'department_reviews') {
            handleActionsWork('department_reviews')
        }
    };

    const data = useSelector((s)=>s.common.dataDetail);
    
    const listDepartment = data?.DATA;
    
    const convertDepartmentList =  Array.isArray(listDepartment?.departments) && listDepartment?.departments?.length > 0 ?  listDepartment?.departments?.map((item)=>{
        return {
            id:item.id,
            value:item.id,
            label:item.name,
            data:{...item}
        }
    }) : []

    useEffect(()=>{
        if(listDepartment?.departments && Array.isArray(listDepartment?.departments) && listDepartment?.departments?.length > 0){
         const item = listDepartment?.departments?.filter(i => i?.active === true)?.map(i=>i.name)
         const dataSet = item?.length === 1 ? item : item.slice(0,1)
         setDepartment(dataSet)
        }
    },[data])

    return (
        <PageComponent 
            showAll onClickSave={onClickSave}
            handleSubmit={handleSubmit}
        >
            <LoadingHelper
            openDialog={statusWork.isLoadingDepartment}
           />
            <HeaderSearchComponent
                filterWork={filterWork}
                handleChangeFilterWork={handleChangeFilterWork} 
                handleSearchDataStaff={handleSearchDataStaff}
                onClickSearch={onClickSearch}
            />
            <TableConfiguration
                isLoading={isLoading}
                dataTable={dataRequest}
                columns={listSelect}
                listHideColumns={listSelect}
                nameColumns={nameColumns}
                tableRow={tableRow}
                handleChangePageList={handleChangeFilterWork}
                handleChooseOptions={handleChooseOptions}
                pagination={{
                   defaultValue: 1,
                   selected: true,
                   totalRecord: totalRecordWaitingRate || 0,
                }}
                disableResizeAll
                hiddenFilter
                disableDraggable
                hiddenActionSearch={true}
                rowsPerPage={null}
                hiddenCollapse={false}
                addWorkOptions={addWorkOptions}
                defaultSelectCollapse={filterWork}
                handleChangeFilterWork={handleChangeFilterWork}
                ChangePageDetail={ChangePageDetail}
                hasAction={true}
                hasCheckBox={false}
                isShow={true}
                listColumn={listColumn}
                checkListItem={listSelect}
            />
            <WorkRateDialog // danh gia 
                openDialog={visibleDialog && typeDialog}
                onCloseDialog={closeDialog}
                request_id={request_id}
                convertDepartmentList={convertDepartmentList}
                setDepartment={setDepartment}
                department={department}
                typeDialog={typeDialog}
                data={dataPersonal}
                filterWork={filterWork}
            />

            {/* <FormWaitingRateWork
                visibleDialog={visibleDialog && dialogAction==='WaitingRate'}
                closeDialog={closeDialog}
                dialogTitle={dialogTitle}
                dataListPersonnel={dataListPersonnel}
            />
            <FormRating
                visibleDialog={visibleDialog && dialogAction==='Rating'}
                closeDialog={closeDialog}
                dialogTitle={dialogTitle}
                handleTypeActions={handleTypeActions}
                callRatingWork={callRatingWork}
            />
             */}
        </PageComponent>
    );    
};

export default memo(WorkCompletedComponent);

const styles={
    iconStyles:{
        width:10,height:20
    }
};