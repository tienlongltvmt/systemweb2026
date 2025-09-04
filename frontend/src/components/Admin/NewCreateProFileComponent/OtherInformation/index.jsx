import React, { useState } from 'react';
import {
    Box,
    FormControl,
    FormControlLabel,
    Typography,
    Grid,
    Divider,
    Collapse,
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { TextFieldDefault } from '@helpers/index';
import BudgetDetail from './BudgetDetail';
import iconPlus from '@assets/icon/newIconPlus.svg';
import './index.scss';
import useStyles from './styles';
import Checkbox from '@newCommon/Checkbox';
import { budgetDataDummy, createBudgetChild, otherData } from './constant';

const OtherInformation = ({ control }) => {
    const { t } = useTranslation();
    const classes = useStyles();

    const [budgetData, setBudgetData] = useState(budgetDataDummy);
    const [otherList, setOtherList] = useState(otherData);

    const handleAddBudget = () => {
        const maxId = Math.max(...budgetData.map((item) => item.id), 0);
        const newBudget = {
            id: maxId + 1,
            title: 'Chi tiết ngân sách',
            child: createBudgetChild,
        };

        setBudgetData((prev) => [...prev, newBudget]);
    };

    const onDeleteBudget = (idToDelete) => {
        setBudgetData((prev) => prev.filter((item) => item.id !== idToDelete));
    };

    const handleToggleChecked = (idToToggle) => {
        setOtherList((prevList) =>
            prevList.map((item) =>
                item.id === idToToggle ? { ...item, checked: !item.checked } : item
            )
        );
    };

    return (
        <Box>
            <Typography
                style={{
                    fontWeight: '600',
                    fontSize: '20px',
                    lineHeight: '140%',
                    letterSpacing: '0px',
                    color: '#151515',
                }}
            >
                {t('thong_tin_khac')}
            </Typography>
            {otherList.map((item) => {
                const { child, id, checked } = item;
                return (
                    <Box className={classes.columnItem}>
                        <FormControlLabel
                            className={classes.checkedCustom}
                            onClick={() => {
                                handleToggleChecked(id);
                            }}
                            checked={checked}
                            control={<Checkbox checked={checked} />}
                            label={item.type}
                        />
                        <Collapse
                            in={checked}
                            timeout={800}
                            className={checked && classes.columnItemChild}
                        >
                            <Grid container spacing={2}>
                                {child?.length > 0 &&
                                    child.map((children) => {
                                        const { childName, title, type, placeHolder, data } =
                                            children;

                                        return (
                                            <Grid
                                                md={child?.length > 1 ? 6 : 12}
                                                className='child-container'
                                                item
                                                xs={12}
                                            >
                                                {type === 'select' && (
                                                    <SelectFieldDefault
                                                        require
                                                        placeholder={placeHolder}
                                                        label={title}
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
                                                )}
                                                {type === 'input' && (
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
                                                )}
                                            </Grid>
                                        );
                                    })}
                            </Grid>

                            {id === 3 && (
                                <>
                                    <BudgetDetail
                                        budgetData={budgetData}
                                        control={control}
                                        onDeleteBudget={onDeleteBudget}
                                    />
                                    <Box
                                        display='flex'
                                        alignItems='center'
                                        style={{
                                            marginTop: '16px',
                                            marginBottom: '16px',
                                            cursor: 'pointer',
                                        }}
                                        onClick={handleAddBudget}
                                    >
                                        <img src={iconPlus} />
                                        <span className='textPlus'>
                                            {t('them_don_vi_nhan_ngan_sach')}
                                        </span>
                                    </Box>
                                </>
                            )}
                        </Collapse>
                    </Box>
                );
            })}
        </Box>
    );
};
export default OtherInformation;
