import { isOverDate, renderIconLevel, showTypeWork } from '@commons/utils';
import validate from '@components/Admin/CreateProfile/validate';
import { addWorkOptions } from '@constants/defaultValue';
import { PageComponent } from '@helpers';
import { TableCellDetail } from '@helpers/';
import { yupResolver } from '@hookform/resolvers/yup';
import { Checkbox, TableCell, TableRow, Typography } from '@material-ui/core';
import { getUserInfoAruze } from '@commons/storage';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import TableConfiguration from '../configuration/TableConfiGuration';
import { columsConfigurationTopic, nameColumns } from './columns';
import HeaderSearchComponent from './HeaderSearch';

const ConfigurationTopicComponent = (props) => {
  const {
    handleChangeFilterWork,
    // dataRequest,
    filterWork,
    ChangePageDetail,
    handleCloneWork,
    listAction,
    listChoose,
    setListChoose,
    setFilterWork,
    selected,
    setSelected,
    handleSearchDataStaff,
    dataSearch,
    onClickSearch,
    filterListWork,
  } = props;
  const histoy = useHistory();
  const [userInfo, setUserInfo] = useState(false);
  const [listSelect, setListSelect] = useState([]);
  const [listColumn, setListColumn] = useState([]);

  const totalRecordConfigurationTopic = useSelector((state) => state.search.dataRequest.total_records);
  const isLoading = useSelector((state) => state.search.status.isLoading);
  const dataRequest = useSelector((state) => state.search.dataRequest.DATA);
  const {
    formState: { errors },
    handleSubmit,
    control,
  } = useForm({
    resolver: yupResolver(validate),
  });
  useEffect(() => {
    setListColumn(columsConfigurationTopic);
    setListSelect(columsConfigurationTopic);
  }, []);
  useEffect(() => {
    const dataUser = getUserInfoAruze();
    setUserInfo(dataUser);
  }, []);
  const handleChooseOptions = (value) => () => {
    const currentIndex = listSelect.findIndex((item) => item?.id === value?.id);
    const newChecked = [...listSelect];
    if (currentIndex === -1) {
      newChecked.push(value);
    } else {
      newChecked.splice(currentIndex, 1);
    }
    newChecked.sort(function (a, b) {
      return a?.id - b?.id;
    });
    setListSelect(newChecked);
  };
  const tableRow = (item, isItemSelected, labelId, handleClick) => {
    return (
      <TableRow hover role="checkbox" aria-checked={isItemSelected} tabIndex={-1} selected={isItemSelected}>
        <TableCell padding="checkbox" onClick={(event) => handleClick(event, item.id)}>
          <div style={{ display: 'flex', padding: 0 }}>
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
          return column.render({ item, handleClick, ChangePageDetail, userInfo, handleCloneWork, isItemSelected });
        })}
      </TableRow>
    );
  };

  const onSelectClick = (e, row) => {
    const dataBox = row.original;
    const checked = e.target.checked;

    if (!checked && listChoose.includes(dataBox.id)) {
      setListChoose((prev) => prev.filter((item) => item !== dataBox.id));
    } else {
      setListChoose((prev) => {
        return [...prev, dataBox.id];
      });
    }
  };

  const onSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds = Array.isArray(dataSearch) && dataSearch.length > 0 && dataSearch.map((n) => n.id);
      setListChoose(newSelecteds);
      return;
    }
    setListChoose([]);
  };
  return (
    <PageComponent showAll>
      <HeaderSearchComponent
        handleChangeFilterWork={handleChangeFilterWork}
        filterWork={filterWork}
        handleSearchDataStaff={handleSearchDataStaff}
        onClickSearch={onClickSearch}
        filterListWork={filterListWork}
        dataSearch={dataSearch}
      />
      <TableConfiguration
        isLoading={isLoading}
        dataTable={dataRequest}
        columns={listSelect}
        listHideColumns={listSelect}
        nameColumns={nameColumns}
        tableRow={tableRow}
        selected={selected}
        setSelected={setSelected}
        filterList={filterWork}
        setFilterList={setFilterWork}
        handleChangePageList={handleChangeFilterWork}
        handleChooseOptions={handleChooseOptions}
        pagination={{
          defaultValue: 1,
          selected: true,
          totalRecord: totalRecordConfigurationTopic ? totalRecordConfigurationTopic : 0,
        }}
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
        hasAction={true}
        listAction={listAction}
        hasCheckBox={true}
        onSelectAllClick={onSelectAllClick}
        onSelectClick={onSelectClick}
        listChoose={listChoose}
        isShow={true}
        listColumn={listColumn}
        checkListItem={listSelect}
        listHideColumns={listSelect}
      />
    </PageComponent>
  );
};

export default ConfigurationTopicComponent;
