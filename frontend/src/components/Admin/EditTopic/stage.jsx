import { Box } from '@material-ui/core';
import React, { memo, useMemo } from 'react';
import useStyles from './stageStyles';
import * as _ from 'lodash';
import { LoadingHelper } from '@helpers/index';
import InputSearchComponent from '@commons/InputSearchComponent';
import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import ButtonContainer from '@commons/Button/ButtonContainer';

const StageComponent = (props) => {
   
    const {
        selectedAttributesTable,
        setSelectedAttributes,
        handleChangeFilterWorkStage,
        pageAttribute,
        isLoadingAttribute,
        totalAttributes,
        listAttributes = [],
        attributeSearch,
        limitAttribute,
        handleSearchAttribute,
        onClickSearchAttribute,
    } = props;

    // stageValue
    const classes = useStyles();
    const convertAttributes =
        listAttributes?.length > 0
            ? listAttributes?.map((item) => {
                  return {
                      id: item.attribute_id,
                      label: item.attribute,
                      value: item.attribute_id,
                      code: item.code,
                  };
              })
            : [];
    const columns = useMemo(() => {
        return [
            {
                id: 2,
                title: 'Mã thuộc tính',
                key: 'code',
                minWidth: 100,
                styleHead:{
                  width:150,
                }
            },
            {
                id: 3,
                title: 'Tên thuộc tính',
                key: 'label',
                minWidth: 400,
            },
        ];
    }, [convertAttributes]);

    return (
        <>
            <Box className={classes.containerBox}>
                <LoadingHelper openDialog={isLoadingAttribute} />
                <div className={classes.searchDiv}>
                    <InputSearchComponent
                        placeholder="Nhập mã hoặc tên thuộc tính"
                        value={attributeSearch}
                        handleOnChange={(event) => handleSearchAttribute(event)}
                        isNoLabel={true}
                        handleSearch={onClickSearchAttribute}
                    />
                    <ButtonContainer
                        onClick={onClickSearchAttribute}
                        style={{
                            backgroundColor: 'rgb(247, 194, 69)',
                            width: 150,
                            color: 'rgb(255, 255, 255)',
                            fontWeight: 500,
                            fontSize: '14px',
                        }}
                        title="Tìm kiếm"
                    />
                </div>
                <CustomizedTable
                    columns={columns}
                    dataSource={convertAttributes}
                    isHasCheckbox={true}
                    selected={selectedAttributesTable}
                    setSelected={setSelectedAttributes}
                    // isLoading={isLoading}
                />
                <CustomizePagination
                    limit={limitAttribute}
                    setLimit={(limit) => handleChangeFilterWorkStage('perPage', limit)}
                    setPage={(page) => handleChangeFilterWorkStage('page', page)}
                    page={pageAttribute}
                    total={totalAttributes}
                />
            </Box>
        </>
    );
};

export default memo(StageComponent);
