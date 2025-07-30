import React, { useState, useEffect , useCallBack, useMemo } from 'react';

import {
  PageComponent,
} from '@helpers';
import HeaderSearchComponent from './HeaderSearch';
import { addWorkOptions } from '@constants/defaultValue';
import { useHistory } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import { useSelector } from 'react-redux';
import CollapsibleTable from '@helpers/CollapsibleTable';
import { fakeTreeData, columns } from './contants';
import Row from './Row';
import { LoadingHelper } from '@helpers/';

const WorkCompletedComponentNew = (props) => {
  const {
    handleChangeFilterWork,
    dataSearch,
    filterWork,
    ChangePageDetail,
    onClickSave,
    handleCloneWork,
    handleSearchDataStaff,
    onClickSearch,
    filterListWork,
    setCheckView,
    checkView,
    initFilter,
    setCheckSaveFilter,
    setValueDate,
    valueDate
  } = props;
  const history = useHistory();
  
  const data = useSelector((s) => s.work.dataNewListSubtask);
  const isLoading = useSelector((state) => state?.work?.status.isLoading);
  const isWorkReassign = useSelector((state) => state?.work?.status.isWorkReassign);
  const workStatus = useSelector((state) => state?.work?.status);
  const listDataSubTask =
    Array.isArray(data?.DATA?.data) && data?.DATA?.data?.length > 0 ? data.DATA.data : [];

  const totalRecord = data?.DATA?.total_record;
  const userInfo = getUserInfoAruze();
  const [selected, setSelected] = useState([]);
  const [listColumn, setListColumn] = useState([]);
  const [listSelect,setListSelect] = useState([])

  useEffect(() => {
    if (isWorkReassign === true) {
      setSelected([])
    }
    
  }, [isWorkReassign])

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

const onSelectClick = (e, row) => {
  const dataBox = row.original;
  const checked = e.target.checked;

  if (!checked && listChoose.includes(dataBox.id)) {
    setSelected((prev) => prev.filter((item) => item !== dataBox.id));
  } else {
    setSelected((prev) => {
      return [...prev, dataBox.id];
    });
  }
};

const handleShowData = (props) =>{
  const { row, listColumn, userInfo, handleCloneWork,ChangePageDetail, isShowList,isItemSelected } = props;
  return <Row row={row}  
          listColumn={listColumn} 
          userInfo={userInfo} 
          handleCloneWork={handleCloneWork} 
          ChangePageDetail={ChangePageDetail} 
          columns={listSelect} 
          isShowList={isShowList} 
          setSelected={setSelected} 
          selected={selected}
          isItemSelected={isItemSelected}
        />
}

const hasChildren = (child) => {
  return Array.isArray(child) && child?.length > 0;
};

const [dataExportExcel ,setDataExportExcel] = useState([])
var list = []

const handleDataExport = (data) => {

  data?.length > 0 ? data.map((i)=>{
    const isLastChildren = i?.children?.length === 0 || i?.parent_id && i.parent_id?.id === false? true : false;
    isLastChildren &&list.push(i)
    hasChildren(i.children) &&  handleDataExport(i.children)
  }) : []
  setDataExportExcel(list)
}

// useEffect(()=>{
//   handleDataExport(listDataSubTask)
// },[listDataSubTask])

  return (
    <PageComponent showAll onClickSave={onClickSave}>
         <LoadingHelper openDialog={workStatus.isLoadingReassign}/>
      <HeaderSearchComponent
        handleChangeFilterWork={handleChangeFilterWork}
        filterWork={filterWork}
        handleSearchDataStaff={handleSearchDataStaff}
        onClickSearch={onClickSearch}
        filterListWork={filterListWork}
        dataSearch={dataSearch}
        checkView={checkView}
        initFilter={initFilter}
        setCheckSaveFilter={setCheckSaveFilter}
        setValueDate={setValueDate}
        valueDate={valueDate}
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
        defaultSelectCollapse={filterWork}
        handleChangeFilterWork={handleChangeFilterWork}
        ChangePageDetail={ChangePageDetail}
        hasAction={false}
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
        dataExport={dataExportExcel}
        filterWork={filterListWork}
        isExportExcel={true}
        isReassigned={true}
        flatDisplay={true}
        onSelectClick={onSelectClick}
        selected={selected}
        setSelected={setSelected}
        setCheckView={setCheckView}
      />
    </PageComponent>
  );
};

export default WorkCompletedComponentNew;

const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};
