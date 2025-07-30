import SelectFieldSearch from '@commons/SelectFieldSearch';
import TextFieldDatePicker from '@commons/TextFieldDatePicker';
import { useGetAllUsers } from '@hook/useGetAllUsers';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useCallback, useMemo } from 'react';
import { memo } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './filterStyles';
import * as _ from 'lodash';
import ButtonContainer from '@commons/Button/ButtonContainer';
import TextFieldDefault from '@commons/TextFieldDefault';
import AutoSelect from '@commons/AutoSelect';
import { formatDataValueToId } from '@constants/shared';
function FilterChargePerson(props) {
    const { filter, handleChangeFilter, handSearch, setFilter } = props;
    const classes = useStyles();
    const { control } = useForm();

    const { data: users, setState, params, dataSearch: usersSearch } = useGetAllUsers();

    const handleChangeSearch = useCallback(
        (inputValue) => {
            if (!_.isEmpty(inputValue)) {
                setState({ params: { ...params, name: inputValue } });
            }

            if (_.isEmpty(inputValue)) {
                setState({ params: { ...params, name: '' }, dataSearch: undefined });
            }
        },
        [setState, params, usersSearch]
    );

    const usersOption = useMemo(() => {
        return usersSearch || users;
    }, [usersSearch, users]);

    const handleChangeDepartment = (value, item) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(users);
        const isEqual = _.isEqual(valueIds, dataIds);

        if (item?.id === 0 && !isEqual) {
            return setFilter({ charge_person_id: users, isAll: true });
        }

        if (item?.id === 0 && isEqual) {
            return setFilter({ charge_person_id: [], isAll: false });
        }
        setFilter({ charge_person_id: value, isAll: false });
    };

    return (
        <Grid container className={classes.container} style={{ paddingBottom: 24 }}>
            <Box width={350}>
                <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>Người phụ trách</Typography>
                <AutoSelect
                    dataOption={usersOption}
                    listSelected={filter.charge_person_id}
                    setListSelected={handleChangeDepartment}
                    placeholder="Chọn người phụ trách"
                    handleChangeSearch={handleChangeSearch}
                />
            </Box>
            <Box width={220}>
                <TextFieldDefault
                    title="Loại hồ sơ"
                    placeholder="Nhập tên loại hồ sơ"
                    name="re_group_name"
                    control={control}
                    value={filter.re_group_name}
                    setValue={handleChangeFilter}
                />
            </Box>
            <Box width={220}>
                <TextFieldDatePicker
                    isNoLabel={false}
                    title="Ngày"
                    placeholder="Chọn ngày"
                    control={control}
                    name="date"
                    selectTimeStamp
                    customPosition="top"
                    value={filter.date}
                    setValue={handleChangeFilter}
                />
            </Box>
            <Box style={{ paddingTop: '20px' }}>
                <ButtonContainer
                    onClick={handSearch}
                    style={{
                        backgroundColor: 'rgb(247, 194, 69)',
                        width: 150,
                        color: 'rgb(255, 255, 255)',
                        fontWeight: 500,
                        fontSize: '14px',
                    }}
                    title="Tìm kiếm"
                ></ButtonContainer>
            </Box>
        </Grid>
    );
}

export default memo(FilterChargePerson);
