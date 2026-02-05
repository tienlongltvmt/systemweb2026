import { Box, Checkbox } from '@material-ui/core';
import React, { useMemo } from 'react';
import useStyles from './stageStyles';
import * as _ from 'lodash';
import { LoadingHelper } from '@helpers/index';
import CustomizedTable from '@commons/CustomizedTable';
import InputSearchComponent from '@commons/InputSearchComponent';
import CustomizePagination from '@commons/CustomizePagination';
import ButtonCommon from '@newCommon/Button';

export default function CategoryComponent(props) {
    // hook form
  
    const {
        selectedCategory,
        setSelectedCategory,
        handleChooseRequest,
        dataCategory,
        handleChangeFilterWork,
        totalCategory,
        isLoadingCategory,
        pageCategory,
        limitCategory,
        categorySearch,
        handleSearchCategory,
        onClickSearchCategory
    } = props;
    // stageValue
    const classes = useStyles();

    const isSelected = (name) => selectedCategory?.indexOf(name) !== -1;

    const columns = useMemo(() => {
        return [
            {
                id: 2,
                title: 'Mã',
                key: 'code',
                minWidth: 100,
            },
            {
                id: 2,
                title: 'Loại công việc',
                key: 'name',
                minWidth: 150,
            },
            {
                id: 3,
                title: 'Tờ trình',
                key: 'cms',
                minWidth: 100,
                render: (row) => {
                    const isItemSelected = isSelected(row?.id);
                    return (
                        <ItemCheckBox
                            onChange={(event) => handleChooseRequest('cms', event, row)}
                            checked={row && row?.cms && isItemSelected}
                            disabled={!isItemSelected}
                        />
                    );
                },
            },
            {
                id: 4,
                title: 'Công việc',
                key: 'task',
                minWidth: 100,
                render: (row) => {
                    const isItemSelected = isSelected(row?.id);
                    return (
                        <ItemCheckBox
                            onChange={(event) => handleChooseRequest('task', event, row)}
                            checked={row && row?.task && isItemSelected}
                            disabled={!isItemSelected}
                        />
                    );
                },
            },
            {
                id: 5,
                title: 'Dịch vụ nội bộ',
                key: 'service_desk',
                minWidth: 100,
                render: (row) => {
                  
                    const isItemSelected = isSelected(row?.id);
                    return (
                        <ItemCheckBox
                            onChange={(event) => handleChooseRequest('service_desk', event, row)}
                            checked={row && row?.service_desk && isItemSelected}
                            disabled={!isItemSelected}
                        />
                    );
                },
            },
            {
                id: 6,
                title: 'Mô tả',
                key: 'description',
                minWidth: 150,
            },
        ];
    }, [dataCategory,selectedCategory]);

    return (
        <>
            <Box className={classes.containerBox}>
                <LoadingHelper openDialog={isLoadingCategory} />
                <div className={classes.searchDiv}>
                        <InputSearchComponent
                            placeholder="Nhập mã hoặc tên loại công việc"
                            value={categorySearch}
                            handleOnChange={(event) => handleSearchCategory(event)}
                            handleSearch={onClickSearchCategory}
                            isNoLabel={true}
                        />
                    <ButtonCommon
                        size='small'
                        width={110}
                        height={40}
                        backgroundColor={'#669FCF'}
                        onClick={onClickSearchCategory}
                    >
                        <span style={{ color: '#fff', fontWeight: 500 }}>Tìm kiếm</span>
                    </ButtonCommon>
                </div>
                <CustomizedTable
                    columns={columns}
                    dataSource={dataCategory}
                    isHasCheckbox={true}
                    selected={selectedCategory}
                    setSelected={setSelectedCategory}
                    checkboxCellStyle={{ padding: '8px 16px' }}
                />
                <CustomizePagination
                    limit={limitCategory}
                    setLimit={(limit) => handleChangeFilterWork('perPage',limit)}
                    setPage={(page) => handleChangeFilterWork('page',page)}
                    page={pageCategory}
                    total={totalCategory}
                />
            </Box>
        </>
    );
}

const ItemCheckBox = ({ checked, onChange, onClick, disabled }) => {
    return (
        <div style={{ display: 'flex' }}>
            <Checkbox
                color="primary"
                checked={checked}
                onChange={onChange}
                onClick={onClick}
                disabled={disabled}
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
    );
};
