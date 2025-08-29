import React, { useState } from 'react';
import { Box, MenuItem, Typography, Divider, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import './index.scss';

const BudgetDetail = ({ control }) => {
    console.log('BudgetDetail ');

    const createBudgetChild = {
        childSelect: [
            {
                id: 0,
                title: 'Đơn vị nhận ngân sách',
                placeHolder: 'Chọn đơn vị nhận ngân sách',
                data: [],
                require: true,
                childName: '',
            },
            {
                id: 1,
                title: 'Nhóm phí',
                placeHolder: 'Chọn nhóm phí',
                data: [],
                require: true,
                childName: '',
            },
            {
                id: 2,
                title: 'Nguồn',
                placeHolder: 'Chọn nguồn',
                data: [],
                require: false,
                childName: '',
            },
        ],
        childInput: [
            {
                id: 3,
                title: 'Giá trị ngân sách',
                placeHolder: 'Nhập giá trị ngân sách đề xuất',
                data: '',
                require: true,
                childName: '',
            },
            {
                id: 4,
                title: 'Tạm ứng',
                placeHolder: '0',
                data: 0,
                require: false,
                isShowCheckbox: true,
                childName: '',
            },
        ],
        childNum: [
            {
                id: 5,
                title: 'Giá trị ngân sách đã duyệt',
                placeHolder: '0',
                data: 0,
                require: false,
                childName: '',
            },
            {
                id: 6,
                title: 'Giá trị tạm ứng đã duyệt',
                placeHolder: '0',
                data: 0,
                require: true,
                childName: '',
            },
        ],
    };

    const createBudgetChild2 = () => [];

    const budgetDataDummy = [
        {
            id: 0,
            title: 'Chi tiết ngân sách',
            child: createBudgetChild,
        },
    ];

    const [budgetData, setBudgetData] = useState(budgetDataDummy);

    const handleAddBudget = () => {
        const maxId = Math.max(...budgetData.map((item) => item.id), 0);
        const newBudget = {
            id: maxId + 1,
            title: 'Chi tiết ngân sách',
            child: createBudgetChild(),
        };

        setBudgetData((prev) => [...prev, newBudget]);
    };

    return (
        <Box
            display='flex'
            flexDirection='column'
            // alignItems='start'
            style={{
                padding: '16px',
                gap: '16px',
                alignSelf: 'stretch',
                borderRadius: '16px',
                background: '#FFF',
                marginTop: '16px',
            }}
        >
            {budgetData?.length > 0 &&
                budgetData.map((item) => {
                    const { title, child } = item;
                    return (
                        <>
                            <Box display='flex' justifyContent='space-between' width='100%'>
                                <span className='title-budget'>{title}</span>
                                {budgetData?.length === 1 && <Typography>Delete</Typography>}
                            </Box>

                            <Grid container wrap='wrap' sx={{ gap: 2 }}>
                                {child.childSelect.map((children, index) => {
                                    const { placeHolder, data, childName } = children;
                                    return (
                                        <Grid
                                            md={4}
                                            xs={12}
                                            key={children.id}
                                            sx={{ width: 'calc((100% - 32px)/3)' }}
                                        >
                                            <SelectFieldDefault
                                                require
                                                placeholder={placeHolder}
                                                label={children.title}
                                                control={control}
                                                // handleChange={handleChangeUser}
                                                // readOnly={true}
                                                dataOption={data}
                                                // onChangeSearch={_.debounce(
                                                //     onChangeSearchUser,
                                                //     100
                                                // )}
                                                // isSearching={isSearchingUser}
                                                name={childName}
                                                // error={_.get(errors, 'user_id', '')}
                                                // isDisable={true}
                                                id={childName}
                                            />
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        </>
                    );
                })}
        </Box>
    );
};

export default BudgetDetail;
