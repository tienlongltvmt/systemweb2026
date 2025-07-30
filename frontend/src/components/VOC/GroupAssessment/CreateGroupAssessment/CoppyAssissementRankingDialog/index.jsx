import React from 'react';
import { Box } from '@material-ui/core';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import SelectFieldSearch from '@commons/SelectFieldSearch';

const CoppyAssissementDialog = (props) => {
    const { openDialog, closeDialog , control } = props;

    const handleAction = () => {
        closeDialog();
    };
    const handleChangeValue = () => {};
    const onChangeSearch = () => {};
    const Content = () => {
        return (
            <Box width={560} style={{
                display: "flex",
                flexDirection: "column",
                gap: 24
            }}>
                <Box style={{ minWidth: 260 }}>
                    <SelectFieldSearch
                        name={`fund_center_id`}
                        control={control}
                        label="Kỳ đánh giá"
                        placeholder="Chọn kỳ đánh giá"
                        dataOption={[]}
                        handleChange={handleChangeValue}
                        onChangeSearch={onChangeSearch}
                        require
                    />
                </Box>
                <Box style={{ minWidth: 260 }}>
                    <SelectFieldSearch
                        name={`fund_center_id`}
                        control={control}
                        label="Nhóm xếp hạng"
                        placeholder="Chọn nhóm xếp hạng"
                        dataOption={[]}
                        handleChange={handleChangeValue}
                        onChangeSearch={onChangeSearch}
                        require
                    />
                </Box>
                <Box style={{ minWidth: 260 }}>
                    <SelectFieldSearch
                        name={`fund_center_id`}
                        control={control}
                        label="Nhóm đánh giá"
                        placeholder="Chọn nhóm đánh giá"
                        dataOption={[]}
                        handleChange={handleChangeValue}
                        onChangeSearch={onChangeSearch}
                        require
                    />
                </Box>
            </Box>
        );
    };
    const Action = () => {
        return (
            <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
                <ButtonContainer
                    onClick={closeDialog}
                    style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                    title="Hủy bỏ"
                ></ButtonContainer>
                <ButtonContainer
                    onClick={handleAction}
                    style={{ backgroundColor: '#007FFF', width: 90, color: '#343434', fontWeight: 500, fontSize: '14px', marginLeft: 8, height: 36 }}
                    title="Sao chép"
                ></ButtonContainer>
            </Box>
        );
    };
    return <CustomizedDialogs open={openDialog} closeDialog={closeDialog} title={'Sao chép từ kỳ khác'} content={<Content />} action={<Action />} />;
};

export default CoppyAssissementDialog;
