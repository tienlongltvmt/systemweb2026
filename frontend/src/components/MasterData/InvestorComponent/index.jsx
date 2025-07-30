import PageComponent from "@commons/PageComponent";
import React,{ useState, useEffect } from "react";
import { updateListRequestType } from "@services/apis/configurationTopic";
import { getListColumnSelectedDefault, getUserInfoAruze } from '@commons/storage';
import { Box, CircularProgress } from '@material-ui/core';
import { toastSuccess, toastFail } from '@commons/utils';
import moment from 'moment';
import CustomizePagination from '@commons/CustomizePagination';
import { commonApi } from "@services/apis/common";
import FilterInvestor from "./FilterInvestor";
import ActionInvestor from "./ActionInvestor";
import CustomizedTable from "@commons/CustomizedTable";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import ButtonContainer from "@commons/Button/ButtonContainer";
import { columns } from "./colums";
import EditInvestor from "./EditInvestor";
import { getPropertyByPath, handleSetListColumnChecked } from "@constants/shared";

const InvestorComponent = props => {
    const userInfo = getUserInfoAruze();
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);

    const [filterCondition, setFilterCondition] = useState({
        active: true,
    });
    //Action
    const property = getPropertyByPath()
    const defaultColumnChecked = getListColumnSelectedDefault();
    const colIds = columns.map(val => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(defaultColumnChecked[property] ? defaultColumnChecked[property] :colIds);
    const cols = columns.filter(col => checkedColumns.includes(col.id))

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    //mở dialog edit chủ đầu tư
    const [openEdit, setOpenEdit] = React.useState(false);
    const [id, setId] = useState(null)

    //action
    const [isVisible, setIsVisible] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [loadingActive, setLoadingActive] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [reloadCreate, setReloadCreate] = useState(false);

    const handSearch = () => {
        if(page !== 1){
          setPage(1)
          return
        }
        setIsLoading(true)
        const param = {
            data:{
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {
                        ...filterCondition
                    }
                } 
            },    
            key:"project.investor",
            method:"get_list_investor",
        }
        commonApi(param).then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { DATA  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                setTotal(DATA?.total_record);
                setDataSource(DATA?.records);
            }
        }).finally(()=>{
            setIsLoading(false)
        })
    }

    const getListInvestor = () => {
        setIsLoading(true)
        const param = {
            data:{
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {
                        ...filterCondition
                    }
                } 
            },    
            key:"project.investor",
            method:"get_list_investor",
        }
        commonApi(param).then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { DATA  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                setTotal(DATA?.total_record);
                setDataSource(DATA?.records)
            }
        }).finally(()=>{
            setIsLoading(false)
        })
    }

    useEffect(() => {
        getListInvestor();
    }, [limit, page])

    useEffect(() => {
      if(reloadCreate) {
        setReloadCreate(false);
        getListInvestor();
      }
    }, [reloadCreate])

    const handlePopupOpenActive = () => {
        if (selected.length > 0) {
            setIsActive(true);
            setIsVisible(true);
          } else {
            toastFail('Vui lòng tích chọn công ty');
          }
    }

    const handlePopupOpenUnActive = () => {
        if (selected.length > 0) {
          setIsActive(false);
          setIsVisible(true);
        } else {
          toastFail('Vui lòng tích chọn công ty');
        }
    };

    const handleSwitchContentPopup = () => {
        if (isActive) {
          return (
            <div
              style={{
                padding: '24px 0',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              Bạn có chắc muốn mở các bản ghi đã chọn?
            </div>
          );
        }
        if (!isActive) {
          return (
            <div
              style={{
                padding: '24px 0',
                display: 'flex',
                justifyContent: 'center',
              }}
            >
              Bạn có chắc muốn hết hiệu lực các bản ghi đã chọn?
            </div>
          );
        }
    };

    const handleUpdateActive = () => {
        setLoadingActive(true)
        const params = {
          login: userInfo?.info,
          ids: selected ? selected : [],
          data: {
            to_active: isActive
              ? '9999-12-30'
              : moment(Date().now).subtract(1, 'days').format('YYYY-MM-DD'),
            active: isActive,
          },
        };
        updateListRequestType(params).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const DATA = data.result
                setLoadingActive(false)
                toastSuccess(DATA?.MESSAGE || 'Cập nhật thành công' )
                getListInvestor();
                setIsVisible(false);
                setSelected([])
            }else{
                toastFail('Cập nhật dữ liệu thất bại' )
                setLoadingActive(false)
                setIsVisible(false);
                setSelected([])
            }

        });
    };

    const handleClickRow = (data) => {
         setOpenEdit(true);
         setId(data);
    }

    const onClose = () => {
        setIsVisible(false);
    };
    useEffect(() => {
      if(!defaultColumnChecked[property]){
          handleSetListColumnChecked(colIds);
      }
  },[])
    return (
        <PageComponent
            showHeader
            headerTitle='Danh mục công ty'
            showFilter
            filter={<FilterInvestor
                        handSearch={handSearch}
                        filterCondition={filterCondition}
                        setFilterCondition={setFilterCondition}
                         />}
            showGroupButtonAction
            groupButtonAction={<ActionInvestor
                        checkedColumns={checkedColumns}
                        setCheckedColumns={setCheckedColumns}
                        handlePopupOpenActive={handlePopupOpenActive}
                        handlePopupOpenUnActive={handlePopupOpenUnActive}
                        />}
            showFooter
            footer={<CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={total}/>}
        >
            {
            isVisible &&
            <CustomizedDialogs
                open={isVisible}
                closeDialog={() => onClose()}
                title={
                  isActive ? 'Mở hiệu lực' : 'Hết hiệu lực'
                }
                content={
                    !loadingActive ? (
                      handleSwitchContentPopup()
                    ) : (
                        <div
                            style={{ padding: '24px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 400 }}
                        >
                            <CircularProgress />
                        </div>
                    )
                }
                action={
                    <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'} width="100%">
                        <ButtonContainer
                            onClick={onClose}
                            style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                            title="Hủy"
                        ></ButtonContainer>
                        <ButtonContainer
                            onClick={handleUpdateActive}
                            style={{
                                backgroundColor: '#007FFF',
                                width: 80,
                                color: '#343434',
                                fontWeight: 500,
                                fontSize: '14px',
                                marginLeft: 8,
                                height: 36,
                            }}
                            title="Đồng ý"
                        ></ButtonContainer>
                    </Box>
                }
            />
            }
            <CustomizedTable
                    handleClickRow={handleClickRow}
                    columns={cols}
                    dataSource={dataSource}
                    isHasCheckbox={false}
                    selected={selected}
                    setSelected={setSelected}
                    isLoading={isLoading}
            />
            <EditInvestor setOpenEdit={setOpenEdit} openEdit={openEdit} id={id}></EditInvestor>
        </PageComponent>
    )
}

export default InvestorComponent;