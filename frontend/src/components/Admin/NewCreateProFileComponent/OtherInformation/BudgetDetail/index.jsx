import React, { useState } from 'react';
import { Box, MenuItem, Typography, Divider, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import './index.scss';
import { TextFieldDefault } from '@helpers/index';
import iconTrash from '@assets/icon/newIconTrash.svg';

const BudgetDetail = ({ control, budgetData, onDeleteBudget }) => {
    console.log('budgetData ', budgetData);

    return (
        <>
            {budgetData?.length > 0 &&
                budgetData.map((item) => {
                    const { child, id } = item;
                    return (
                        <Box
                            key={id}
                            display='flex'
                            flexDirection='column'
                            style={{
                                padding: '16px',
                                gap: '16px',
                                alignSelf: 'stretch',
                                borderRadius: '16px',
                                background: '#FFF',
                                marginTop: '16px',
                            }}
                            className='BudgetDetail'
                        >
                            <Box display='flex' justifyContent='space-between' width='100%'>
                                <span className='title-budget'>{item.title}</span>
                                {budgetData?.length > 1 && (
                                    <img
                                        src={iconTrash}
                                        onClick={() => {
                                            onDeleteBudget(id);
                                        }}
                                        style={{ cursor: 'pointer' }}
                                    />
                                )}
                            </Box>

                            <Grid container wrap='wrap' spacing={2}>
                                {child.childSelect.map((children) => {
                                    const { placeHolder, data, childName } = children;
                                    return (
                                        <Grid item xs={12} md={4} key={children.id}>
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

                            <Grid container wrap='wrap' spacing={2}>
                                {child.childInput.map((children, index) => {
                                    const { placeHolder, title, childName, isShowCheckbox } =
                                        children;
                                    return (
                                        <Grid item xs={12} md={6} key={children.id}>
                                            <TextFieldDefault
                                                require={index === 0}
                                                isNoLabel={false}
                                                title={title}
                                                placeholder={placeHolder}
                                                control={control}
                                                name={childName}
                                                isShowCheckbox={isShowCheckbox}
                                                // require={isRequirePOCode}
                                                // error={
                                                //     isRequirePOCode
                                                //         ? _.get(errors, 'po_code', '')
                                                //         : ''
                                                // }
                                                // isDisable={isLoadingPOCode || isReadOnly}
                                                inputProps={{
                                                    pattern: '[a-zA-Z0-9]*',
                                                    maxLength: 150,
                                                }}
                                                appendStyle={{ width: '100%' }}
                                            />
                                        </Grid>
                                    );
                                })}
                            </Grid>

                            <Grid container wrap='wrap' spacing={2}>
                                {child.childNum.map((children, index) => {
                                    const { placeHolder, title, childName } = children;
                                    return (
                                        <Grid item xs={12} md={6} key={children.id}>
                                            <TextFieldDefault
                                                isNoLabel={false}
                                                title={title}
                                                placeholder={placeHolder}
                                                control={control}
                                                name={childName}
                                                // require={isRequirePOCode}
                                                // error={
                                                //     isRequirePOCode
                                                //         ? _.get(errors, 'po_code', '')
                                                //         : ''
                                                // }
                                                // isDisable={isLoadingPOCode || isReadOnly}
                                                inputProps={{
                                                    pattern: '[a-zA-Z0-9]*',
                                                    maxLength: 150,
                                                }}
                                                appendStyle={{ width: '100%' }}
                                            />
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        </Box>
                    );
                })}
        </>
    );
};

export default BudgetDetail;
