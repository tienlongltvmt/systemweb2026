import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import { LoadingHelper } from '@helpers/';
import { Box, Paper } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import FilterChargePerson from './components/FilterChargePerson';
import { useLogic } from './logic';
const ListChargePerson = () => {
    const { filter, handleChangeFilter, handSearch, handleChangeLimit, handleChangePage, data, setFilter } = useLogic();
    return (
        <PageComponent
            showHeader
            headerTitle="Người phụ trách"
            showFilter
            filter={
                <FilterChargePerson
                    filter={filter}
                    handleChangeFilter={handleChangeFilter}
                    handSearch={handSearch}
                    setFilter={setFilter}
                />
            }
            showFooter
            footer={
                <CustomizePagination
                    limit={filter.limit}
                    setLimit={handleChangeLimit}
                    setPage={handleChangePage}
                    page={filter.page}
                    total={data.total}
                />
            }
        >
            <LoadingHelper openDialog={filter.loading} onClose={() => handleChangeFilter(false, 'loading')} />
            {data.source.length > 0 ? (
                <Box>
                    <CustomizedTable
                        showExpandCollapse={false}
                        columns={data.columns}
                        isLoading={filter.loading}
                        dataSource={data.source}
                    />
                </Box>
            ) : (
                <Paper style={{ height: '100%', borderRadius: 12 }}>
                    <Box
                        style={{
                            background: '#ffffff',
                            width: '100%',
                            height: '100%',
                            borderRadius: 12,
                            fontSize: 20,
                            textTransform: 'uppercase',
                            lineHeight: 28,
                            display: 'flex',
                            alignItems: 'center',
                            fontWeight: 700,
                            justifyContent: 'center',
                        }}
                    >
                        Không có dữ liệu
                    </Box>
                </Paper>
            )}
        </PageComponent>
    );
};

export default ListChargePerson;
