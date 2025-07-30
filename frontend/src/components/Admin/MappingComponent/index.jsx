import React, { useState, useEffect, memo, useCallback } from 'react';
import { PageComponent } from '@helpers';
import { Box, Typography } from '@material-ui/core';
import HeaderSearchComponent from './HeaderSearch';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import TableConfiguration from '../configuration/TableConfiGuration';
import { columsConfigurationTopic, nameColumns } from './colums';
import { Checkbox, TableCell, TableRow } from '@material-ui/core';
import useStyles from './styles';
import DiaLogHelper from '@helpers/DiaLogHelper/DiaLog';
import { icons } from '@assets';
import { toastFail, toastSuccess } from '@commons/utils';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
import { useForm } from 'react-hook-form';
import * as moment from 'moment';
import * as mappingAction from '@services/actions/mapping';
import { useHistory, useLocation } from 'react-router';
import { convertDateStringToLocal, convertTimeStampUTCToLocal } from '@constants/shared';
import { axiosBodyToAPI } from '@services/axiosServices';
import { updateActiveMapping } from '@services/apis/mapping'
import { LoadingHelper } from '@helpers/index';
import * as getTypeActions from '@services/actions/configurationTopic';
import {PATH_ROUTE} from '@constants/pathRoute';

const listOptionAction = [
  {
    value: 'all',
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

const MappingComponent = (props) => {
  const {
    handleChangeFilterWork,
    dataSearch,
    filterWork,
    setFilterWork,
    ChangePageDetail,
    handleSearch,
    handleChangeFile,
    submitFile,
    isLoading,
    openImportSucess,
    open,
    handleClickImport,
    onCloseDialog,
    downloadFile,
    listDepartment,
    listDepartmentByServiceId,
    handleChangeAssignDepartment,
    onChangeTheme,
    loadingDownload,
    isDisable,
    actionSearchListMapping,
    initFilter,
  } = props;

  const classes = useStyles();
  const history = useHistory();
  const location = useLocation();
  const [dataActive, setDateActive] = useState(listOptionAction[1]);
  const dataMapping = useSelector((state) => state?.mapping?.dataListMapping);
  const [assignmentCode, setAssignmentCode] = useState();
  const statusMapping = useSelector((s) => s.mapping.status);
  const [defaultListCode, setDefaultListCode] = useState([]);
  const dataUser = getUserInfoAruze();
  const { date_format } = dataUser.format_lang 
  const statusUpdateActive = useSelector(
    (s) => s.mapping.status.isUpdateActive
  );
  const dataRow = Array.isArray(dataMapping.DATA) ? _.uniqBy(dataMapping.DATA,'id') : [];

  const getListCodeDefault = async () => {
    const payload = {
      login: dataUser?.login,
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
  useEffect(() => {
    getListCodeDefault();
  }, []); 
  const totalRecord = dataMapping.total_record
    ? dataMapping.total_record
    : dataRow?.length;
  const isLoadingMapping = useSelector(
    (state) => state?.mapping?.status.isLoading
  );
  const [selected, setSelected] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [openDialogEdit, setOpenDialogEdit] = useState(false);
  const dispatch = useDispatch();
  const tableRow = (item, isItemSelected, labelId, handleClick, filterWork) => {
    return (
      <TableRow
        className={classes.TableRowData}
        hover
        onClick={(event) => handleClick(event, item.id)}
        role="checkbox"
        aria-checked={isItemSelected}
        tabIndex={-1}
        selected={isItemSelected}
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
        <TableCell align="left">{item?.department?.name}</TableCell>
        <TableCell align="left">{item?.request_type?.name}</TableCell>
        <TableCell align="left">{item?.request_category?.name}</TableCell>
        <TableCell align="left">{item?.assignment_code?.code}</TableCell>
        <TableCell align="left">
          {Array.isArray(item?.attributes) &&
            item?.attributes?.length > 0 &&
            item?.attributes.map((attribute) => {
              return (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                  }}
                >
                  <p
                    style={{
                      fontSize: 14,
                      fontFamily: 'Noto Sans,sans-serif',
                      lineHeight: '20px',
                      margin: 0,
                      display: 'inline-flex',
                      maxWidth: '250px',
                      whiteSpace: 'nowrap',
                      marginBottom: 12,
                    }}
                  >
                    <Typography style={{ whiteSpace: 'nowrap' }}>
                      {attribute?.attr_name ? `${attribute?.attr_name}: ` : ''}
                    </Typography>
                    <Typography noWrap className={classes.heading}>
                      {attribute?.attr_value_name
                        ? attribute?.attr_value_name
                        : ''}
                    </Typography>
                  </p>
                </div>
              );
            })}
        </TableCell>
        <TableCell align="left">
          {Array.isArray(item?.attributes) &&
            item?.attributes?.length > 0 &&
            item?.attributes.map((attribute) => {
              return (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    width: '100%',
                  }}
                >
                  <p
                    style={{
                      fontSize: 14,
                      fontFamily: 'Noto Sans,sans-serif',
                      lineHeight: '20px',
                      margin: 0,
                      display: 'inline-flex',
                      maxWidth: '250px',
                      whiteSpace: 'nowrap',
                      marginBottom: 12,
                    }}
                  >
                    <Typography style={{ whiteSpace: 'nowrap' }}>
                      {attribute?.attr_name ? `${attribute?.attr_name}: ` : ''}&nbsp;
                    </Typography>
                    <Typography noWrap className={classes.heading}>
                      {attribute?.attr_value_code
                        ? attribute?.attr_value_code
                        : ''}
                    </Typography>
                  </p>
                </div>
              );
            })}
        </TableCell>
        <TableCell align="left">
          {/* {item?.admin == true ? "True" : "False"} */}
          <Checkbox
              color="primary"
              checked={item?.admin}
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
          </TableCell>
        <TableCell align="left">
          {item?.active_from && item?.active_to
            ? `${moment(item?.active_from).format(date_format)} ~ ${moment(item?.active_to).format(date_format)}`
            : item?.active_from
            ? moment(item?.active_from).format(date_format)
            : item?.active_to
            ? moment(item?.active_to).format(date_format)
            : ''}
        </TableCell>
        <TableCell align="left">
          {item?.active == true ? (
            <p className={classes.statusActionValidated}>Hiệu lực</p>
          ) : (
            <p className={classes.statusActionExpire}>Hết hiệu lực</p>
          )}
        </TableCell>
        <TableCell align="left">{item?.create_uid?.name}</TableCell>
        <TableCell align="left">{item?.create_date  ? convertDateStringToLocal(item?.create_date) : ''}</TableCell>
        <TableCell align="left">
          <img
            src={icons.iconEditWorkFlow}
            style={{ marginRight: '8px' }}
            onClick={() => handleOpenDialogEdit(item)}
          />
          {/* comment follow BA */}
          {/* <img
            src={icons.iconTrashTable}
            alt=""
            onClick={() => setIdDelete(item.id)}
          /> */}
        </TableCell>
      </TableRow>
    );
  };

  const handlePopupOpenActive = () => {
    if (selected.length > 0) {
      setIsActive(true);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn quy tắc');
    }
  };

  const handlePopupOpenUnActive = () => {
    if (selected.length > 0) {
      setIsActive(false);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn quy tắc');
    }
  };
  const onClose = () => {
    setIsVisible(false);
  };
  const { control, errors, handleSubmit } = useForm();
  const handleSwitchContentPopup = () => {
    if (isActive) {
      return (
        <div style={{ padding: '24px 0' }}>
          Bạn có thực sự muốn mở hiệu lực những quy tắc giao việc và SLA đã chọn
          ?
        </div>
      );
    }
    if (!isActive) {
      return (
        <div style={{ padding: '24px 0' }}>
          {isDelete
            ? 'Bạn có thực sự muốn xóa những quy tắc giao việc và SLA đã chọn ?'
            : 'Bạn có thực sự muốn bỏ hiệu lực của những quy tắc giao việc và SLA đã chọn ?'}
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

  const onClickSave = () => {
    // if (isDelete) {
    //   const itemDetail = dataRow.find((item) => selected.includes(item.id));
    //   const payload = {
    //     login: dataUser.login,
    //     data: {
    //       id: itemDetail?.id,
    //     },
    //   };
    //   dispatch(mappingAction.deleteMappingAction(payload));
    //   dispatch(
    //     mappingAction.getListMappingAction({
    //       login: dataUser.login,
    //       limit: 20,
    //       page: 1,
    //     })
    //   );
    // } else {

    const payload = {
      login: dataUser.login,
      data: {
        // update nhiều ids
        ids: selected?.length > 0 ? selected.map(id => +id) : [],
        active_to: isActive
          ? '9999-12-30'
          : moment(Date().now).subtract(1, 'days').format('YYYY-MM-DD'),
        active: isActive,
      },
    };
    dispatch(mappingAction.updateActiveMapping(payload));
    // }
  };

  const onCloseDialogEdit = () => {
    setOpenDialogEdit(false);
  };
  const handleOpenDialogEdit = (item) => {
    history.push({
       pathname: `${PATH_ROUTE.mapping}/${item?.id}`,
       state: { 
         item: item, 
         filterWork, 
         urlPrev: location.pathname 
      } 
    });
  };

  useEffect(() => {
    if (statusUpdateActive === true) {
      setSelected([]);
      setIsVisible(false);
      onCloseDialogEmployeeChange();
      dispatch(
        mappingAction.getListMappingAction({
          ...filterWork,
          filter_condition: {
            ...filterWork.filter_condition,
            // reload lại theo trạng thái trên thanh công cụ
            // active:
            //   dataActive.value === 'none'
            //     ? dataActive.value
            //     : dataActive.value === 'true'
            //     ? true
            //     : false,
            assignment_code: assignmentCode,
          },
        })
      );
    }
  }, [statusUpdateActive]);

  const[openEmployeeChange,handleClickEmployeeChange] = useState(false)
  const onCloseDialogEmployeeChange = ()=>{
    handleClickEmployeeChange(false)
  } 
  // const handleEmployeeChange = useCallback(async (payload) => {
  //   let data = await updateActiveMapping(payload);

  //   if (data.data.result.RESULT === 'SUCCESS') {
  //     // getListCodeDefault();
  //     toastSuccess(data.data.result.MESSAGE)
  //     window.location.reload();
  //     // onCloseDialogEmployeeChange();
  //   } else {
  //     toastFail(data.data.result.MESSAGE)
  //   }
  // },[])

  return (
    <PageComponent showAll>
      <DiaLogHelper
        loading={statusMapping.isLoading}
        visible={isVisible}
        closed={onClose}
        title={
          isDelete
            ? 'Xóa quy tắc giao việc và SLA'
            : isActive
            ? 'Mở Hiệu Lực'
            : 'Hết Hiệu Lực'
        }
        content={handleSwitchContentPopup()}
        footer={renderGroupButtonActive()}
        width="514px"
        height="316px"
      />
      {/* <p onClick={submitFile}>Submit File</p> */}
      <Box style={{ marginTop: 20 }}></Box>
      <HeaderSearchComponent
        handlePopupOpenActive={handlePopupOpenActive}
        handlePopupOpenUnActive={handlePopupOpenUnActive}
        actionSearchListMapping={actionSearchListMapping}
        handleChangeFilterWork={handleChangeFilterWork}
        filterWork={filterWork}
        handleSearchData={handleSearch}
        submitFile={submitFile}
        handleChangeFile={handleChangeFile}
        isLoading={isLoading}
        openImportSucess={openImportSucess}
        handleClickImport={handleClickImport}
        open={open}
        onCloseDialog={onCloseDialog}
        downloadFile={downloadFile}
        listDepartment={listDepartment}
        listDepartmentByServiceId={listDepartmentByServiceId}
        handleChangeAssignDepartment={handleChangeAssignDepartment}
        onChangeTheme={onChangeTheme}
        loadingDownload={loadingDownload}
        isDisable={isDisable}
        selected={selected}
        setSelected={setSelected}
        setIsVisible={setIsVisible}
        setIsDelete={setIsDelete}
        openDialogEdit={openDialogEdit}
        onCloseDialogEdit={onCloseDialogEdit}
        renderGroupButtonActive={renderGroupButtonActive}
        setDateActive={setDateActive}
        dataActive={dataActive}
        listOptionAction={listOptionAction}
        initFilter={initFilter}
        setAssignmentCode={setAssignmentCode}
        defaultListCode={defaultListCode}
        openEmployeeChange={openEmployeeChange}
        handleClickEmployeeChange={handleClickEmployeeChange}
        onCloseDialogEmployeeChange={onCloseDialogEmployeeChange}
      />
      <TableConfiguration
        hasCheckBox={true}
        isLoading={isLoadingMapping}
        dataTable={dataRow}
        columns={columsConfigurationTopic}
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
          totalRecord: totalRecord,
        }}
        isPaginationFE={true}
      />
    </PageComponent>
  );
};

export default memo(MappingComponent);

const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};
