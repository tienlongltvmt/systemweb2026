import React, { useState, useEffect } from 'react';
import { PageComponent } from '@helpers';
import { useDispatch, useSelector } from 'react-redux';
import HeaderSearchComponent from './HeaderSearch';
import { columsConfigurationTopic, nameColumns } from './colums';
import TableConfiguration from '../configuration/TableConfiGuration';
import DiaLogHelper from '@helpers/DiaLogHelper/DiaLog';
import { Checkbox, TableCell, TableRow, Box, Button } from '@material-ui/core';
import useStyles from '../configuration/TableConfiGuration/styles';
import { icons } from '@assets';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
import { useHistory, useLocation } from 'react-router';
import moment from 'moment';
import { toastSuccess, toastFail } from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import * as topicAction from '@actions/configurationTopic';
import {convertDateStringToLocal, convertTimeStampUTCToLocal} from '@constants/shared';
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

const ConfigurationTopicComponent = (props) => {
  const classes = useStyles();
  const {
    handleChangeFilterWork,
    filterWork,
    handleSearch,
    handleClickImport,
    isLoading,
    submitFile,
    open,
    onCloseDialog,
    openImportSucess,
    handleChangeFile,
    handleSerachConfigurationTopic,
    downloadErrorFile,
    handleSearchDate,
    filterListTopic,
    listService,
    topicActionsCreators,
    isDisable,
    setFilterWork,
    actionSearchListType,
    initFilter,
  } = props;
  const [selected, setSelected] = useState([]);
  const [isVisible, setIsVisible] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [status, setStatus] = useState(listOptionAction[1]);
  const dataUser = getUserInfoAruze();
  const location = useLocation();
  const dispatch = useDispatch();
  const history = useHistory();
  const dataConfigurationTopic = useSelector(
    (state) => state.configTopic.listConfigurationTopic
  );
  const totalRecordConfigurationTopic = useSelector(
    (state) => state.configTopic.totalRecord
  );
  const isLoadingList = useSelector(
    (state) => state.configTopic.status.isLoading
  );

  const statusTopic = useSelector((state) => state.configTopic.status);

  const dataUpdate = useSelector(
    (state) => state.configTopic.dataUpdateRequestType
  );

  const [sortingColumns, setSortingColumns] = useState([nameColumns.name,nameColumns.code,nameColumns.funcGroup,nameColumns.persionCreate,nameColumns.createDate]);

  const tableRow = (item, isItemSelected, labelId, handleClick, filterWork) => {

    const newTimeSplitFrom = item?.active_from ? item?.active_from.split("-") : '';
    const newTimeSplitTo = item?.active_to ? item?.active_to.split("-") : '';

    const dateActiveForm = Array.isArray(newTimeSplitFrom) && newTimeSplitFrom?.length > 0 ?  `${newTimeSplitFrom[2]}/${newTimeSplitFrom[1]}/${newTimeSplitFrom[0]}`:''
    const dateActiveTo = Array.isArray(newTimeSplitTo) && newTimeSplitTo?.length > 0 ?  `${newTimeSplitTo[2]}/${newTimeSplitTo[1]}/${newTimeSplitTo[0]}`:''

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
        <TableCell align="left">{item.code}</TableCell>
        <TableCell
          width="20%"
          align="left"
          component="th"
          id={labelId}
          classes={classes.tableCell}
        >
          {item?.name}
        </TableCell>
        <TableCell align="left">{item?.service_ids.name}</TableCell>
        <TableCell align="left" className={classes.customTitle}>
          <span> {item?.category_ids.join(', ')}</span>
        </TableCell>
        <TableCell align="left" className={classes.customTitle}>
          <span> {item?.attribute_ids.join(', ')}</span>
        </TableCell>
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
            onClick={() =>
              history.push({
                pathname: `${PATH_ROUTE.configurationTopic}/${item?.id}`,
                state: { item, filterWork, urlPrev: location.pathname },
               
              })
            }
          />
          {/* commnend follow BA */}
          {/* <img
        src={icons.iconTrashTable}
        alt=""
        onClick={() => setIdDelete(item.id)}
      /> */}
        </TableCell>
      </TableRow>
    );
  };

  //  new
  const handlePopupOpenActive = () => {
    if (selected.length > 0) {
      setIsActive(true);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn chức năng nhiệm vụ');
    }
  };

  const handlePopupOpenUnActive = () => {
    if (selected.length > 0) {
      setIsActive(false);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn chức năng nhiệm vụ');
    }
  };
  const onClose = () => {
    setIsVisible(false);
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
          Bạn có thực sự muốn mở hiệu lực những chức năng nhiệm vụ này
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
          {isDelete
            ? 'Bạn có thực sự muốn xóa những chức năng nhiệm vụ đã chọn ?'
            : 'Bạn có thực sự muốn bỏ hiệu lực của những chức năng nhiệm vụ đã chọn ?'}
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
          onClick={handleUpdateActive}
        />
      </Box>
    );
  };

  const handleUpdateActive = () => {
    const payload = {
      login: dataUser.login,
      ids: selected ? selected : [],
      data: {
        to_active: isActive
          ? '9999-12-30'
          : moment(Date().now).subtract(1, 'days').format('YYYY-MM-DD'),
        active: isActive,
      },
    };
    dispatch(topicAction.updateListRequestTypes(payload));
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
  useEffect(() => {
    if (statusTopic.isUpdateRequestType) {
      const payload = {
        ...filterWork,
        active:
          status.value === 'none'
            ? status.value
            : status.value === 'true'
            ? true
            : false,
      };
      setSelected([]);
      setIsVisible(false);
      toastSuccess(dataUpdate.MESSAGE || 'Cật nhật dữ liệu thành công');
      dispatch(topicAction.getListRequestTypes(payload));
    }
  }, [statusTopic]);

  return (
    <PageComponent showAll>
      <DiaLogHelper
        loading={statusTopic.isLoading}
        visible={isVisible}
        closed={onClose}
        title={
          isDelete ? 'Xóa chức năng nhiệm vụ' : isActive ? 'Mở Hiệu Lực' : 'Hết Hiệu Lực'
        }
        content={handleSwitchContentPopup()}
        footer={renderGroupButtonActive()}
        loadingNode={renderLoadingNode()}
        width="514px"
        height="316px"
      />
      <HeaderSearchComponent
        listOptionAction={listOptionAction}
        status={status}
        setStatus={setStatus}
        handlePopupOpenActive={handlePopupOpenActive}
        handlePopupOpenUnActive={handlePopupOpenUnActive}
        handleChangeFilterWork={handleChangeFilterWork}
        filterWork={filterWork}
        handleSearchData={handleSearch}
        handleClickImport={handleClickImport}
        openImportSucess={openImportSucess}
        isLoading={isLoading}
        submitFile={submitFile}
        handleChangeFile={handleChangeFile}
        open={open}
        onCloseDialog={onCloseDialog}
        handleSerachConfigurationTopic={handleSerachConfigurationTopic}
        handleSearchDate={handleSearchDate}
        downloadErrorFile={downloadErrorFile}
        filterListTopic={filterListTopic}
        listService={listService}
        topicActionsCreators={topicActionsCreators}
        isDisable={isDisable}
        actionSearchListType={actionSearchListType}
        selected={selected}
        setSelected={setSelected}
        setIsVisible={setIsVisible}
        setIsDelete={setIsDelete}
        initFilter={initFilter}
      />
      <TableConfiguration
        hasCheckBox={true}
        isLoading={isLoadingList}
        dataTable={dataConfigurationTopic}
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
          // nếu totalRecord == 0 default selected page = 1
          totalRecord: totalRecordConfigurationTopic
            ? totalRecordConfigurationTopic
            : 0,
        }}
        actionSearchListType={actionSearchListType}
        setFilterListSort={setFilterWork}
        filterListSort={filterWork}
        sortingColumns={sortingColumns}
      />
    </PageComponent>
  );
};

export default ConfigurationTopicComponent;
