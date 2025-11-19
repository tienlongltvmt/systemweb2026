import React, { useState, useEffect } from 'react';
import { PageComponent } from '@helpers';
import HeaderSearchComponent from './HeaderSearch';
import { icons } from '@assets';
import { Box, Button } from '@material-ui/core';
import useStyles from './styles';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { colums, nameColumns } from './colums';
import TableConfiguration from '../configuration/TableConfiGuration';
import { Checkbox, TableCell, TableRow, Typography } from '@material-ui/core';
import { useHistory, useLocation } from 'react-router';
import ToolbarComponent from './Toolbar';
import GroupButton from '@helpers/GroupButton';
import DiaLogHelper from '@helpers/DiaLogHelper/DiaLog';
import { DatePickerHelper } from '@helpers/';
import { useForm } from 'react-hook-form';
import * as moment from 'moment';
import { toastFail, toastSuccess } from '@commons/utils';
import { TableCellComponent } from '@helpers';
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

const WorkflowDeclarationComponent = (props) => {
  const classes = useStyles();
  const {
    handleChangeFilterWork,
    handleSearch,
    filterListWorkFlow,
    workFlowActionCreators,
    setFilterListWorkFlow,
    actionSearchWorkFlow,
  } = props;
  const history = useHistory();
  const location = useLocation();
  const { ButtonOutLine, ButtonAccept } = GroupButton;
  const [isVisible, setIsVisible] = useState(false);
  const [selected, setSelected] = React.useState([]);
  const dataUser = getUserInfoAruze();
  const [isActive, setIsActive] = useState(false);
  const [isDelete, setIsDelete] = useState(false);
  const [dataListOption, setDataListOption] = React.useState(
    listOptionAction[1]
  );
  const dispatch = useDispatch();
  const dataUpdate = useSelector(
    (state) => state?.workFlow?.dataUpdateWorkFlow
  );
  const isLoadingDelete = useSelector(
    (state) => state?.workFlow?.status?.isDeleteWorkFlow
  );
  const {
    deleteWorkFlowAction,
    getListWorkFlowAction,
    actionUpdateActiveWorkFlow,
  } = workFlowActionCreators;
  const loading = useSelector((s) => s.workFlow?.status?.isLoading);
  const handleDelete = () => {
    const emailLogin = getUserInfoAruze()?.login;
    const payload = {
      login: emailLogin,
      request_kind_line_ids: selected,
    };
    deleteWorkFlowAction(payload);
    setSelected([]);
  };

  const dataWorkFlow = useSelector((state) => state?.workFlow?.listWorkFlow);
  const workflowStatus = useSelector((state) => state?.workFlow?.status);
  const [sortingColumns, setSortingColumns] = useState([nameColumns.service,nameColumns.subject,nameColumns.deparment,nameColumns.category]);

  const dataRow = dataWorkFlow.list_kind_line;
  const totalRecord = dataWorkFlow?.total_record
    ? dataWorkFlow?.total_record
    : 0;
  const isLoading = useSelector(
    (state) => state?.workFlow?.status.isLoadingGetListWorkFlow
  );
  const statusWorkFlow = useSelector((state) => state?.workFlow?.status);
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

  useEffect(() => {
    if (isLoadingDelete) {
      getListWorkFlowAction({
        login: getUserInfoAruze()?.login,
        limit: 100,
        pager: 1,
      });
      setIsVisible(false);
    }
  }, [isLoadingDelete]);
  const dataAtrributes = useSelector((state) => state.configTopic.listAttributes);
  const tableRow = (item, isItemSelected, labelId, handleClick) => {

   const listConvertAttributes = item.general?.atrributes.length > 0 ? item.general?.atrributes.map(item => {
    let  result = [] ; 
 Array.isArray(dataAtrributes?.attribute)  &&  dataAtrributes?.attribute?.length > 0 && dataAtrributes?.attribute.forEach((att) => {
        if (att.attribute_id === item.id) {
          item.code = att.code;
           result = item.values.filter((o1) => {
            return Array.isArray(att?.attribute_value) && att?.attribute_value?.length > 0 && att?.attribute_value.some((o2) => {
                return o1.id === o2.attribute_value_id; // return the ones with equal id
           });
          });
       Array.isArray(result) &&  result?.length > 0  && result.map((r) => {
            r.code = att.attribute_value.find(a => a.attribute_value_id === r.id).attribute_code;
          })
        }
      });
      return {
        name:item.name,
        code:item.code,
        values:result
      };
    }) : []
  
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
        <TableCell align="left" style={{ padding: 0 }}>
          {item.general?.service?.name}
        </TableCell>
        <TableCell align="left">{item.general?.subject?.name}</TableCell>
        <TableCell align="left">
          {item.general?.department?.code && item.general?.department?.name
            ? `[${item.general?.department?.code}]-${item.general?.department.name}`
            : item.general?.department?.code && !item.general?.department.name
            ? item.general?.department?.code
            : item.general?.department.name}
        </TableCell>
        <TableCell align="left">{item.general?.category?.name}</TableCell>
        <TableCell align="left">
          {item.general?.atrributes.length > 0 &&
            item.general?.atrributes.map((attribute) => {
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
                      {attribute?.name}:
                    </Typography>{' '}
                    {attribute.values.length > 0 && (
                      <Typography noWrap className={classes.heading}>
                        {attribute.values.map((value) => value.name).join(', ')}
                      </Typography>
                    )}
                  </p>
                </div>
              );
            })}
        </TableCell>
        <TableCell align="left">
          {listConvertAttributes.length > 0 &&
            listConvertAttributes.map((item, index) => {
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
                    <Typography style={{ whiteSpace: 'nowrap' }}>{item?.name}:&nbsp;</Typography>{' '}
                    {item.values.length > 0 && (
                      <Typography noWrap className={classes.heading}>
                        {item.values.map((value) => value.code).join(', ')}
                      </Typography>
                    )}
                  </p>
                </div>
              );
            })}
        </TableCell>
        <TableCell align="left">
          {item?.active == true ? (
            <p className={classes.statusActionValidated}>Hiệu lực</p>
          ) : (
            <p className={classes.statusActionExpire}>Hết hiệu lực</p>
          )}
        </TableCell>
        <TableCell align="left">
          <img
            src={icons.iconEditWorkFlow}
            onClick={() =>
              history.push({
                pathname: PATH_ROUTE.createWorkFlow,
                state: { item, filterListWorkFlow, urlPrev: location.pathname  ,type:'edit'},
              })
            }
            style={{ marginRight: '8px' }}
          />
          {/* <img
            src={icons.iconTrashTable}
            alt=""
            onClick={() => setIsVisible(true)}
          /> */}
        </TableCell>
        <TableCell align="left" className={classes.cellCopy}>
              <TableCellComponent isShowAction txtTooltip="Sao chép" onClickDetail={()=>handleCloneWork(item,filterListWorkFlow)} />       
        </TableCell>
      </TableRow>
    );
  };

  const handleCloneWork = (item,filterListWorkFlow) => {
    history.push({
      pathname: PATH_ROUTE.createWorkFlow,
      state: { 
        item, 
        filterListWorkFlow,
        urlPrev: location.pathname, 
        type:'clone'
      
      },
    })
  }
  const handlePopupOpenActive = () => {
    if (selected.length > 0) {
      setIsActive(true);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn Luồng quy trình');
    }
  };

  const handlePopupOpenUnActive = () => {
    if (selected.length > 0) {
      setIsActive(false);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn Luồng quy trình');
    }
  };

  const handleCallPopupDelete = () => {
    if (selected.length > 0) {
      setIsDelete(true);
      setIsVisible(true);
    } else {
      toastFail('Vui lòng tích chọn Luồng quy trình');
    }
  };
  const { control, errors, handleSubmit } = useForm();
  const handleSwitchContentPopup = () => {
    if (isActive) {
      return (
        <div style={{ padding: '24px 0',display:'flex',alignItems:'center',justifyContent:'center' }}>
          Bạn có muốn mở hiệu lực của những Luồng quy trình đã chọn?
        </div>
      );
    }
    if (!isActive) {
      return (
        <div style={{ padding: '24px 0',display:'flex',alignItems:'center',justifyContent:'center' }}>
          {isDelete
            ? 'Bạn có muốn xóa những Luồng quy trình đã chọn?'
            : 'Bạn có muốn bỏ hiệu lực của những Luồng quy trình đã chọn?'}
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
      ids: selected?.length > 0 ? selected.map(id => +id) : 'none',
      values: {
      active: isActive,
      },
    };
    actionUpdateActiveWorkFlow(payload);
  };


  useEffect(() => {
    if (statusWorkFlow.isUpdateActive) {
      setSelected([]);
      // Keep condition filter before
      getListWorkFlowAction({
        ...filterListWorkFlow,
        filter_condition: {
          ...filterListWorkFlow.filter_condition,
          // active:
          //   dataListOption.value === 'none'
          //     ? dataListOption.value
          //     : dataListOption.value === 'true'
          //     ? true
          //     : false,
        },
      });
      setIsVisible(false);
    }
  }, [statusWorkFlow]);

  return (
    <PageComponent showAll>
      <DiaLogHelper
        loading={workflowStatus.isLoading}
        visible={isVisible}
        closed={onClose}
        title={
          isDelete ? 'Xóa Luồng quy trình' : isActive ? 'Mở Hiệu Lực' : 'Hết Hiệu Lực'
        }
        content={handleSwitchContentPopup()}
        footer={renderGroupButtonActive()}
        width="514px"
        height="316px"
        loadingNode={renderLoadingNode()}
      />
      <div>
        <HeaderSearchComponent
          dataListOption={dataListOption}
          setDataListOption={setDataListOption}
          listOptionAction={listOptionAction}
          handleChangeFilterWork={handleChangeFilterWork}
          handleSearchData={handleSearch}
          filterListWorkFlow={filterListWorkFlow}
          actionSearchWorkFlow={actionSearchWorkFlow}
        />
        <ToolbarComponent
          numSelected={selected}
          setNumberSelected={setSelected}
          setIsVisible={setIsVisible}
          handlePopupOpenActive={handlePopupOpenActive}
          handlePopupOpenUnActive={handlePopupOpenUnActive}
          handleCallPopupDelete={handleCallPopupDelete}
          filterListWorkFlow={filterListWorkFlow}
        />
        <TableConfiguration
          hasCheckBox={true}
          isLoading={isLoading}
          dataTable={dataRow}
          columns={colums}
          nameColumns={nameColumns}
          tableRow={tableRow}
          selected={selected}
          setSelected={setSelected}
          handleChangePageList={handleChangeFilterWork}
          pagination={{
            defaultValue: 1,
            selected: true,
            totalRecord: totalRecord ? totalRecord : 0,
          }}
          actionSearchWorkFlow={actionSearchWorkFlow}
          setFilterListSort={setFilterListWorkFlow}
          filterListSort={filterListWorkFlow}
          sortingColumns={sortingColumns}
        />
      </div>
    </PageComponent>
  );
};

export default WorkflowDeclarationComponent;
