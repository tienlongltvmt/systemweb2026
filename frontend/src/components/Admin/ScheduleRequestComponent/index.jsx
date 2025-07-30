import React, { useState, useEffect } from 'react';

import {
  PageComponent,
  TableCellComponent,
  TableContainer,
  TableCellDetail,
  TableCellIcon,
  ProcessLoading,
} from '@helpers';
import { Box, Typography } from '@material-ui/core';
import HeaderSearchComponent from './HeaderSearch';
import { icons, images } from '@assets/index';
import { addWorkOptions } from '@constants/defaultValue';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
  showTypeWork,
  convertDatetimeToDateMinutes,
  calculateSLA,
  renderIconLevel,
  isOverDueDate,
  renderModelByKey,
  textProcessWork,
} from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import { colors } from '@constants/colors';
import { useSelector } from 'react-redux';
import ExportExcel from './ExportExcel';
import CollapsibleTable from '@helpers/CollapsibleTable';
import { fakeTreeData, columns, nameColumns } from './contants';
import Row from './Row';

const ScheduleRequestComponent = (props) => {
  const {
    handleChangeFilterWork,
    dataSearch,
    filterWork,
    ChangePageDetail,
    onClickSave,
    handleCloneWork,
    handleSearchDataCategory,
    onClickSearch,
    filterListWork,
    setFilterWork,
  } = props;
  const history = useHistory();

  const data = useSelector((s) => s.scheduleRequest.dataListScheduleRequest);
  const isLoading = useSelector((state) => state?.scheduleRequest?.status.isLoading);
  const listDataScheduleRequest =
    Array.isArray(data?.list_record) && data?.list_record?.length > 0 ? data?.list_record : [];
  const totalRecord = data.total_record;
  const userInfo = getUserInfoAruze();
  const [listSelect, setListSelect] = useState([]);
  const [listColumn, setListColumn] = useState([]);
  const [isListWorkSchedule, setIsListWorkSchedule] = useState(true);
  const [isSorting, setIsSorting] = useState(true);
  const [sortingColumns, setSortingColumns] = useState([nameColumns.code,nameColumns.request_name,
    nameColumns.type,nameColumns.department_process,nameColumns.number_work,nameColumns.create_dated,
    nameColumns.create_user,nameColumns.received_user,nameColumns.urgency]);

  useEffect(() => {
    setListSelect(columns);
    setListColumn(columns);
}, []);

const handleChooseOptions = (value) => () => {
  const currentIndex = listSelect.findIndex((item=>item?.key == value?.key));
  const newChecked = [...listSelect];
  if (currentIndex === -1) {
      newChecked.push(value);
  } else {
      newChecked.splice(currentIndex, 1);
  }
  newChecked.sort(function (a, b) { return a?.id_number - b?.id_number; });
  setListSelect(newChecked);
};

const goToWorkSearch = (id) => {
  const schedule_id = id
  history.push({
    pathname:PATH_ROUTE.businessCompleted,
    search: `?schedule_id=${schedule_id}`
  })
}

const handleShowData = (props) =>{
  const { row, listColumn, userInfo, handleCloneWork,ChangePageDetail } = props;
  return <Row row={row}  listColumn={listColumn} userInfo={userInfo} handleCloneWork={handleCloneWork} ChangePageDetail={ChangePageDetail} goToWorkSearch={goToWorkSearch} columns={listSelect}/>
}

  return (
    <PageComponent showAll onClickSave={onClickSave}>
      <HeaderSearchComponent
        handleChangeFilterWork={handleChangeFilterWork}
        filterWork={filterWork}
        handleSearchDataCategory={handleSearchDataCategory}
        onClickSearch={onClickSearch}
        filterListWork={filterListWork}
        dataSearch={dataSearch}
      />
      <CollapsibleTable
        handleShowData={handleShowData}
        disableResizeAll
        showExportActions
        hiddenFilter
        disableDraggable
        hiddenActionSearch={true}
        rowsPerPage={null}
        hiddenCollapse={false}
        addWorkOptions={addWorkOptions}
        defaultSelectCollapse={filterListWork}
        handleChangeFilterWork={handleChangeFilterWork}
        ChangePageDetail={ChangePageDetail}
        hasAction={true}
        listColumn={listColumn}
        listHideColumns={listSelect}
        checkListItem={listSelect}
        hasCheckBox={true}
        isShow={true}
        data={listDataScheduleRequest}
        userInfo={userInfo}
        columns={listSelect}
        handleCloneWork={handleCloneWork}
        handleChangePageList={handleChangeFilterWork}
        handleChooseOptions={handleChooseOptions}
        pagination={{
          defaultValue: 1,
          selected: true,
          totalRecord: totalRecord ? totalRecord : 0,
        }}
        isLoading={isLoading}
        ChangePageDetail={ChangePageDetail}
        isListWorkSchedule={isListWorkSchedule}
        isSorting={isSorting}
        handleChangeSort={setFilterWork}
        sortingColumns={sortingColumns}

      />
    </PageComponent>
  );
};

export default ScheduleRequestComponent;

const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};
