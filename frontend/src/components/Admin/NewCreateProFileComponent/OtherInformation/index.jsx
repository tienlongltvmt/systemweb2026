import React from 'react';
import {
    Box,
    Checkbox,
    FormControl,
    FormControlLabel,
    FormGroup,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Typography,
    Grid,
    Divider,
} from '@material-ui/core';
import { useTranslation } from 'react-i18next';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { TextFieldDefault } from '@helpers/index';
import BudgetDetail from './BudgetDetail';

const OtherInformation = ({ control }) => {
    const { t } = useTranslation();

    const otherData = [
        {
            id: 0,
            type: 'Trình hộ',
            child: [
                {
                    id: 0,
                    title: 'Phòng ban chủ trì',
                    placeHolder: 'Chọn phòng ban chủ trì',
                    type: 'select',
                    data: [],
                    childName: '',
                },
                {
                    id: 1,
                    title: 'Người chủ trì',
                    placeHolder: 'Chọn người chủ trì',
                    type: 'select',
                    data: [],
                    childName: '',
                },
            ],
        },
        {
            id: 1,
            type: 'Vượt cấp',
            child: [
                {
                    id: 0,
                    title: 'Lý do vượt cấp',
                    placeHolder: 'Nhập lý do vượt cấp',
                    type: 'input',
                    childName: '',
                },
            ],
        },
        {
            id: 2,
            type: 'Giá trị trước/sau thuế',
            child: [
                {
                    id: 0,
                    title: 'Giá trị trước thuế',
                    placeHolder: 'Nhập giá trị trước thuế',
                    type: 'select',
                    data: [],
                    childName: '',
                },
                {
                    id: 1,
                    title: 'Giá trị sau thuế',
                    placeHolder: 'Nhập giá trị sau thuế',
                    type: 'select',
                    data: [],
                    childName: '',
                },
            ],
        },
        {
            id: 3,
            type: 'Bổ sung ngân sách',
            child: [
                {
                    id: 0,
                    title: 'Lý do trình ngân sách',
                    placeHolder: 'Chọn lý do trình ngân sách',
                    type: 'select',
                    data: [],
                    childName: '',
                },
                {
                    id: 1,
                    title: 'Nội dung',
                    placeHolder: 'Nhập nội dung',
                    type: 'input',
                    childName: '',
                },
            ],
        },
    ];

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
            {otherData.map((item) => {
                const { child, id } = item;
                return (
                    <Box
                        display='flex'
                        flexDirection='column'
                        style={{
                            padding: '16px',
                            gap: '16px',
                            alignSelf: 'stretch',
                            borderRadius: '16px',
                            background: '#F8F8F8',
                            marginTop: '12px',
                            height: '100%',
                        }}
                        className='otherData'
                    >
                        <CollapseTaskComponent
                            key={id}
                            title={item.type}
                            defaultShow={true}
                            newCmsFunc={true}
                            isShowCheckbox={true}
                        >
                            <Box
                                display='flex'
                                alignItems='center'
                                style={{
                                    padding: '16px',
                                    gap: '16px',
                                    alignSelf: 'stretch',
                                    borderRadius: '16px',
                                    background: '#FFF',
                                }}
                                className='child-container'
                            >
                                {child?.length > 0 &&
                                    child.map((children) => {
                                        const { childName, title, type, placeHolder, data } =
                                            children;

                                        return (
                                            <>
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
                                            </>
                                        );
                                    })}
                            </Box>

                            {id === 3 && <BudgetDetail control={control} />}
                        </CollapseTaskComponent>
                    </Box>
                );
            })}
        </Box>
    );
};
export default OtherInformation;
