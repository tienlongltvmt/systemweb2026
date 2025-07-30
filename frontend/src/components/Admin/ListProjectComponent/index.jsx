import React,{memo, useEffect,useState} from 'react';
import * as workActions from '../../../services/actions/work';
import {
    TableContainer,TableCellDetail,TableCellIcon, LoadingHelper,
} from '@helpers/index';
import {
    PageComponent,
  } from '@helpers';
import {Typography,Box, Checkbox, TableCell, Button, TableRow} from '@material-ui/core';
import HeaderSearchComponent from './HeaderSearch';
import {PATH_ROUTE} from '@constants/pathRoute';

import { addWorkOptions } from '@constants/defaultValue';
import { useHistory } from 'react-router';
import {colors} from '@constants/colors';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import {useDispatch, useSelector} from 'react-redux';
import {convertDateStringToLocal} from '@constants/shared';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
import DiaLogHelper from '@helpers/DiaLogHelper/DiaLog';
import useStyles from '../configuration/TableConfiGuration/styles';
import moment from 'moment';
import TableConfiguration from '../configuration/TableConfiGuration';
import { columsProject, nameColumns } from './colums';
import { toastSuccess, toastFail } from '@commons/utils';
import * as projectActions from '@actions/project';

const ListProjectComponent = (props) => {
    const [listSelect, setListSelect] = useState([]);
    const [listColumn, setListColumn] = useState([]);
    const [userInfo,setUserInfo] = useState(false);
    const dataWork = useSelector(state=>state?.project?.dataListProjectCategory?.list_record);
    const dataProject = useSelector(
        (state) => state?.project?.dataListProjectCategory?.list_record
      );
    const totalRecord = useSelector(state=>state?.project?.totalRecord);
    const statusWork = useSelector(state=>state?.work?.status);
    const [pagination,setPagination] = useState(false);
    const [department,setDepartment] = React.useState([])
    const dispatch = useDispatch()
    const history =useHistory();
    const [selected, setSelected] = useState([]);
    const classes = useStyles();
    const {
        ChangePageDetail,onClickSave,filterWork,
        dataListPersonnel,handleChangeFilterWork,typeDialog,
        handleSearchData,onClickSearch,onCloseDialog,open,openImportSucess,handleChangeFile,submitFile,
        isDisable,handleClickImport,isLoading,downloadErrorFile,setFilterWork,actionSearchListType,handleCloneWork
    } = props;
    const [request_id, setRequest_id] = React.useState(null);
    const statusProject = useSelector((state) => state.project.status);
    const [isVisible, setIsVisible] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [isDelete, setIsDelete] = useState(false);
    const userInfoAruze = getUserInfoAruze();

    useEffect(() => {
      setListSelect(columsProject);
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

    useEffect(() => {
      if (statusProject.isDeleteProject) {
        const payload = {
          ...filterWork,
        };
        setSelected([]);
        setIsVisible(false);
        dispatch(projectActions.getListProjectCategory(payload));
      }
      setIsVisible(false);
    }, [statusProject]);

    const isLoadingList = useSelector(
        (state) => state.project.status.isLoadingProject
    );

    const handleChangePage = (id) => {
        history.push({ pathname: `${PATH_ROUTE.viewProject}/${id}` });
    };

  const tableRow = (item, isItemSelected, labelId, handleClick, filterWork) => {
    return (
      <TableRow
        className={classes.TableRowData}
        hover
        onClick={(event) => handleClick(event, item?.id)}
        role="checkbox"
        aria-checked={isItemSelected}
        tabIndex={-1}
        selected={isItemSelected}
      >
        <TableCell padding="checkbox" classes={classes.TableCell}>
          <div style={{ display: 'flex' }}>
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
        {listSelect.map((column) => {
          return column.render({ item, handleClick, ChangePageDetail, userInfoAruze, handleCloneWork, isItemSelected },handleChangePage);
        })}
      </TableRow>
    );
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
              Bạn đang thực hiện xóa dự án. Thận trọng!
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
              title="Hủy"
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
          login: userInfoAruze.login,
          ids: selected,
        };
        dispatch(projectActions.deleteProject(payload));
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
    const onClose = () => {
        setIsVisible(false);
    };

    const handlePopupOpenActive = () => {
      if (selected.length > 0) {
        setIsActive(true);
        setIsVisible(true);
      } else {
        toastFail('Vui lòng tích chọn');
      }
    };

    return (
        <PageComponent showAll onClickSave={onClickSave}>
            <LoadingHelper
            openDialog={statusWork.isLoadingDepartment}
           />
            <DiaLogHelper
               loading={statusProject.isLoading}
               visible={isVisible}
               closed={onClose}
               title={'Xóa dự án'}
               content={handleSwitchContentPopup()}
               footer={renderGroupButtonActive()}
               loadingNode={renderLoadingNode()}
               width="514px"
               height="316px"
            />
            <HeaderSearchComponent
                filterWork={filterWork}
                handleChangeFilterWork={handleChangeFilterWork} 
                handleSearchData={handleSearchData}
                onClickSearch={onClickSearch}
                onCloseDialog={onCloseDialog}
                open={open}
                openImportSucess={openImportSucess}
                handleChangeFile={handleChangeFile}
                submitFile={submitFile}
                isDisable={isDisable}
                handleClickImport={handleClickImport}
                isLoading={isLoading}
                downloadErrorFile={downloadErrorFile}
                handlePopupOpenActive={handlePopupOpenActive}
            />
            <TableConfiguration
                hasCheckBox={true}
                isLoading={isLoadingList}
                dataTable={dataProject}
                columns={listSelect}
                listHideColumns={listSelect}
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
                totalRecord: totalRecord ? totalRecord : 0,
                }}
                handleChooseOptions={handleChooseOptions}
                actionSearchListType={actionSearchListType}
                isShow={true}
                hasAction={true}
                listColumn={columsProject}
                checkListItem={listSelect}
                hiddenFilter
                hiddenActionSearch={true}
                hiddenCollapse={true}
            />
        </PageComponent>
    );    
};

export default memo(ListProjectComponent);

const styles={
    iconStyles:{
        width:10,height:20
    }
};