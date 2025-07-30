import React, { useState, useEffect } from 'react';

import {
  PageComponent,
} from '@helpers';
import HeaderSearchComponent from './HeaderSearch';
import { addWorkOptions } from '@constants/defaultValue';
import { useHistory } from 'react-router';

import { getUserInfoAruze } from '@commons/storage';
import { useSelector } from 'react-redux';
import CollapsibleTable from '@helpers/CollapsibleTable';
import {  columns } from './contants';
import Row from './Row';

const BudgetComponent = (props) => {
  
  const {
    handleChangeFilterWork,
    dataSearch,
    filterWork,
    ChangePageDetail,
    onClickSave,
    handleCloneWork,
    handleSearchDataStaff,
    onClickSearch,
    filterListWork
  } = props;
  const history = useHistory();

  const data = useSelector((s) => s.work.dataNewListSubtask);
  const isLoading = useSelector((state) => state?.work?.status.isLoading);
  const listDataSubTask =
    Array.isArray(data?.DATA) && data?.DATA?.length > 0 ? data.DATA : [];
  const totalRecord = data.total_records;
  const userInfo = getUserInfoAruze();
  const [listSelect, setListSelect] = useState([]);
  const [listColumn, setListColumn] = useState([]);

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
  newChecked.sort(function (a, b) { return a?.id - b?.id; });
  setListSelect(newChecked);
};

const handleShowData = (props) =>{
  const { row, listColumn, userInfo, handleCloneWork,ChangePageDetail } = props;
  return <Row row={row}  listColumn={listColumn} userInfo={userInfo} handleCloneWork={handleCloneWork} ChangePageDetail={ChangePageDetail}/>
}


  return (
    <PageComponent showAll onClickSave={onClickSave}>
      <HeaderSearchComponent
        handleChangeFilterWork={handleChangeFilterWork}
        filterWork={filterWork}
        handleSearchDataStaff={handleSearchDataStaff}
        onClickSearch={onClickSearch}
        filterListWork={filterListWork}
        dataSearch={dataSearch}
      />
      <CollapsibleTable
        disableResizeAll
        handleShowData={handleShowData}
        showExportActions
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
        listColumn={listColumn}
        listHideColumns={listSelect}
        checkListItem={listSelect}
        hasCheckBox={true}
        isShow={true}
        data={listDataSubTask}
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

      />
    </PageComponent>
  );
};

export default BudgetComponent;

const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};
