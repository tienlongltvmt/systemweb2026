import React, { memo, useState, useEffect } from 'react';
import { PageComponent } from '@helpers';
import { icons } from '@assets';
import HeaderSearchComponent from './HeaderSearch';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router';
import TableConfiguration from '../configuration/TableConfiGuration';
import { nameColumns } from './colums';
import { columns } from './colums';
import { Checkbox, TableCell, TableRow, Box, Button } from '@material-ui/core';
import useStyles from './styles';
import FormDialog from './DialogForm';
import { getUserInfoAruze } from '@commons/storage';
import { axiosBodyToAPI } from '@services/axiosServices';
import DiaLogHelper from '@helpers/DiaLogHelper/DiaLog';
import { useForm } from 'react-hook-form';
import GroupButton from '@helpers/GroupButton';
import { toastFail, toastSuccess } from '@commons/utils';
import ToolbarComponent from './Toolbar';
import * as assginCodeAction from '@actions/assignCode';
import moment from 'moment';
import { ExportExcelAction } from '@commons/export';
import { API_DOWNLOAD_ASSIGNMENET_CODE, API_EXPORT_ASSIGMENT_CODE } from '@services/types/apiEndPoint';
import { PATH_ROUTE } from '@constants/pathRoute';

const listOptionAction = [
  {
    value: 'none',
    label: 'Tất cả',
  },
  {
    value: 'true',
    label: 'Hiệu lực',
  },
  {
    value: 'false',
    label: 'Hết hiệu lực',
  },
];

const ListWorkAssignCode = (props) => {
  const {
    handleChangeFilterWork,
    dataSearch,
    filterWork,
    ChangePageDetail,
    handleSearch,
    getListCode,
    setFilterWork,
    actionSearchListAssignCode,
  } = props;
  const classes = useStyles();
  const history = useHistory();
  const userInfo = getUserInfoAruze()?.login;
  const userInfoAruze = getUserInfoAruze();
  const { ButtonOutLine, ButtonAccept } = GroupButton;
  const dataListCode = useSelector((state) => state?.assignCode?.listCode);
  const dataRow = dataListCode.DATA;
  const totalRecord = dataListCode?.TOTAL_RECORDS;
  const isLoading = useSelector((state) => state?.assignCode?.status.isLoading);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);
  const [currentAssign, setCurrentAssign] = useState();
  const [openEdit, setOpenEdit] = useState(false);
  const [selected, setSelected] = React.useState([]);
  const [isActive, setIsActive] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const dispatch = useDispatch();
  const [status, setStatus] = useState(listOptionAction[1]);
  const [staff, setStaff] = useState([]);
  const [receptionDepartment, setReceptionDepartment] = useState([]);
  const location = useLocation();
  const [isLoadingExport, setIsLoadingExport] = useState(false);
  const [dataGetStaff, setDataGetStaff] = useState({
    login: userInfo,
    pager: 1,
    keyword: '',
    limit: 100,
    department_id: null,
  });
  const [dataGetDepartment, setDataGetDepartment] = useState(
    location.state ? {
      login: userInfo,
      pager: 1,
      limit: 0,
      filter_condition: { keyword: '' },
      get_user_department: true,
    } : {
    login: userInfo,
    pager: 1,
    limit: 100,
    filter_condition: { keyword: '' },
    get_user_department: true,
  });

  const [defaultListCode, setDefaultListCode] = useState([]);
  const [sortingColumns, setSortingColumns] = useState([nameColumns.code,nameColumns.department,nameColumns.employee,nameColumns.employee_mail]);

  const tableRow = (item, isItemSelected, labelId, handleClick) => {

    const newTimeSplitFrom = item?.active_from ? item?.active_from.split("-") : '';
    const newTimeSplitTo = item?.active_to ? item?.active_to.split("-") : '';

    const dateActiveForm = Array.isArray(newTimeSplitFrom) && newTimeSplitFrom?.length > 0 ?  `${newTimeSplitFrom[0]}/${newTimeSplitFrom[1]}/${newTimeSplitFrom[2]}`:''
    const dateActiveTo = Array.isArray(newTimeSplitTo) && newTimeSplitTo?.length > 0 ?  `${newTimeSplitTo[0]}/${newTimeSplitTo[1]}/${newTimeSplitTo[2]}`:''


    return (
      <TableRow
        className={classes.TableRowData}
        hover
        onClick={(event) => handleClick(event, item.id)}
        tabIndex={-1}
      >
        <TableCell padding="checkbox" classes={classes.TableCell}>
          <div style={{ display: 'flex' }}>
            {/* <img src={nextIcon} alt={item.id} /> */}
            <Checkbox
              color="primary"
              checked={isItemSelected}
              inputProps={{
                'aria-label': 'select all desserts',
              }}
              sx={{
                '& .MuiSvgIcon-root': { fontSize: 24 },
                color: '#B3B3B3',
                '&.Mui-checked': {
                  color: '#4F4F4F',
                },
                '& .MuiCheckbox-indeterminate': {
                  color: '#4F4F4F !important',
                  background: '#4F4F4F !important',
                },
              }}
            />
          </div>
        </TableCell>
        <TableCell align="left">{item.code}</TableCell>
        <TableCell align="left">{item.department.name}</TableCell>
        <TableCell align="left">{item.employee.name}</TableCell>
        <TableCell align="left">{item.employee.email}</TableCell>
        <TableCell align="left">{item.note ? item.note : ''}</TableCell>
        <TableCell align="left">
          {item?.active_from && item?.active_to
            ? `${dateActiveForm} ~ ${dateActiveTo}`
            : dateActiveForm
              ? dateActiveForm
              : dateActiveTo
                ? dateActiveTo
                : ''}
        </TableCell>
        <TableCell align="left">
          {' '}
          {item?.active == true ? (
            <p className={classes.statusActionValidated}>Hiệu lực</p>
          ) : (
            <p className={classes.statusActionExpire}>Hết hiệu lực</p>
          )}
        </TableCell>
        <TableCell align="left">
          <img
            src={icons.iconEditWorkFlow}
            style={{ marginRight: '8px' }}
            onClick={() =>
              history.push({
                pathname: `${PATH_ROUTE.listWorkAssignCode}/${item.id}`,
                state: { item, filterWork, urlPrev: location.pathname }
              })
            }
          />
          {/* <img
            src={icons.iconTrashTable}
            alt=""
            onClick={() => setIdDelete(item.id)}
          /> */}
        </TableCell>
      </TableRow>
    );
  };

  const handleCloseEdit = () => {
    setOpenEdit(false);
  };
  const handleClickEdit = (item) => {
    setDataGetStaff({ ...dataGetStaff, department_id: item?.department?.id });
    setCurrentAssign(item);
    setOpenEdit(true);
  };
  useEffect(() => {
    getListCodeDefault();
  }, []);
  const getListCodeDefault = async () => {
    const payload = {
      login: userInfo,
      filter_condition: { active: 'none' },
      limit: 100,
      page: 1,
    };
    const result = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/assignment_rule_codes/list`,
      payload
    );

    setDefaultListCode(result?.data?.result?.DATA);
  };

  const getListReceptionDepartment = async (payload) => {
    const result = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/get_department`,
      payload
    );
    setReceptionDepartment(result?.data?.result?.department_list);
    setIsSearching(false);
  };

  const getListStaff = async (payload) => {
    const result = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/hr_employees/list`,
      payload
    );
    setStaff(result?.data?.result?.MESSAGE);
    setIsSearching(false);
    return result?.data?.result?.MESSAGE;
  };
  useEffect(() => {
    if (dataGetDepartment) {
      if (isSearching) {
        const timeOutId = setTimeout(() => {
          getListReceptionDepartment(dataGetDepartment);
        }, 700);
        return () => clearTimeout(timeOutId);
      } else {
        getListReceptionDepartment(dataGetDepartment);
      }
    }
  }, [dataGetDepartment]);
  useEffect(() => {
    if (dataGetStaff) {
      if (isSearching) {
        const timeOutId = setTimeout(() => {
          getListStaff(dataGetStaff);
        }, 700);
        return () => clearTimeout(timeOutId);
      } else {
        getListStaff(dataGetStaff);
      }
    }
  }, [dataGetStaff]);

  const handleFilterSearch = (event) => {
    const { fieldName, inputValue } = event;
    setIsSearching(true);
    if (fieldName === 'department_id') {
      setDataGetDepartment({
        ...dataGetDepartment,
        filter_condition: {
          ...dataGetDepartment.filter_condition,
          keyword: String(inputValue.trim()),
        },
      });
    }
    if (fieldName === 'employee_id') {
      setDataGetStaff({
        ...dataGetStaff,
        keyword: String(inputValue.trim()),
      });
    }
  };

  const onClose = () => {
    setIsVisible(false);
  };

  const renderLoadingNode = () => {
    <Button
      classes={classes.buttonFooter}
      style={{ color: '#292D32', border: '1px solid #292D32' }}
      onClick={onClose}
    >
      Hủy bỏ
    </Button>;
  };

  const handlePopupOpenActive = () => {
    if (selected.length > 0) {
      setIsActive(true);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn mã giao việc');
    }
  };

  const handlePopupOpenUnActive = () => {
    if (selected.length > 0) {
      setIsActive(false);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn mã giao việc');
    }
  };

  const onCloseDialog = () => {
    setIsLoadingExport(false)
  }

  const handleCallPopupDelete = () => {
    if (selected.length > 0) {
      setIsDelete(true);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn mã giao việc');
    }
  };
  const handleSwitchContentPopup = () => {
    if (isActive) {
      return (
        <div style={{ padding: '24px 0' }}>
          Bạn có thực sự muốn mở hiệu lực những mã giao việc đã chọn ?
        </div>
      );
    }
    if (!isActive) {
      return (
        <div style={{ padding: '24px 0' }}>
          {isDelete
            ? 'Bạn có muốn xóa những mã giao việc đã chọn?'
            : 'Bạn có muốn bỏ hiệu lực của những mã giao việc đã chọn?'}
        </div>
      );
    }
  };

  const styleCustom = {
    button: {
      background: isActive && !isDelete ? 'rgb(247, 194, 69)' : '#CC3D3D',
    },
    title: {
      color: '#ffffff',
    },
  };
  const styleCustomOutline = {
    button: {
      paddingRight: 4,
    },
  };
  const renderGroupButtonActive = () => {
    return (
      <Box className={classes.footer} style={{ marginTop: 24 }}>
        <ButtonOutLine
          title="Hủy bỏ"
          styleCustom={styleCustomOutline}
          onClick={onClose}
        />
        <ButtonAccept
          title="Đồng ý"
          styleCustom={styleCustom}
          onClick={onClickSave}
        />
      </Box>
    );
  };

  const onClickSave = async () => {
    setIsLoadingUpdate(true);
    const payload = {
      login: userInfo,
      data: {
        active_to: isActive
          ? '9999-12-30'
          : moment(Date().now).subtract(1, 'days').format('YYYY-MM-DD'),
        active: isActive,
      },
      ids: selected.map((item) => +item),
    };
    const reponse = await axiosBodyToAPI(
      'POST',
      `${process.env.URL_API}/v2/assignment_rule_codes/update`,
      payload
    );
    if (reponse.data.result.RESULT === 'ERROR') {
      toastFail(
        reponse.data.result.MESSAGE
          ? reponse.data.result.MESSAGE
          : 'Cật hiệu lực mã giao việc không thành công'
      );
      setIsLoadingUpdate(false);
    } else {
      // reload lại list theo trạng thái trên thanh filter
      dispatch(
        assginCodeAction.getListCodeAction({
          ...filterWork,
          filter_condition: {
            ...filterWork.filter_condition
          },
        })
      );
      onClose();
      toastSuccess(
        reponse.data.result.MESSAGE
          ? reponse.data.result.MESSAGE
          : 'Cật hiệu lực mã giao việc thành công'
      );
      setIsLoadingUpdate(false);
      setSelected([]);
    }
  };

  const handleExportExcel = () => {
    const paramRequest = {
      login: userInfoAruze?.login,
      active: filterWork?.filter_condition?.active,
      user: filterWork?.filter_condition?.employee_id,
      department: filterWork?.filter_condition?.department_id,
      keyword: filterWork?.filter_condition?.keyword
    }
    setIsLoadingExport(true)
    if (filterWork?.filter_condition?.active && filterWork?.filter_condition?.active === 'none') {
      delete paramRequest.active
    }
    ExportExcelAction(paramRequest, userInfoAruze, API_EXPORT_ASSIGMENT_CODE, API_DOWNLOAD_ASSIGNMENET_CODE, 'Mã giao việc', setIsLoadingExport);
  }
  return (
    <PageComponent showAll>
      <HeaderSearchComponent
        handleChangeFilterWork={handleChangeFilterWork}
        filterWork={filterWork}
        handleSearchData={handleSearch}
        actionSearchListAssignCode={actionSearchListAssignCode}
        isSearching={isSearching}
        setDataGetStaff={setDataGetStaff}
        dataGetStaff={dataGetStaff}
        staff={staff}
        receptionDepartment={receptionDepartment}
        handleFilterSearch={handleFilterSearch}
        defaultListCode={defaultListCode}
        setStatus={setStatus}
        status={status}
        listOptionAction={listOptionAction}
      />
      <DiaLogHelper
        loading={isLoadingUpdate}
        visible={isVisible}
        closed={onClose}
        title={
          isDelete
            ? 'Xóa mã giao việc'
            : isActive
              ? 'Mở Hiệu Lực'
              : 'Hết Hiệu Lực'
        }
        content={handleSwitchContentPopup()}
        footer={renderGroupButtonActive()}
        width="514px"
        height="316px"
        loadingNode={renderLoadingNode()}
      />
      <ToolbarComponent
        numSelected={selected}
        setNumberSelected={setSelected}
        setIsVisible={setIsVisible}
        handlePopupOpenActive={handlePopupOpenActive}
        handlePopupOpenUnActive={handlePopupOpenUnActive}
        handleCallPopupDelete={handleCallPopupDelete}
        handleExportExcel={handleExportExcel}
        isLoadingExport={isLoadingExport}
        onCloseDialog={onCloseDialog}
      />
      <TableConfiguration
        hasCheckBox={true}
        isLoading={isLoading}
        dataTable={dataRow}
        columns={columns}
        nameColumns={nameColumns}
        tableRow={tableRow}
        selected={selected}
        setSelected={setSelected}
        filterList={filterWork}
        setFilterList={setFilterWork}
        handleChangePageList={handleChangeFilterWork}
        pagination={{
          defaultValue: 1,
          selected: true,
          // nếu totalRecord == 0 default selected page = 1
          totalRecord: totalRecord ? totalRecord : 0,
        }}
        actionSearchListAssignCode={actionSearchListAssignCode}
        setFilterListSort={setFilterWork}
        filterListSort={filterWork}
        sortingColumns={sortingColumns}
      />
      <FormDialog
        setSelected={setSelected}
        open={openEdit}
        getListCode={getListCode}
        filterWork={filterWork}
        handleClose={handleCloseEdit}
        currentAssign={currentAssign}
        staff={staff}
        receptionDepartment={receptionDepartment}
        setDataGetStaff={setDataGetStaff}
        dataGetStaff={dataGetStaff}
        isSearching={isSearching}
        handleFilterSearch={handleFilterSearch}
        handleChangeFilterWork={handleChangeFilterWork}
        getListStaff={getListStaff}
      />
    </PageComponent>
  );
};

export default memo(ListWorkAssignCode);

const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};
